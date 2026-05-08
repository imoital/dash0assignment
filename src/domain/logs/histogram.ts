import { SEVERITY_ORDER } from "./severity";
import type {
  HistogramBucket,
  LogEntry,
  ServiceTally,
  Severity,
} from "./types";

export interface BucketRange {
  readonly start: Date;
  readonly end: Date;
}

export interface BucketingStrategy {
  bucketize(entries: readonly LogEntry[]): readonly BucketRange[];
}

export const DEFAULT_TOP_SERVICES = 3;

export function equalWidth(count = 30): BucketingStrategy {
  return {
    bucketize(entries) {
      if (entries.length === 0) return [];
      let min = entries[0].timestamp.getTime();
      let max = min;
      for (const e of entries) {
        const t = e.timestamp.getTime();
        if (t < min) min = t;
        if (t > max) max = t;
      }
      if (min === max) {
        return [{ start: new Date(min), end: new Date(min + 1) }];
      }
      const span = max - min;
      const width = span / count;
      const ranges: BucketRange[] = [];
      for (let i = 0; i < count; i++) {
        const start = min + i * width;
        const end = i === count - 1 ? max : min + (i + 1) * width;
        ranges.push({ start: new Date(start), end: new Date(end) });
      }
      return ranges;
    },
  };
}

export interface BucketingOptions {
  readonly strategy?: BucketingStrategy;
  readonly topServices?: number;
}

interface WorkingBucket {
  readonly start: Date;
  readonly end: Date;
  total: number;
  bySeverity: Record<Severity, number>;
  serviceCountsBySeverity: Record<Severity, Map<string, number>>;
}

export function buildHistogramBuckets(
  entries: readonly LogEntry[],
  options: BucketingOptions = {},
): readonly HistogramBucket[] {
  const strategy = options.strategy ?? equalWidth(30);
  const topServicesLimit = options.topServices ?? DEFAULT_TOP_SERVICES;
  const ranges = strategy.bucketize(entries);
  if (ranges.length === 0) return [];

  const working: WorkingBucket[] = ranges.map((range) => ({
    start: range.start,
    end: range.end,
    total: 0,
    bySeverity: emptySeverityCounts(),
    serviceCountsBySeverity: emptyServiceMaps(),
  }));

  for (const entry of entries) {
    const idx = findBucketIndex(working, entry.timestamp.getTime());
    if (idx < 0) continue;
    const bucket = working[idx];
    bucket.bySeverity[entry.severityText] += 1;
    bucket.total += 1;
    const tallies = bucket.serviceCountsBySeverity[entry.severityText];
    const name = entry.resource.serviceName;
    tallies.set(name, (tallies.get(name) ?? 0) + 1);
  }

  return working.map((b) => {
    const topServicesBySeverity = {} as Record<
      Severity,
      readonly ServiceTally[]
    >;
    const contributorsBySeverity = {} as Record<Severity, number>;
    for (const severity of SEVERITY_ORDER) {
      const tallies = b.serviceCountsBySeverity[severity];
      contributorsBySeverity[severity] = tallies.size;
      topServicesBySeverity[severity] = pickTopServices(
        tallies,
        topServicesLimit,
      );
    }
    return {
      start: b.start,
      end: b.end,
      total: b.total,
      bySeverity: b.bySeverity,
      topServicesBySeverity,
      contributorsBySeverity,
    };
  });
}

function pickTopServices(
  tallies: Map<string, number>,
  limit: number,
): readonly ServiceTally[] {
  const all: ServiceTally[] = [];
  for (const [name, count] of tallies) all.push({ name, count });
  all.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  return all.slice(0, limit);
}

function findBucketIndex(
  buckets: readonly { start: Date; end: Date }[],
  time: number,
): number {
  for (let i = 0; i < buckets.length; i++) {
    const startMs = buckets[i].start.getTime();
    const endMs = buckets[i].end.getTime();
    const isLast = i === buckets.length - 1;
    if (time >= startMs && (isLast ? time <= endMs : time < endMs)) {
      return i;
    }
  }
  return -1;
}

function emptySeverityCounts(): Record<Severity, number> {
  const out = {} as Record<Severity, number>;
  for (const s of SEVERITY_ORDER) out[s] = 0;
  return out;
}

function emptyServiceMaps(): Record<Severity, Map<string, number>> {
  const out = {} as Record<Severity, Map<string, number>>;
  for (const s of SEVERITY_ORDER) out[s] = new Map();
  return out;
}
