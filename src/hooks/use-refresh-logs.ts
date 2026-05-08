"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LOGS_QUERY_KEY } from "./use-logs-query";

/** Returns a function that invalidates the logs query so data refetches. */
export function useRefreshLogs() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: LOGS_QUERY_KEY });
}
