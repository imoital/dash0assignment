import type { LogEntry } from "@/domain/logs/types";

export interface LogsRepository {
  getLogs(signal?: AbortSignal): Promise<readonly LogEntry[]>;
}
