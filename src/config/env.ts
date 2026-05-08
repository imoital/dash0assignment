const DEFAULT_LOGS_API_URL =
  "https://take-home-assignment-otlp-logs-api.vercel.app/api/logs";

export const env = {
  logsApiUrl: process.env.NEXT_PUBLIC_LOGS_API_URL ?? DEFAULT_LOGS_API_URL,
} as const;
