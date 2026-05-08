"use client";

import { HttpError, NetworkError } from "@/data/logs/errors";

export type LogsErrorKind = "http" | "network" | "unknown";

export interface LogsErrorViewModel {
  readonly kind: LogsErrorKind;
  readonly title: string;
  readonly message: string;
}

/** Turns fetch/repository errors into titles and messages for the UI. */
export function toLogsErrorViewModel(
  error: unknown,
): LogsErrorViewModel | null {
  if (!error) return null;
  if (error instanceof HttpError) {
    return {
      kind: "http",
      title: `API responded with ${error.status}`,
      message: error.statusText || "The server returned an error response.",
    };
  }
  if (error instanceof NetworkError) {
    return {
      kind: "network",
      title: "Could not reach the logs API",
      message: error.message,
    };
  }
  return {
    kind: "unknown",
    title: "Something went wrong loading logs",
    message: error instanceof Error ? error.message : "Unknown error",
  };
}
