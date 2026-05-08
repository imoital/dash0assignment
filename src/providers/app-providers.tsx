"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { env } from "@/config/env";
import { createHttpLogsRepository } from "@/data/logs/http-logs-repository";
import { LogsRepositoryProvider } from "./logs-repository-provider";
import { createLogsQueryClient } from "./query-client";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createLogsQueryClient);
  const [repository] = useState(() => createHttpLogsRepository(env.logsApiUrl));

  return (
    <QueryClientProvider client={client}>
      <LogsRepositoryProvider value={repository}>
        {children}
      </LogsRepositoryProvider>
    </QueryClientProvider>
  );
}
