"use client";

import type { LogEntry } from "@/domain/logs/types";
import { LogRow } from "../molecules/log-row";

interface LogsTableProps {
  entries: readonly LogEntry[];
  expandedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
  emptyState?: React.ReactNode;
}

export function LogsTable({
  entries,
  expandedIds,
  onToggle,
  emptyState,
}: LogsTableProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
        {emptyState ?? "No log records"}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-md border border-border bg-surface">
      <table className="w-full table-fixed border-collapse text-left text-[12px]">
        <thead className="bg-surface-elevated text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="w-8" aria-hidden />
            <th className="w-[7.25rem] py-2 pl-1.5">Severity</th>
            <th className="w-[15rem] py-2">Time (UTC)</th>
            <th className="w-[12rem] py-2">Service</th>
            <th className="py-2 pr-3">Body</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {entries.map((entry) => (
            <LogRow
              key={entry.id}
              entry={entry}
              expanded={expandedIds.has(entry.id)}
              onToggle={onToggle}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
