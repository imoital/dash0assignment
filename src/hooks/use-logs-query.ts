"use client";

import { useQuery } from "@tanstack/react-query";
import { useLogsRepository } from "@/providers/logs-repository-provider";
import type { LogEntry } from "@/domain/logs/types";

export const LOGS_QUERY_KEY = ["logs"] as const;

/** Server state for OTLP logs via TanStack Query and the injected repository. */
export function useLogsQuery() {
  const repository = useLogsRepository();
  return useQuery<readonly LogEntry[]>({
    queryKey: LOGS_QUERY_KEY,
    queryFn: ({ signal }) => repository.getLogs(signal),
  });
}
