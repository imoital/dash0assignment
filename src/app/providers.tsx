"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { createHttpLogsRepository } from "@/data/logs/http-logs-repository";
import { env } from "@/config/env";
import { LogsRepositoryProvider } from "./logs-repository-context";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: Infinity,
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const [repository] = useState(() => createHttpLogsRepository(env.logsApiUrl));

  return (
    <QueryClientProvider client={client}>
      <LogsRepositoryProvider value={repository}>
        {children}
      </LogsRepositoryProvider>
    </QueryClientProvider>
  );
}
