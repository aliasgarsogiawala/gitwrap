import type { WrappedPeriod } from "./types";

export const WRAPPED_YEAR = 2026;

const DAY_MS = 86_400_000;

/**
 * January 1 through now, or through December 31 once the year is over.
 * Dates are UTC because GitHub's contribution calendar is keyed by UTC day.
 */
export function getWrappedPeriod(now: Date = new Date(), year = WRAPPED_YEAR): WrappedPeriod {
  const from = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
  const to = now < end ? now : end;

  return {
    year,
    from: from.toISOString(),
    to: to.toISOString(),
    isPartial: now < end,
    daysElapsed: Math.max(1, Math.floor((to.getTime() - from.getTime()) / DAY_MS) + 1),
  };
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
