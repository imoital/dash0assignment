"use client";

import { Inbox, RefreshCw } from "lucide-react";

interface LogsEmptyStateProps {
  onRetry: () => void;
}

export function LogsEmptyState({ onRetry }: LogsEmptyStateProps) {
  return (
    <div className="rounded-md border border-border bg-surface p-12 text-center">
      <Inbox className="mx-auto mb-3 h-8 w-8 text-muted-foreground" aria-hidden />
      <h2 className="text-sm font-semibold">No log records returned</h2>
      <p className="mx-auto mt-1 max-w-md text-[12.5px] text-muted-foreground">
        The mock API returns a fresh, randomly-generated batch on every call.
        Try again to load a new sample.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-[12px] font-medium hover:bg-muted"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Retry
      </button>
    </div>
  );
}
