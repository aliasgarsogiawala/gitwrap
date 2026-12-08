"use client";

import { useSyncExternalStore } from "react";

import { WRAPPED_YEAR } from "@/lib/wrapped/period";

const DAY_MS = 86_400_000;

/** Days left in the year, in the visitor's own timezone. Null after it ends. */
function daysLeft(): number | null {
  const now = new Date();
  const end = new Date(WRAPPED_YEAR + 1, 0, 1);
  if (now >= end) return null;
  return Math.ceil((end.getTime() - now.getTime()) / DAY_MS);
}

// The page is static, so the count is computed in the browser only. It
// changes at most once a day; no need to subscribe to anything.
const subscribe = () => () => {};

/** "23 days left in 2026". Renders nothing on the server or once the year is over. */
export function YearCountdown({ className = "" }: { className?: string }) {
  const days = useSyncExternalStore(subscribe, daysLeft, () => null);
  if (days === null) return null;
  return (
    <span className={className}>
      {days === 1 ? "Last day of" : `${days} days left in`} {WRAPPED_YEAR}
    </span>
  );
}
