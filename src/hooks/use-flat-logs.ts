"use client";

import { useMemo } from "react";
import type { LogEntry } from "@/domain/logs/types";
import { useLogsQuery } from "./use-logs-query";

/** Log query with entries sorted newest-first for a flat table. */
export function useFlatLogs() {
  const query = useLogsQuery();
  const data: readonly LogEntry[] = useMemo(() => {
    if (!query.data) return [];
    return [...query.data].sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
    );
  }, [query.data]);
  return { ...query, data };
}
