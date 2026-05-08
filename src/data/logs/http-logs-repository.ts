import type { IExportLogsServiceRequest } from "@opentelemetry/otlp-transformer/build/src/logs/internal-types";

import { HttpError, NetworkError } from "./errors";
import type { LogsRepository } from "./logs-repository";
import { normalizeLogs } from "./normalize";

export function createHttpLogsRepository(endpoint: string): LogsRepository {
  return {
    async getLogs(signal) {
      let res: Response;
      try {
        res = await fetch(endpoint, {
          signal,
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
      } catch (e) {
        if ((e as Error).name === "AbortError") throw e;
        throw new NetworkError((e as Error).message);
      }
      if (!res.ok) throw new HttpError(res.status, res.statusText);
      const payload = (await res.json()) as IExportLogsServiceRequest;
      return normalizeLogs(payload);
    },
  };
}
