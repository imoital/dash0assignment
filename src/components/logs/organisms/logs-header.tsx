"use client";

import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { Activity, Layers, RefreshCw } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { useTick } from "@/hooks/use-tick";
import { cn } from "@/lib/cn";

export type ViewMode = "flat" | "grouped";

interface LogsHeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  isFetching: boolean;
  lastUpdatedAt?: Date | null;
  onRefresh: () => void;
  totalCount?: number;
}

export function LogsHeader({
  viewMode,
  onViewModeChange,
  isFetching,
  lastUpdatedAt,
  onRefresh,
  totalCount,
}: LogsHeaderProps) {
  const lastUpdatedLabel = useLiveRelative(lastUpdatedAt);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
      <div className="flex items-center gap-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface-elevated">
          <Activity aria-hidden className="h-3.5 w-3.5 text-blue-300" />
        </div>
        <div>
          <h1 className="text-[13.5px] font-semibold tracking-tight">
            OTLP Log Viewer
          </h1>
          <p className="text-[11px] text-muted-foreground">
            {typeof totalCount === "number"
              ? `${totalCount.toLocaleString()} log records`
              : "Loading log records…"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span
          className="font-mono text-[11px] text-muted-foreground"
          aria-live="polite"
          aria-atomic
        >
          {isFetching
            ? "Refreshing…"
            : lastUpdatedLabel
              ? `Last fetched ${lastUpdatedLabel}`
              : ""}
        </span>
        <ToggleGroup.Root
          type="single"
          value={viewMode}
          onValueChange={(value) => {
            if (value === "flat" || value === "grouped") onViewModeChange(value);
          }}
          aria-label="View mode"
          className="flex overflow-hidden rounded-md border border-border bg-surface-elevated"
        >
          <ToggleItem value="flat" label="Flat" icon="rows" />
          <ToggleItem value="grouped" label="Grouped" icon="groups" />
        </ToggleGroup.Root>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isFetching}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1 text-[12px] font-medium text-foreground transition-colors",
            "hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          <RefreshCw
            aria-hidden
            className={cn("h-3.5 w-3.5", isFetching && "animate-spin")}
          />
          Refresh
        </button>
      </div>
    </header>
  );
}

function ToggleItem({
  value,
  label,
  icon,
}: {
  value: ViewMode;
  label: string;
  icon: "rows" | "groups";
}) {
  return (
    <ToggleGroup.Item
      value={value}
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors",
        "hover:bg-muted/60 hover:text-foreground",
        "data-[state=on]:bg-blue-500/15 data-[state=on]:text-blue-200",
      )}
    >
      {icon === "rows" ? (
        <RowsIcon className="h-3 w-3" />
      ) : (
        <Layers aria-hidden className="h-3 w-3" />
      )}
      {label}
    </ToggleGroup.Item>
  );
}

function RowsIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <line x1="1.5" y1="3" x2="10.5" y2="3" />
      <line x1="1.5" y1="6" x2="10.5" y2="6" />
      <line x1="1.5" y1="9" x2="10.5" y2="9" />
    </svg>
  );
}

function useLiveRelative(date?: Date | null): string {
  useTick(5_000);
  if (!date) return "";
  try {
    return formatDistanceToNowStrict(date, { addSuffix: true });
  } catch {
    return "";
  }
}
