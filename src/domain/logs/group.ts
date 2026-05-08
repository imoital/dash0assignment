import type { LogEntry, LogGroup } from "./types";

export type KeyOf = (entry: LogEntry) => string;

export function serviceKeyOf(entry: LogEntry): string {
  const ns = entry.resource.serviceNamespace?.trim();
  const name = entry.resource.serviceName || "unknown_service";
  const version = entry.resource.serviceVersion?.trim();
  const left = ns ? `${ns}/${name}` : name;
  return version ? `${left}@${version}` : left;
}

export function groupBy(
  entries: readonly LogEntry[],
  keyOf: KeyOf = serviceKeyOf,
): readonly LogGroup[] {
  const map = new Map<string, LogEntry[]>();
  for (const entry of entries) {
    const key = keyOf(entry);
    const bucket = map.get(key);
    if (bucket) bucket.push(entry);
    else map.set(key, [entry]);
  }
  const groups: LogGroup[] = [];
  for (const [key, bucketEntries] of map) {
    groups.push({
      key,
      resource: bucketEntries[0].resource,
      entries: bucketEntries,
    });
  }
  groups.sort((a, b) => a.key.localeCompare(b.key));
  return groups;
}
