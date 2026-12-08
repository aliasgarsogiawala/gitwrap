/**
 * Pure twin matching. A profile is reduced to a handful of 0–1 features
 * (how much, how often, when, what kind of work), compared with a weighted
 * distance. The score is a fun similarity, not a measurement, and the UI
 * says so. Client-safe: no I/O.
 */
import { formatHour, formatNumber, formatPercent } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { WrappedData } from "@/lib/wrapped/types";

export interface TwinProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  total: number;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  activeDays: number;
  daysElapsed: number;
  longestStreak: number;
  weekendShare: number | null;
  peakHour: number | null;
  topLanguage: string | null;
  externalRepos: number;
  reposCreated: number;
}

export function toTwinProfile(data: WrappedData): TwinProfile {
  const hours = data.rhythm.commitHours;
  return {
    login: data.profile.login,
    name: data.profile.name,
    avatarUrl: data.profile.avatarUrl,
    total: valueOf(data.contributions.total) ?? 0,
    commits: valueOf(data.contributions.commits) ?? 0,
    pullRequests: valueOf(data.contributions.pullRequests) ?? 0,
    issues: valueOf(data.contributions.issues) ?? 0,
    reviews: valueOf(data.contributions.reviews) ?? 0,
    activeDays: valueOf(data.rhythm.activeDays) ?? 0,
    daysElapsed: data.period.daysElapsed,
    longestStreak: valueOf(data.streaks.longest)?.days ?? 0,
    weekendShare: valueOf(data.rhythm.weekendShare),
    peakHour:
      hours.status === "sample" && hours.sampleSize >= 20
        ? hours.value.indexOf(Math.max(...hours.value))
        : null,
    topLanguage: valueOf(data.languages)?.[0]?.name ?? null,
    externalRepos: valueOf(data.repositories.externalReposContributedTo) ?? 0,
    reposCreated: valueOf(data.repositories.createdThisYear)?.length ?? 0,
  };
}

interface Feature {
  key: string;
  weight: number;
  value: (p: TwinProfile) => number | null;
  /** Distance for this feature, 0–1. Defaults to |a - b|. */
  diff?: (a: number, b: number) => number;
  /** What to say when two profiles are close on it. */
  trait: (a: TwinProfile, b: TwinProfile) => string;
  /** Whether the trait says anything for this pair (e.g. not "both 0"). */
  meaningful?: (a: TwinProfile, b: TwinProfile) => boolean;
}

const typedTotal = (p: TwinProfile) => Math.max(1, p.commits + p.pullRequests + p.issues + p.reviews);

const FEATURES: Feature[] = [
  {
    key: "volume",
    weight: 2,
    value: (p) => Math.min(1, Math.log10(1 + p.total) / 4),
    trait: (a, b) => `Close in volume: ${formatNumber(a.total)} and ${formatNumber(b.total)} contributions`,
  },
  {
    key: "consistency",
    weight: 1.5,
    value: (p) => p.activeDays / Math.max(1, p.daysElapsed),
    trait: (a, b) =>
      `Active on a similar share of days, ${formatPercent(a.activeDays / a.daysElapsed)} and ${formatPercent(b.activeDays / b.daysElapsed)}`,
  },
  {
    key: "streak",
    weight: 1,
    value: (p) => Math.min(1, Math.log(1 + p.longestStreak) / Math.log(366)),
    trait: (a, b) => `Similar best streaks, ${a.longestStreak} and ${b.longestStreak} days`,
  },
  {
    key: "hour",
    weight: 1.5,
    value: (p) => p.peakHour,
    diff: (a, b) => Math.min(Math.abs(a - b), 24 - Math.abs(a - b)) / 12,
    trait: (a) => `You both peak around ${formatHour(a.peakHour ?? 0)}`,
  },
  {
    key: "weekend",
    weight: 1,
    value: (p) => p.weekendShare,
    trait: (a, b) =>
      `Same weekend habits, ${formatPercent(a.weekendShare ?? 0)} and ${formatPercent(b.weekendShare ?? 0)} on Saturdays and Sundays`,
  },
  {
    key: "pull-requests",
    weight: 1,
    value: (p) => p.pullRequests / typedTotal(p),
    trait: () => "You ship through pull requests in the same proportion",
    meaningful: (a, b) => a.pullRequests > 0 && b.pullRequests > 0,
  },
  {
    key: "reviews",
    weight: 1,
    value: (p) => p.reviews / typedTotal(p),
    trait: () => "You review other people's code about as much",
    meaningful: (a, b) => a.reviews > 0 && b.reviews > 0,
  },
  {
    key: "open-source",
    weight: 1,
    value: (p) => Math.min(1, p.externalRepos / 10),
    trait: (a, b) => `Both commit to repos you do not own, ${a.externalRepos} and ${b.externalRepos} of them`,
    meaningful: (a, b) => a.externalRepos > 0 && b.externalRepos > 0,
  },
  {
    key: "builder",
    weight: 1,
    value: (p) => Math.min(1, Math.log(1 + p.reposCreated) / Math.log(51)),
    trait: (a, b) => `Both start new things, ${a.reposCreated} and ${b.reposCreated} new repos`,
    meaningful: (a, b) => a.reposCreated > 0 && b.reposCreated > 0,
  },
];

export interface TwinMatch {
  profile: TwinProfile;
  /** 1–99. */
  similarity: number;
  traits: string[];
}

/** Distance in 0–1 plus the per-feature gaps, over features both profiles have. */
function compare(a: TwinProfile, b: TwinProfile) {
  let sum = 0;
  let weights = 0;
  const gaps: { feature: Feature; gap: number }[] = [];
  for (const feature of FEATURES) {
    const x = feature.value(a);
    const y = feature.value(b);
    if (x === null || y === null) continue;
    const gap = feature.diff ? feature.diff(x, y) : Math.abs(x - y);
    sum += feature.weight * gap * gap;
    weights += feature.weight;
    gaps.push({ feature, gap });
  }
  let distance = weights > 0 ? Math.sqrt(sum / weights) : 1;
  const sameLanguage = !!a.topLanguage && a.topLanguage === b.topLanguage;
  if (sameLanguage) distance *= 0.85;
  return { distance, gaps, sameLanguage };
}

export function findTwin(you: TwinProfile, pool: TwinProfile[]): TwinMatch | null {
  const candidates = pool.filter((p) => p.login.toLowerCase() !== you.login.toLowerCase());
  if (candidates.length === 0) return null;

  const best = candidates
    .map((profile) => ({ profile, ...compare(you, profile) }))
    .sort((x, y) => x.distance - y.distance)[0];
  return toMatch(you, best);
}

/** How alike two specific people are, with the traits they share. Used by head-to-head. */
export function matchProfiles(you: TwinProfile, other: TwinProfile): TwinMatch {
  return toMatch(you, { profile: other, ...compare(you, other) });
}

function toMatch(you: TwinProfile, best: { profile: TwinProfile } & ReturnType<typeof compare>): TwinMatch {
  const traits = [
    ...(best.sameLanguage ? [`You both mostly write ${you.topLanguage}`] : []),
    ...best.gaps
      .filter(({ gap, feature }) => gap < 0.12 && (feature.meaningful?.(you, best.profile) ?? true))
      .sort((x, y) => x.gap - y.gap)
      .map(({ feature }) => feature.trait(you, best.profile)),
  ].slice(0, 3);

  return {
    profile: best.profile,
    similarity: Math.max(1, Math.min(99, Math.round(100 * (1 - best.distance)))),
    traits,
  };
}
