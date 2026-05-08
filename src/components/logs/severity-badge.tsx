"use client";

import type { Severity } from "@/domain/logs/types";
import { SEVERITY_TOKENS } from "@/domain/logs/severity";
import { cn } from "@/lib/cn";

interface SeverityBadgeProps {
  severity: Severity;
  severityNumber?: number;
  className?: string;
}

export function SeverityBadge({
  severity,
  severityNumber,
  className,
}: SeverityBadgeProps) {
  const token = SEVERITY_TOKENS[severity];
  const showNumberSuffix =
    typeof severityNumber === "number" &&
    severityNumber > 0 &&
    !inDefaultBucket(severity, severityNumber);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-mono font-semibold uppercase tracking-wider",
        token.bgClass,
        token.borderClass,
        token.textClass,
        className,
      )}
      title={`severityNumber=${severityNumber ?? 0} (${token.label})`}
    >
      <span aria-hidden className="opacity-70">
        {token.letter}
      </span>
      <span>{token.label}</span>
      {showNumberSuffix ? (
        <span className="opacity-60">·{severityNumber}</span>
      ) : null}
    </span>
  );
}

const DEFAULT_NUMBERS: Record<Severity, number> = {
  UNSPECIFIED: 0,
  TRACE: 1,
  DEBUG: 5,
  INFO: 9,
  WARN: 13,
  ERROR: 17,
  FATAL: 21,
};

function inDefaultBucket(severity: Severity, n: number): boolean {
  return DEFAULT_NUMBERS[severity] === n;
}
