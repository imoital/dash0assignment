import type { Severity } from "./types";

export const SEVERITY_ORDER: readonly Severity[] = [
  "FATAL",
  "ERROR",
  "WARN",
  "INFO",
  "DEBUG",
  "TRACE",
  "UNSPECIFIED",
];

export const SEVERITY_VALUES: ReadonlySet<Severity> = new Set(SEVERITY_ORDER);

export interface SeverityToken {
  readonly label: Severity;
  readonly letter: string;
  readonly color: string;
  readonly bgClass: string;
  readonly borderClass: string;
  readonly textClass: string;
}

export const SEVERITY_TOKENS: Record<Severity, SeverityToken> = {
  FATAL: {
    label: "FATAL",
    letter: "F",
    color: "var(--sev-fatal)",
    bgClass: "bg-fuchsia-500/15",
    borderClass: "border-fuchsia-500/40",
    textClass: "text-fuchsia-300",
  },
  ERROR: {
    label: "ERROR",
    letter: "E",
    color: "var(--sev-error)",
    bgClass: "bg-red-500/15",
    borderClass: "border-red-500/40",
    textClass: "text-red-300",
  },
  WARN: {
    label: "WARN",
    letter: "W",
    color: "var(--sev-warn)",
    bgClass: "bg-amber-500/15",
    borderClass: "border-amber-500/40",
    textClass: "text-amber-300",
  },
  INFO: {
    label: "INFO",
    letter: "I",
    color: "var(--sev-info)",
    bgClass: "bg-blue-500/15",
    borderClass: "border-blue-500/40",
    textClass: "text-blue-300",
  },
  DEBUG: {
    label: "DEBUG",
    letter: "D",
    color: "var(--sev-debug)",
    bgClass: "bg-sky-500/15",
    borderClass: "border-sky-500/40",
    textClass: "text-sky-300",
  },
  TRACE: {
    label: "TRACE",
    letter: "T",
    color: "var(--sev-trace)",
    bgClass: "bg-slate-400/15",
    borderClass: "border-slate-400/40",
    textClass: "text-slate-300",
  },
  UNSPECIFIED: {
    label: "UNSPECIFIED",
    letter: "·",
    color: "var(--sev-unspecified)",
    bgClass: "bg-zinc-500/15",
    borderClass: "border-zinc-500/40",
    textClass: "text-zinc-300",
  },
};

export function isSeverity(value: unknown): value is Severity {
  return typeof value === "string" && SEVERITY_VALUES.has(value as Severity);
}
