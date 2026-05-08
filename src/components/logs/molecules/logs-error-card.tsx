"use client";

import { AlertTriangle, RefreshCw, Wifi } from "lucide-react";
import type { LogsErrorViewModel } from "@/hooks/use-logs-error";

interface LogsErrorCardProps {
  error: LogsErrorViewModel;
  onRetry: () => void;
}

export function LogsErrorCard({ error, onRetry }: LogsErrorCardProps) {
  const Icon = error.kind === "network" ? Wifi : AlertTriangle;
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[12.5px]"
    >
      <Icon aria-hidden className="mt-0.5 h-4 w-4 text-red-300" />
      <div className="flex-1">
        <h2 className="text-sm font-semibold text-red-200">{error.title}</h2>
        <p className="mt-1 text-red-200/80">{error.message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/15 px-2.5 py-1 text-[12px] font-medium text-red-100 hover:bg-red-500/25"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Retry
      </button>
    </div>
  );
}
