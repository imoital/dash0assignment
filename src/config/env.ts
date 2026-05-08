function getLogsApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_LOGS_API_URL?.trim();
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_LOGS_API_URL is not set. Copy .env.example to .env.local or set it in your host (e.g. Vercel project env).",
    );
  }
  return url;
}

export const env = {
  logsApiUrl: getLogsApiUrl(),
} as const;
