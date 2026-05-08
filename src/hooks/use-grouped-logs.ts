"use client";

import { useMemo } from "react";
import { groupBy, serviceKeyOf } from "@/domain/logs/group";
import type { LogGroup } from "@/domain/logs/types";
import { useLogsQuery } from "./use-logs-query";

/** Log query with entries grouped by service name. */
export function useGroupedLogs() {
  const query = useLogsQuery();
  const data: readonly LogGroup[] = useMemo(() => {
    if (!query.data) return [];
    return groupBy(query.data, serviceKeyOf);
  }, [query.data]);
  return { ...query, data };
}
