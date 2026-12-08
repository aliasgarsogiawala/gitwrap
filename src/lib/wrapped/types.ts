/**
 * The Wrapped data contract.
 *
 * Everything a slide, share card or OG image renders comes from `WrappedData`.
 * It is plain JSON (no Dates, no class instances) so it can cross the
 * `use cache` boundary and the server/client boundary unchanged.
 *
 * Every statistic is a `Metric`, which says how much we can stand behind it:
 *
 * - `exact`        counted directly from GitHub data for the period.
 * - `estimate`     derived from repository-level data (e.g. languages by bytes),
 *                  so it describes the repos, not the person's exact output.
 * - `sample`       computed from a bounded sample (e.g. commit times from the
 *                  default branches of the top repositories).
 * - `unavailable`  GitHub does not expose it, or we have not fetched it yet.
 *                  Slides must hide or explain these, never invent a value.
 */

export type Metric<T> =
  | { status: "exact"; value: T }
  | { status: "estimate"; value: T; basis: string }
  | { status: "sample"; value: T; basis: string; sampleSize: number }
  | { status: "unavailable"; reason: string };

export type MetricStatus = Metric<unknown>["status"];

/** 0 = no contributions, 4 = the busiest quartile (GitHub's own levels). */
export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  count: number;
  level: ContributionLevel;
  /** 0 = Sunday … 6 = Saturday, as GitHub reports it. */
  weekday: number;
}

export interface WrappedPeriod {
  year: number;
  /** ISO timestamps. `to` is now, or Dec 31 once the year is over. */
  from: string;
  to: string;
  isPartial: boolean;
  daysElapsed: number;
}

export interface WrappedProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  url: string;
  bio: string | null;
  createdAt: string;
  followers: number;
}

export interface StreakRange {
  days: number;
  start: string;
  end: string;
}

export interface DayCount {
  /** ISO date; for a week, the Sunday it starts on. */
  date: string;
  count: number;
}

/** The previous calendar year, for comparison. */
export interface YearComparison {
  year: number;
  /** All of the previous year. */
  total: number;
  /** Jan 1 to the same day of the year as this period's end. */
  samePeriodTotal: number;
  samePeriodActiveDays: number;
  activeDays: number;
  longestStreak: number;
}

export interface MonthCount {
  /** 0 = January. */
  month: number;
  count: number;
}

export interface LanguageShare {
  name: string;
  color: string | null;
  /** 0–1, shares sum to 1 across the list. */
  share: number;
}

export interface RepoSummary {
  nameWithOwner: string;
  url: string;
  description: string | null;
  createdAt: string;
  stars: number;
  forks: number;
  language: string | null;
  languageColor: string | null;
}

export interface RepoContribution {
  nameWithOwner: string;
  url: string;
  commits: number;
  isOwn: boolean;
  /** Current star count of the repo (all-time, not just this year). */
  stars: number;
  language: string | null;
  languageColor: string | null;
}

export interface Personality {
  id: PersonalityId;
  title: string;
  tagline: string;
  /** Human-readable facts that triggered this personality. */
  evidence: string[];
  /** Runner-up personalities that also matched, strongest first. */
  alsoFits: { id: PersonalityId; title: string }[];
}

export type PersonalityId =
  | "commit-machine"
  | "midnight-developer"
  | "repository-hoarder"
  | "architect"
  | "open-source-warrior"
  | "bug-whisperer"
  | "weekend-hacker"
  | "steady-builder"
  | "sprinter"
  | "quiet-year";

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export interface WrappedData {
  schemaVersion: 2;
  generatedAt: string;
  period: WrappedPeriod;
  profile: WrappedProfile;

  contributions: {
    /**
     * GitHub's calendar total. Includes private contributions only when the
     * user has opted in to showing them on their profile.
     */
    total: Metric<number>;
    /** Private contributions GitHub counts but does not describe. */
    privateCount: Metric<number>;
    commits: Metric<number>;
    pullRequests: Metric<number>;
    issues: Metric<number>;
    reviews: Metric<number>;
    calendar: ContributionDay[];
    /** The previous year, unavailable when the account did not exist yet. */
    previousYear: Metric<YearComparison>;
    /** This year's daily average carried to Dec 31, while the year is running. */
    projectedTotal: Metric<number>;
  };

  streaks: {
    longest: Metric<StreakRange>;
    current: Metric<StreakRange>;
  };

  rhythm: {
    activeDays: Metric<number>;
    busiestDay: Metric<DayCount>;
    busiestMonth: Metric<MonthCount>;
    /** Calendar week (Sunday start) with the most contributions. */
    busiestWeek: Metric<DayCount>;
    /** First day of the year with a contribution. */
    firstContribution: Metric<DayCount>;
    /** Most recent day with a contribution. */
    lastContribution: Metric<DayCount>;
    /** Longest run of empty days between the first and last active day. */
    longestBreak: Metric<StreakRange>;
    /** Totals per weekday, index 0 = Sunday. */
    weekdayTotals: Metric<number[]>;
    /** Totals per month, index 0 = January. */
    monthTotals: Metric<number[]>;
    /** Share of contributions made on Saturday or Sunday, 0–1. */
    weekendShare: Metric<number>;
    /** Commits per hour of the author's local day, index 0 = midnight. */
    commitHours: Metric<number[]>;
  };

  pullRequests: {
    merged: Metric<number>;
  };

  languages: Metric<LanguageShare[]>;

  repositories: {
    createdThisYear: Metric<RepoSummary[]>;
    /** Stars on repos created this year: all of them were earned this year. */
    starsOnNewRepos: Metric<number>;
    /** Stars earned this year on older repos needs stargazer timelines. */
    starsOnOlderRepos: Metric<number>;
    topContributed: Metric<RepoContribution[]>;
    /** Distinct public repos owned by someone else that got commits. */
    externalReposContributedTo: Metric<number>;
  };

  personality: Personality;
  achievements: Achievement[];
}

export type WrappedErrorCode =
  "invalid_username" | "not_found" | "rate_limited" | "missing_token" | "unauthorized" | "upstream";

export interface WrappedError {
  code: WrappedErrorCode;
  message: string;
  /** ISO time when a rate limit resets, when GitHub tells us. */
  retryAt?: string;
}

export type WrappedResult = { ok: true; data: WrappedData } | { ok: false; error: WrappedError };
