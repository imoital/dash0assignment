"use client";

import { useMemo } from "react";
import { buildHistogramBuckets } from "@/domain/logs/histogram";
import type { HistogramBucket } from "@/domain/logs/types";
import { useLogsQuery } from "./use-logs-query";

/** Log query plus time-bucket histogram data for the chart. */
export function useHistogramBuckets() {
  const query = useLogsQuery();
  const data: readonly HistogramBucket[] = useMemo(() => {
    if (!query.data) return [];
    return buildHistogramBuckets(query.data);
  }, [query.data]);
  return { ...query, data };
}
