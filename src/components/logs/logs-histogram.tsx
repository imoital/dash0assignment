"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { useMemo } from "react";
import { SEVERITY_ORDER, SEVERITY_TOKENS } from "@/domain/logs/severity";
import type {
  HistogramBucket,
  ServiceTally,
  Severity,
} from "@/domain/logs/types";

interface LogsHistogramProps {
  buckets: readonly HistogramBucket[];
  isFetching?: boolean;
}

interface ChartRow {
  start: number;
  end: number;
  label: string;
  total: number;
  bySeverity: Record<Severity, number>;
  topServicesBySeverity: Record<Severity, readonly ServiceTally[]>;
  contributorsBySeverity: Record<Severity, number>;
}

const STACK_ID = "severity";

const SEVERITY_BARS: readonly Severity[] = [
  "TRACE",
  "DEBUG",
  "INFO",
  "WARN",
  "ERROR",
  "FATAL",
  "UNSPECIFIED",
];

export function LogsHistogram({ buckets, isFetching }: LogsHistogramProps) {
  const data: ChartRow[] = useMemo(
    () =>
      buckets.map((b) => ({
        start: b.start.getTime(),
        end: b.end.getTime(),
        label: format(b.start, "MMM d HH:mm"),
        total: b.total,
        bySeverity: b.bySeverity as Record<Severity, number>,
        topServicesBySeverity: b.topServicesBySeverity as Record<
          Severity,
          readonly ServiceTally[]
        >,
        contributorsBySeverity: b.contributorsBySeverity as Record<
          Severity,
          number
        >,
      })),
    [buckets],
  );

  const presentSeverities = useMemo(() => {
    const seen = new Set<Severity>();
    for (const row of data) {
      for (const s of SEVERITY_ORDER) {
        if (row.bySeverity[s] > 0) seen.add(s);
      }
    }
    return SEVERITY_ORDER.filter((s) => seen.has(s));
  }, [data]);

  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-md border border-border bg-surface text-sm text-muted-foreground">
        No data to plot
      </div>
    );
  }

  return (
    <div
      className={`rounded-md border border-border bg-surface transition-opacity ${isFetching ? "opacity-60" : ""}`}
      aria-busy={isFetching}
    >
      <SeverityLegend severities={presentSeverities} />
      <div className="h-40 w-full p-3 pt-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 4, bottom: 0, left: -16 }}
          >
            <CartesianGrid
              strokeDasharray="2 4"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={48}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              allowDecimals={false}
              width={36}
            />
            <Tooltip
              cursor={{
                fill: "color-mix(in oklab, var(--accent) 12%, transparent)",
              }}
              content={<HistogramTooltip />}
            />
            {SEVERITY_BARS.map((severity, idx) => (
              <Bar
                key={severity}
                dataKey={(row: ChartRow) => row.bySeverity[severity] ?? 0}
                name={severity}
                stackId={STACK_ID}
                fill={SEVERITY_TOKENS[severity].color}
                radius={
                  idx === SEVERITY_BARS.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]
                }
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function SeverityLegend({ severities }: { severities: readonly Severity[] }) {
  if (severities.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/60 px-3 py-2 text-[11px]">
      <span className="font-mono uppercase tracking-wider text-muted-foreground">
        Severity
      </span>
      {severities.map((s) => (
        <span key={s} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-2 w-2 rounded-sm"
            style={{ background: SEVERITY_TOKENS[s].color }}
          />
          <span className="font-mono text-muted-foreground">{s}</span>
        </span>
      ))}
    </div>
  );
}

interface TooltipPayloadEntry {
  payload: ChartRow;
}

interface HistogramTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}

function HistogramTooltip({ active, payload }: HistogramTooltipProps) {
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
