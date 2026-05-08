"use client";

import { format } from "date-fns";
import { SEVERITY_ORDER, SEVERITY_TOKENS } from "@/domain/logs/severity";
import type { ServiceTally, Severity } from "@/domain/logs/types";

export interface HistogramTooltipRow {
  start: number;
  end: number;
  total: number;
  bySeverity: Record<Severity, number>;
  topServicesBySeverity: Record<Severity, readonly ServiceTally[]>;
  contributorsBySeverity: Record<Severity, number>;
}

interface TooltipPayloadEntry {
  payload: HistogramTooltipRow;
}

interface HistogramTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}

export function HistogramTooltip({ active, payload }: HistogramTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;
  const start = format(new Date(row.start), "yyyy-MM-dd HH:mm:ss");
  const end = format(new Date(row.end), "yyyy-MM-dd HH:mm:ss");
  const presentSeverities = SEVERITY_ORDER.filter(
    (s) => row.bySeverity[s] > 0,
  );
  return (
    <div className="min-w-[240px] rounded-md border border-border bg-surface-elevated px-2.5 py-2 text-[11.5px] shadow-xl">
      <div className="mb-1.5 font-mono text-muted-foreground">
        {start} → {end}
      </div>
      <div className="space-y-1.5">
        {presentSeverities.map((s) => {
          const top = row.topServicesBySeverity[s] ?? [];
          const remaining = (row.contributorsBySeverity[s] ?? 0) - top.length;
          return (
            <div key={s}>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className="h-2 w-2 rounded-sm"
                    style={{ background: SEVERITY_TOKENS[s].color }}
                  />
                  <span className="font-mono text-foreground">{s}</span>
                </span>
                <span className="font-mono tabular-nums">
                  {row.bySeverity[s]}
                </span>
              </div>
              {top.length > 0 ? (
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-3.5 font-mono text-[10.5px] text-muted-foreground">
                  {top.map((tally, i) => (
                    <span key={tally.name} className="inline-flex items-center">
                      <span className="text-foreground/85">{tally.name}</span>
                      <span className="ml-1 tabular-nums">{tally.count}</span>
                      {i < top.length - 1 ? (
                        <span aria-hidden className="ml-2 opacity-50">
                          ·
                        </span>
                      ) : null}
                    </span>
                  ))}
                  {remaining > 0 ? (
                    <span className="opacity-70">+ {remaining} more</span>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-border pt-1 font-mono">
        <span className="text-muted-foreground">total</span>
        <span className="tabular-nums">{row.total}</span>
      </div>
    </div>
  );
}
