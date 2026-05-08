"use client";

import { useState } from "react";
import { AlertTriangle, Inbox, RefreshCw, Wifi } from "lucide-react";
import { useFlatLogs } from "@/hooks/use-flat-logs";
import { useGroupedLogs } from "@/hooks/use-grouped-logs";
import { useHistogramBuckets } from "@/hooks/use-histogram-buckets";
import { useRefreshLogs } from "@/hooks/use-refresh-logs";
import { HttpError, NetworkError } from "@/data/logs/errors";
import { LogsHeader, type ViewMode } from "./logs-header";
import { LogsHistogram } from "./logs-histogram";
import { LogsTable } from "./logs-table";
import { LogsGroupedView } from "./logs-grouped-view";

export function LogsView() {
  const [viewMode, setViewMode] = useState<ViewMode>("flat");
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const flat = useFlatLogs();
  const grouped = useGroupedLogs();
  const histogram = useHistogramBuckets();
  const refresh = useRefreshLogs();

  const handleToggleEntry = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const lastUpdatedAt = flat.dataUpdatedAt ? new Date(flat.dataUpdatedAt) : null;
  const totalCount = flat.data.length;
  const isInitialLoading = flat.isLoading;
  const error = flat.error;
  const isEmpty = !isInitialLoading && !error && totalCount === 0;

  return (
    <div className="mx-auto flex max-w-[1300px] flex-col gap-4 px-5 py-5">
      <LogsHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isFetching={flat.isFetching}
        lastUpdatedAt={lastUpdatedAt}
        onRefresh={() => refresh()}
        totalCount={isInitialLoading || error ? undefined : totalCount}
      />

      {error ? (
        <ErrorCard error={error} onRetry={() => refresh()} />
      ) : isInitialLoading ? (
        <LoadingState />
      ) : isEmpty ? (
        <EmptyState onRetry={() => refresh()} />
      ) : (
        <>
          <LogsHistogram
            buckets={histogram.data}
            isFetching={flat.isFetching}
          />
          {viewMode === "flat" ? (
            <LogsTable
              entries={flat.data}
              expandedIds={expandedIds}
              onToggle={handleToggleEntry}
            />
          ) : (
            <LogsGroupedView
              groups={grouped.data}
              expandedIds={expandedIds}
              onToggle={handleToggleEntry}
            />
          )}
        </>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3" aria-busy>
      <div className="h-40 animate-pulse rounded-md border border-border bg-surface" />
      <div className="overflow-hidden rounded-md border border-border bg-surface">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 border-b border-border/60 px-3 py-2.5 last:border-0"
          >
            <div className="h-3.5 w-16 animate-pulse rounded bg-muted" />
            <div className="h-3.5 w-44 animate-pulse rounded bg-muted" />
            <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
            <div className="h-3.5 flex-1 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ onRetry }: { onRetry: () => void }) {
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

function ErrorCard({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const isHttp = error instanceof HttpError;
  const isNetwork = error instanceof NetworkError;
  const Icon = isNetwork ? Wifi : AlertTriangle;
  const title = isHttp
    ? `API responded with ${error.status}`
    : isNetwork
      ? "Could not reach the logs API"
      : "Something went wrong loading logs";
  const message = isHttp
    ? error.statusText || "The server returned an error response."
    : isNetwork
      ? error.message
      : error instanceof Error
        ? error.message
        : "Unknown error";

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[12.5px]"
    >
      <Icon aria-hidden className="mt-0.5 h-4 w-4 text-red-300" />
      <div className="flex-1">
        <h2 className="text-sm font-semibold text-red-200">{title}</h2>
        <p className="mt-1 text-red-200/80">{message}</p>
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
