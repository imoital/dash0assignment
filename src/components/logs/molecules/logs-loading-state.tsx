"use client";

export function LogsLoadingState() {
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
