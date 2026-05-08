import type { LogEntry } from "@/domain/logs/types";
import type { LogsRepository } from "./logs-repository";

export function createInMemoryLogsRepository(
  entries: readonly LogEntry[],
): LogsRepository {
  return {
    async getLogs() {
      return entries;
    },
  };
}
