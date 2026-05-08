import { describe, expect, it } from "vitest";
import { buildHistogramBuckets, equalWidth } from "../histogram";
import type { LogEntry, Severity } from "../types";

function makeEntry(
  timestamp: Date,
  severity: Severity = "INFO",
  serviceName = "svc",
): LogEntry {
  return {
    id: `${timestamp.toISOString()}-${serviceName}-${severity}`,
    timestamp,
    severityNumber: 9,
    severityText: severity,
    body: "",
    attributes: {},
    scope: { attributes: {} },
    resource: { serviceName, attributes: {} },
  };
}

describe("buildHistogramBuckets", () => {
  it("returns no buckets for empty input", () => {
    expect(buildHistogramBuckets([])).toEqual([]);
  });

  it("collapses to a single 1ms-wide bucket when all entries share a timestamp", () => {
    const t = new Date("2024-01-01T00:00:00.000Z");
    const buckets = buildHistogramBuckets(
      [makeEntry(t, "INFO"), makeEntry(t, "ERROR")],
      { strategy: equalWidth(30) },
    );
    expect(buckets).toHaveLength(1);
    expect(buckets[0].end.getTime() - buckets[0].start.getTime()).toBe(1);
    expect(buckets[0].total).toBe(2);
    expect(buckets[0].bySeverity.INFO).toBe(1);
    expect(buckets[0].bySeverity.ERROR).toBe(1);
  });

  it("places min and max into the first and last bucket (end-inclusive last)", () => {
    const start = new Date("2024-01-01T00:00:00.000Z");
    const end = new Date("2024-01-01T01:00:00.000Z");
    const buckets = buildHistogramBuckets(
      [makeEntry(start, "INFO"), makeEntry(end, "ERROR")],
      { strategy: equalWidth(4) },
    );
    expect(buckets).toHaveLength(4);
    expect(buckets[0].bySeverity.INFO).toBe(1);
    expect(buckets[3].bySeverity.ERROR).toBe(1);
  });

  it("sums per-severity counts into bySeverity and total", () => {
    const base = new Date("2024-01-01T00:00:00Z").getTime();
    const entries = [
      makeEntry(new Date(base + 0), "INFO"),
      makeEntry(new Date(base + 100), "INFO"),
      makeEntry(new Date(base + 100), "WARN"),
      makeEntry(new Date(base + 200), "ERROR"),
    ];
    const buckets = buildHistogramBuckets(entries, { strategy: equalWidth(4) });
    const totals = buckets.reduce(
      (acc, b) => ({
        INFO: acc.INFO + b.bySeverity.INFO,
        WARN: acc.WARN + b.bySeverity.WARN,
        ERROR: acc.ERROR + b.bySeverity.ERROR,
        TOTAL: acc.TOTAL + b.total,
      }),
      { INFO: 0, WARN: 0, ERROR: 0, TOTAL: 0 },
    );
    expect(totals).toEqual({ INFO: 2, WARN: 1, ERROR: 1, TOTAL: 4 });
  });

  it("supports a custom strategy without changing the bucket-counting logic", () => {
    const a = new Date("2024-01-01T00:00:00Z");
    const b = new Date("2024-01-01T00:00:01Z");
    const customStrategy = {
      bucketize: () => [{ start: a, end: b }],
    };
    const buckets = buildHistogramBuckets([makeEntry(a, "INFO")], {
      strategy: customStrategy,
    });
    expect(buckets).toHaveLength(1);
    expect(buckets[0].total).toBe(1);
  });

  it("ranks top services per severity (so 'who caused these errors?' is answered precisely, not biased by overall volume)", () => {
    const t = new Date("2024-01-01T00:00:00.000Z");
    const entries = [
      makeEntry(t, "ERROR", "billing"),
      makeEntry(t, "ERROR", "billing"),
      makeEntry(t, "ERROR", "billing"),
      makeEntry(t, "ERROR", "auth-svc"),
      ...Array.from({ length: 50 }, () =>
        makeEntry(t, "INFO", "checkout-api"),
      ),
    ];
    const [bucket] = buildHistogramBuckets(entries);

    expect(bucket.bySeverity.ERROR).toBe(4);
    expect(bucket.bySeverity.INFO).toBe(50);

    expect(bucket.topServicesBySeverity.ERROR).toEqual([
      { name: "billing", count: 3 },
      { name: "auth-svc", count: 1 },
    ]);
    expect(bucket.topServicesBySeverity.INFO).toEqual([
      { name: "checkout-api", count: 50 },
    ]);
    expect(bucket.contributorsBySeverity.ERROR).toBe(2);
    expect(bucket.contributorsBySeverity.INFO).toBe(1);
  });

  it("caps top contributors per severity at the limit and reports the total via contributorsBySeverity", () => {
    const t = new Date("2024-01-01T00:00:00.000Z");
    const entries = [
      ...Array.from({ length: 5 }, () => makeEntry(t, "ERROR", "a")),
      ...Array.from({ length: 4 }, () => makeEntry(t, "ERROR", "b")),
      ...Array.from({ length: 3 }, () => makeEntry(t, "ERROR", "c")),
      ...Array.from({ length: 2 }, () => makeEntry(t, "ERROR", "d")),
      makeEntry(t, "ERROR", "e"),
    ];
    const [bucket] = buildHistogramBuckets(entries);
    expect(bucket.topServicesBySeverity.ERROR).toEqual([
      { name: "a", count: 5 },
      { name: "b", count: 4 },
      { name: "c", count: 3 },
    ]);
    expect(bucket.contributorsBySeverity.ERROR).toBe(5);
  });
});
