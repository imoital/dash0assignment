"use client";

import type { LogEntry } from "@/domain/logs/types";

interface LogDetailsProps {
  entry: LogEntry;
}

export function LogDetails({ entry }: LogDetailsProps) {
  return (
    <div className="grid gap-4 bg-muted/40 px-6 py-4 text-[12.5px] sm:grid-cols-2 lg:grid-cols-3">
      <Section title="Log record">
        <Row label="severityNumber" value={String(entry.severityNumber)} />
        <Row label="severityText" value={entry.severityText} />
        <Row
          label="timestamp"
          value={`${entry.timestamp.toISOString()} (${entry.timestamp.getTime()})`}
        />
        <Row label="id" value={entry.id} />
        <Row label="body" value={entry.body || "—"} multiline />
      </Section>

      <Section
        title="Log attributes"
        empty={Object.keys(entry.attributes).length === 0}
      >
        <KvGrid record={entry.attributes} />
      </Section>

      <div className="space-y-4">
        <Section title="Scope">
          <Row label="name" value={entry.scope.name ?? "—"} />
          <Row label="version" value={entry.scope.version ?? "—"} />
          <KvGrid record={entry.scope.attributes} />
        </Section>
        <Section title="Resource">
          <Row label="service.name" value={entry.resource.serviceName} />
          {entry.resource.serviceNamespace ? (
            <Row
              label="service.namespace"
              value={entry.resource.serviceNamespace}
            />
          ) : null}
          {entry.resource.serviceVersion ? (
            <Row
              label="service.version"
              value={entry.resource.serviceVersion}
            />
          ) : null}
          <KvGrid record={entry.resource.attributes} />
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
  empty,
}: {
  title: string;
  children: React.ReactNode;
  empty?: boolean;
}) {
  return (
    <div>
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="rounded-md border border-border bg-surface p-2.5">
        {empty ? (
          <span className="text-muted-foreground">No attributes</span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="grid grid-cols-[8rem_1fr] items-start gap-2 py-0.5">
      <span className="font-mono text-muted-foreground">{label}</span>
      <span
        className={`font-mono break-all text-foreground ${multiline ? "whitespace-pre-wrap" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function KvGrid({ record }: { record: Readonly<Record<string, unknown>> }) {
  const keys = Object.keys(record);
  if (keys.length === 0) return null;
  return (
    <div className="space-y-0.5">
      {keys.map((key) => (
        <div
          key={key}
          className="grid grid-cols-[8rem_1fr] items-start gap-2 py-0.5"
        >
          <span className="font-mono text-muted-foreground">{key}</span>
          <span className="font-mono break-all text-foreground">
            {formatValue(record[key])}
          </span>
        </div>
      ))}
    </div>
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
