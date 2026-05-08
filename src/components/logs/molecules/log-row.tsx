"use client";

import { ChevronRight } from "lucide-react";
import type { LogEntry } from "@/domain/logs/types";
import { cn } from "@/lib/cn";
import { SeverityBadge } from "../atoms/severity-badge";
import { TimeCell } from "../atoms/time-cell";
import { LogDetails } from "./log-details";

interface LogRowProps {
  entry: LogEntry;
  expanded: boolean;
  onToggle: (id: string) => void;
}

export function LogRow({ entry, expanded, onToggle }: LogRowProps) {
  const detailsId = `log-details-${entry.id}`;

  return (
    <>
      <tr
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => onToggle(entry.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle(entry.id);
          }
        }}
        className={cn(
          "group cursor-pointer border-b border-border/60 outline-none transition-colors",
          "hover:bg-muted/50 focus-visible:bg-muted/50",
          expanded && "bg-muted/40",
        )}
      >
        <td className="w-8 pl-3">
          <ChevronRight
            aria-hidden
            className={cn(
              "h-3.5 w-3.5 text-muted-foreground transition-transform",
              expanded && "rotate-90 text-foreground",
            )}
          />
        </td>
        <td className="w-[7.25rem] py-2 pr-4">
          <SeverityBadge
            severity={entry.severityText}
            severityNumber={entry.severityNumber}
          />
        </td>
        <td className="w-[15rem] py-2 pr-4 text-muted-foreground">
          <TimeCell timestamp={entry.timestamp} />
        </td>
        <td className="py-2 pr-4 text-muted-foreground">
          <span className="font-mono text-[11.5px]">
            {entry.resource.serviceName}
          </span>
        </td>
        <td className="py-2 pr-3">
          <span
            className="block truncate font-mono text-[12.5px] text-foreground"
            title={entry.body}
          >
            {entry.body || (
              <span className="italic text-muted-foreground">No body</span>
            )}
          </span>
        </td>
      </tr>
      {expanded ? (
        <tr id={detailsId}>
          <td colSpan={5} className="border-b border-border/60 p-0">
            <LogDetails entry={entry} />
          </td>
        </tr>
      ) : null}
    </>
  );
}
