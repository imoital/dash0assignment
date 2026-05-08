"use client";

import * as Collapsible from "@radix-ui/react-collapsible";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import type { LogGroup } from "@/domain/logs/types";
import { LogsTable } from "./logs-table";

interface LogsGroupedViewProps {
  groups: readonly LogGroup[];
  expandedIds: ReadonlySet<string>;
  onToggle: (id: string) => void;
}

export function LogsGroupedView({
  groups,
  expandedIds,
  onToggle,
}: LogsGroupedViewProps) {
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(
    () => new Set(groups.map((g) => g.key)),
  );

  const handleGroupToggle = (key: string, open: boolean) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (open) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  if (groups.length === 0) {
    return (
      <div className="rounded-md border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
        No log records
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
        <button
          type="button"
          onClick={() => setOpenGroups(new Set(groups.map((g) => g.key)))}
          className="rounded border border-border px-2 py-0.5 transition-colors hover:bg-muted hover:text-foreground"
        >
          Expand all
        </button>
        <button
          type="button"
          onClick={() => setOpenGroups(new Set())}
          className="rounded border border-border px-2 py-0.5 transition-colors hover:bg-muted hover:text-foreground"
        >
          Collapse all
        </button>
      </div>
      {groups.map((group) => (
        <GroupCard
          key={group.key}
          group={group}
          open={openGroups.has(group.key)}
          onOpenChange={(open) => handleGroupToggle(group.key, open)}
          expandedIds={expandedIds}
          onToggleEntry={onToggle}
        />
      ))}
    </div>
  );
}

interface GroupCardProps {
  group: LogGroup;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expandedIds: ReadonlySet<string>;
  onToggleEntry: (id: string) => void;
}

function GroupCard({
  group,
  open,
  onOpenChange,
  expandedIds,
  onToggleEntry,
}: GroupCardProps) {
  const { resource } = group;
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={onOpenChange}
      className="overflow-hidden rounded-md border border-border bg-surface"
    >
      <Collapsible.Trigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 bg-surface-elevated px-3 py-2 text-left text-[12.5px] hover:bg-muted/60"
        >
          <ChevronRight
            aria-hidden
            className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-90 text-foreground" : ""}`}
          />
          <span className="font-mono font-semibold text-foreground">
            {resource.serviceName}
          </span>
          {resource.serviceNamespace ? (
            <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
              ns: {resource.serviceNamespace}
            </span>
          ) : null}
          {resource.serviceVersion ? (
            <span className="rounded border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10.5px] text-blue-300">
              v{resource.serviceVersion}
            </span>
          ) : null}
          <span className="ml-auto font-mono text-[11px] tabular-nums text-muted-foreground">
            {group.entries.length} log{group.entries.length === 1 ? "" : "s"}
          </span>
        </button>
      </Collapsible.Trigger>
      <Collapsible.Content>
        <div className="border-t border-border bg-surface p-2">
          <LogsTable
            entries={group.entries}
            expandedIds={expandedIds}
            onToggle={onToggleEntry}
          />
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
