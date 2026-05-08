"use client";

import { useState } from "react";
import { useFlatLogs } from "@/hooks/use-flat-logs";
import { useGroupedLogs } from "@/hooks/use-grouped-logs";
import { useHistogramBuckets } from "@/hooks/use-histogram-buckets";
import { toLogsErrorViewModel } from "@/hooks/use-logs-error";
import { useRefreshLogs } from "@/hooks/use-refresh-logs";
import { LogsEmptyState } from "../molecules/logs-empty-state";
import { LogsErrorCard } from "../molecules/logs-error-card";
import { LogsLoadingState } from "../molecules/logs-loading-state";
import { LogsGroupedView } from "../organisms/logs-grouped-view";
import { LogsHeader, type ViewMode } from "../organisms/logs-header";
import { LogsHistogram } from "../organisms/logs-histogram";
import { LogsTable } from "../organisms/logs-table";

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
  const error = toLogsErrorViewModel(flat.error);
  const isEmpty = !isInitialLoading && !error && totalCount === 0;

  const refreshLogs = () => {
    setExpandedIds(new Set());
    return refresh();
  };

  return (
    <div className="mx-auto flex max-w-[1300px] flex-col gap-4 px-5 py-5">
      <LogsHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isFetching={flat.isFetching}
        lastUpdatedAt={lastUpdatedAt}
        onRefresh={refreshLogs}
        totalCount={isInitialLoading || error ? undefined : totalCount}
      />

      {error ? (
        <LogsErrorCard error={error} onRetry={refreshLogs} />
      ) : isInitialLoading ? (
        <LogsLoadingState />
      ) : isEmpty ? (
        <LogsEmptyState onRetry={refreshLogs} />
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
              key={flat.dataUpdatedAt}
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
