import { describe, expect, it } from "vitest";
import type { IExportLogsServiceRequest } from "@opentelemetry/otlp-transformer/build/src/logs/internal-types";
import { normalizeLogs } from "../normalize";
import { samplePayload } from "./fixtures/sample-payload";

describe("normalizeLogs", () => {
  const entries = normalizeLogs(samplePayload);

  it("emits one LogEntry per logRecord", () => {
    expect(entries).toHaveLength(8);
  });

  it("uses ${rIdx}:${sIdx}:${lIdx} ids", () => {
    expect(entries[0].id).toBe("0:0:0");
    expect(entries[6].id).toBe("0:0:6");
    expect(entries[7].id).toBe("1:0:0");
  });

  it("parses timeUnixNano via BigInt (every modern nanosecond exceeds MAX_SAFE_INTEGER)", () => {
    expect(BigInt("1705320000000000000") > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(entries[0].timestamp.toISOString()).toBe("2024-01-15T12:00:00.000Z");
    expect(entries[2].timestamp.toISOString()).toBe("2070-01-01T00:00:00.000Z");
  });

  it("passes wire severityText through and defaults missing/unknown to UNSPECIFIED", () => {
    expect(entries[0].severityText).toBe("INFO");
    expect(entries[1].severityText).toBe("ERROR");
    expect(entries[2].severityText).toBe("FATAL");
    expect(entries[6].severityText).toBe("UNSPECIFIED");
  });

  it("preserves the raw severityNumber for sub-level display", () => {
    expect(entries[0].severityNumber).toBe(9);
    expect(entries[1].severityNumber).toBe(17);
    expect(entries[6].severityNumber).toBe(0);
  });

  it("layers resource / scope / log attributes without collisions", () => {
    const e = entries[0];
    expect(e.resource.serviceName).toBe("checkout-api");
    expect(e.resource.serviceNamespace).toBe("shop");
    expect(e.resource.serviceVersion).toBe("1.4.2");
    expect(e.resource.attributes["host.name"]).toBe("ip-10-0-0-12");
    expect(e.scope.name).toBe("@org/checkout");
    expect(e.scope.version).toBe("2.0.0");
    expect(e.scope.attributes["scope.kind"]).toBe("instrumentation");
    expect(e.attributes["order.id"]).toBe("ord_123");
    expect(e.attributes["order.tags"]).toEqual(["priority", "express"]);
    expect(e.attributes["order.customer"]).toEqual({
      id: "cust_42",
      vip: false,
    });
  });

  it("falls back to unknown_service for resources without service.name", () => {
    expect(entries[7].resource.serviceName).toBe("unknown_service");
  });

  it("freezes the output array", () => {
    expect(Object.isFrozen(entries)).toBe(true);
  });

  it("tolerates an empty payload", () => {
    const empty: IExportLogsServiceRequest = { resourceLogs: [] };
    expect(normalizeLogs(empty)).toEqual([]);
  });
});
