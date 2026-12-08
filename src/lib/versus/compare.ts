/**
 * Head-to-head: two people's years, row by row. Counting rows have a winner;
 * style rows (language, hours, weekends) are just shown side by side. Pure
 * and client-safe.
 */
import { formatHour, formatNumber, formatPercent } from "@/lib/format";
import { matchProfiles, toTwinProfile, type TwinMatch } from "@/lib/twin/similarity";
import { valueOf } from "@/lib/wrapped/metric";
import type { WrappedData } from "@/lib/wrapped/types";

export interface VersusRow {
  label: string;
  a: string;
  b: string;
  /** Null for rows that are about style, not more-is-better, and for ties. */
  winner: "a" | "b" | null;
}

export interface Versus {
  rows: VersusRow[];
  score: { a: number; b: number };
  /** How many rows are more-is-better. */
  categories: number;
  match: TwinMatch;
}

const counted = (label: string, a: number, b: number): VersusRow => ({
  label,
  a: formatNumber(a),
  b: formatNumber(b),
  winner: a === b ? null : a > b ? "a" : "b",
});

const shown = (label: string, a: string | null, b: string | null): VersusRow | null =>
  a === null && b === null ? null : { label, a: a ?? "–", b: b ?? "–", winner: null };

function peakHour(data: WrappedData): string | null {
  const hours = data.rhythm.commitHours;
  if (hours.status !== "sample" || hours.sampleSize < 10) return null;
  return formatHour(hours.value.indexOf(Math.max(...hours.value)));
}

export function buildVersus(a: WrappedData, b: WrappedData): Versus {
  const n = (value: number | null) => value ?? 0;
  const competitive: VersusRow[] = [
    counted("Contributions", n(valueOf(a.contributions.total)), n(valueOf(b.contributions.total))),
    counted("Active days", n(valueOf(a.rhythm.activeDays)), n(valueOf(b.rhythm.activeDays))),
    counted(
      "Longest streak",
      valueOf(a.streaks.longest)?.days ?? 0,
      valueOf(b.streaks.longest)?.days ?? 0,
    ),
    counted("Pull requests", n(valueOf(a.contributions.pullRequests)), n(valueOf(b.contributions.pullRequests))),
    counted("Code reviews", n(valueOf(a.contributions.reviews)), n(valueOf(b.contributions.reviews))),
    counted("Issues opened", n(valueOf(a.contributions.issues)), n(valueOf(b.contributions.issues))),
    counted(
      "New public repos",
      valueOf(a.repositories.createdThisYear)?.length ?? 0,
      valueOf(b.repositories.createdThisYear)?.length ?? 0,
    ),
    counted(
      "Other people's repos",
      n(valueOf(a.repositories.externalReposContributedTo)),
      n(valueOf(b.repositories.externalReposContributedTo)),
    ),
  ];

  const style = [
    shown("Personality", a.personality.title, b.personality.title),
    shown("Top language", valueOf(a.languages)?.[0]?.name ?? null, valueOf(b.languages)?.[0]?.name ?? null),
    shown("Peak hour", peakHour(a), peakHour(b)),
    shown(
      "Weekend share",
      valueOf(a.rhythm.weekendShare) === null ? null : formatPercent(valueOf(a.rhythm.weekendShare)!),
      valueOf(b.rhythm.weekendShare) === null ? null : formatPercent(valueOf(b.rhythm.weekendShare)!),
    ),
  ].filter((row): row is VersusRow => row !== null);

  return {
    rows: [...competitive, ...style],
    categories: competitive.length,
    score: {
      a: competitive.filter((row) => row.winner === "a").length,
      b: competitive.filter((row) => row.winner === "b").length,
    },
    match: matchProfiles(toTwinProfile(a), toTwinProfile(b)),
  };
}
