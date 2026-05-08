"use client";

import { SEVERITY_TOKENS } from "@/domain/logs/severity";
import type { Severity } from "@/domain/logs/types";

interface SeverityLegendProps {
  severities: readonly Severity[];
}

export function SeverityLegend({ severities }: SeverityLegendProps) {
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
