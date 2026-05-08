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
import {
  HistogramTooltip,
  type HistogramTooltipRow,
} from "../molecules/histogram-tooltip";
import { SeverityLegend } from "../molecules/severity-legend";

interface LogsHistogramProps {
  buckets: readonly HistogramBucket[];
  isFetching?: boolean;
}

interface ChartRow extends HistogramTooltipRow {
  label: string;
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
