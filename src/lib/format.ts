const number = new Intl.NumberFormat("en-US");
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

export const formatNumber = (n: number) => number.format(Math.round(n));

/** "2026-10-05" → "Oct 5". Calendar dates are UTC days. */
export const formatShortDate = (isoDay: string) =>
  shortDate.format(new Date(`${isoDay.slice(0, 10)}T00:00:00Z`));

export const formatLongDate = (isoDay: string) =>
  longDate.format(new Date(`${isoDay.slice(0, 10)}T00:00:00Z`));

export const formatPercent = (share: number) => `${Math.round(share * 100)}%`;

export const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many);

/** 15 → "3pm", 0 → "midnight", 12 → "noon". */
export function formatHour(hour: number): string {
  if (hour === 0) return "midnight";
  if (hour === 12) return "noon";
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

/** Whole years between two ISO dates. */
export function yearsBetween(fromIso: string, toIso: string): number {
  const from = new Date(fromIso);
  const to = new Date(toIso);
  let years = to.getUTCFullYear() - from.getUTCFullYear();
  if (
    to.getUTCMonth() < from.getUTCMonth() ||
    (to.getUTCMonth() === from.getUTCMonth() && to.getUTCDate() < from.getUTCDate())
  ) {
    years -= 1;
  }
  return Math.max(0, years);
}

/** 1 → "1st", 2 → "2nd", 11 → "11th". */
export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}
