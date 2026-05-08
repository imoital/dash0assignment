"use client";

import { formatDistanceToNowStrict } from "date-fns";
import { useTick } from "@/hooks/use-tick";

interface TimeCellProps {
  timestamp: Date;
}

export function TimeCell({ timestamp }: TimeCellProps) {
  useTick(30_000);
  const absolute = formatAbsoluteUtc(timestamp);
  const relative = relativeOf(timestamp);
  return (
    <time
      dateTime={timestamp.toISOString()}
      title={`${absolute} UTC · ${relative}`}
      className="font-mono text-[11.5px] tabular-nums whitespace-nowrap"
    >
      {absolute}
    </time>
  );
}

function relativeOf(date: Date): string {
  try {
    return formatDistanceToNowStrict(date, { addSuffix: true });
  } catch {
    return "";
  }
}

function formatAbsoluteUtc(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const MM = pad(date.getUTCMonth() + 1);
  const dd = pad(date.getUTCDate());
  const hh = pad(date.getUTCHours());
  const mm = pad(date.getUTCMinutes());
  const ss = pad(date.getUTCSeconds());
  const ms = String(date.getUTCMilliseconds()).padStart(3, "0");
  return `${yyyy}-${MM}-${dd} ${hh}:${mm}:${ss}.${ms}`;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
