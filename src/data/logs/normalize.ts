import type { IExportLogsServiceRequest } from "@opentelemetry/otlp-transformer/build/src/logs/internal-types";

import type {
  LogEntry,
  LogEntryResource,
  LogEntryScope,
  Severity,
} from "@/domain/logs/types";
import { isSeverity } from "@/domain/logs/severity";
import { attrsToRecord, getAttr } from "./attributes";

const NS_PER_MS = BigInt(1_000_000);

export function normalizeLogs(
  payload: IExportLogsServiceRequest,
): readonly LogEntry[] {
  const entries: LogEntry[] = [];
  payload.resourceLogs?.forEach((rl, rIdx) => {
    const resourceAttrs = rl.resource?.attributes ?? [];
    const resource: LogEntryResource = {
      serviceName: stringOr(
        getAttr(resourceAttrs, "service.name"),
        "unknown_service",
      ),
      serviceNamespace: optionalString(
        getAttr(resourceAttrs, "service.namespace"),
      ),
      serviceVersion: optionalString(
        getAttr(resourceAttrs, "service.version"),
      ),
      attributes: attrsToRecord(resourceAttrs),
    };
    rl.scopeLogs?.forEach((sl, sIdx) => {
      const scope: LogEntryScope = {
        name: sl.scope?.name,
        version: sl.scope?.version,
        attributes: attrsToRecord(sl.scope?.attributes ?? []),
      };
      sl.logRecords?.forEach((log, lIdx) => {
        const ms = nanoToMs(log.timeUnixNano ?? log.observedTimeUnixNano);
        const wireText = log.severityText;
        const severityText: Severity = isSeverity(wireText)
          ? wireText
          : "UNSPECIFIED";
        entries.push({
          id: `${rIdx}:${sIdx}:${lIdx}`,
          timestamp: new Date(ms),
          severityNumber: log.severityNumber ?? 0,
          severityText,
          body: stringOr(getBody(log.body), ""),
          attributes: attrsToRecord(log.attributes ?? []),
          scope,
          resource,
        });
      });
    });
  });
  return Object.freeze(entries);
}

function nanoToMs(nano: unknown): number {
  if (nano == null) return 0;
  try {
    return Number(BigInt(String(nano)) / NS_PER_MS);
  } catch {
    return 0;
  }
}

function getBody(body: unknown): unknown {
  if (body && typeof body === "object" && "stringValue" in body) {
    const v = (body as { stringValue?: string | null }).stringValue;
    if (v != null) return v;
  }
  return body;
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
