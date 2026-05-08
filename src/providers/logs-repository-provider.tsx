"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { LogsRepository } from "@/data/logs/logs-repository";

const LogsRepositoryContext = createContext<LogsRepository | null>(null);

export function LogsRepositoryProvider({
  value,
  children,
}: {
  value: LogsRepository;
  children: ReactNode;
}) {
  return (
    <LogsRepositoryContext.Provider value={value}>
      {children}
    </LogsRepositoryContext.Provider>
  );
}

export function useLogsRepository(): LogsRepository {
  const ctx = useContext(LogsRepositoryContext);
  if (!ctx) {
    throw new Error(
      "useLogsRepository must be used inside <LogsRepositoryProvider>",
    );
  }
  return ctx;
}
