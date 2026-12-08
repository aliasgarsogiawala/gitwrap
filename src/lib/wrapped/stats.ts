/**
 * Pure statistics over normalised data. No I/O, no GitHub types: every
 * function here can be unit-tested with a hand-written calendar.
 */
import type {
  ContributionDay,
  DayCount,
  LanguageShare,
  MonthCount,
  RepoContribution,
  StreakRange,
} from "./types";

const DAY_MS = 86_400_000;

const nextDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);

/** Runs of consecutive days with at least one contribution. */
export function streakRuns(calendar: ContributionDay[]): StreakRange[] {
  const runs: StreakRange[] = [];
  let current: StreakRange | null = null;

  for (const day of calendar) {
    if (day.count === 0) {
      current = null;
      continue;
    }
    if (current && nextDay(current.end) === day.date) {
      current.days += 1;
      current.end = day.date;
    } else {
      current = { days: 1, start: day.date, end: day.date };
      runs.push(current);
    }
  }
  return runs;
}

export function longestStreak(calendar: ContributionDay[]): StreakRange | null {
  return streakRuns(calendar).reduce<StreakRange | null>(
    (best, run) => (!best || run.days > best.days ? run : best),
    null,
  );
}

/**
 * The streak still alive at the end of the calendar. Today counts as alive
 * even with no contribution yet, so a streak ending yesterday still shows.
 */
export function currentStreak(calendar: ContributionDay[]): StreakRange | null {
  const last = calendar.at(-1);
  if (!last) return null;
  const run = streakRuns(calendar).at(-1);
  if (!run) return null;
  const alive = run.end === last.date || (last.count === 0 && nextDay(run.end) === last.date);
  return alive ? run : null;
}

/** The first day of the calendar with any contribution. */
export function firstContribution(calendar: ContributionDay[]): DayCount | null {
  const first = calendar.find((day) => day.count > 0);
  return first ? { date: first.date, count: first.count } : null;
}

/** The most recent day of the calendar with any contribution. */
export function lastContribution(calendar: ContributionDay[]): DayCount | null {
  const last = calendar.findLast((day) => day.count > 0);
  return last ? { date: last.date, count: last.count } : null;
}

/**
 * Daily average so far, carried to the end of the year. Only meaningful
 * once a month or so has passed and while the year is still running.
 */
export function projectYearTotal(total: number, daysElapsed: number, daysInYear: number): number | null {
  if (daysElapsed < 30 || daysElapsed >= daysInYear || total <= 0) return null;
  return Math.round((total / daysElapsed) * daysInYear);
}

/**
 * Longest run of empty days strictly between the first and last active day.
 * Days before the first contribution or after the latest one are not a
 * "break" the person came back from, so they do not count.
 */
export function longestBreak(calendar: ContributionDay[]): StreakRange | null {
  const firstActive = calendar.findIndex((day) => day.count > 0);
  const lastActive = calendar.findLastIndex((day) => day.count > 0);
  if (firstActive === -1 || lastActive <= firstActive) return null;

  let best: StreakRange | null = null;
  let current: StreakRange | null = null;
  for (const day of calendar.slice(firstActive, lastActive + 1)) {
    if (day.count > 0) {
      current = null;
      continue;
    }
    const run: StreakRange = current
      ? { start: current.start, days: current.days + 1, end: day.date }
      : { days: 1, start: day.date, end: day.date };
    current = run;
    if (!best || run.days > best.days) best = run;
  }
  return best;
}

/** Calendar weeks start on Sunday, as in GitHub's graph. */
export function busiestWeek(calendar: ContributionDay[]): DayCount | null {
  let best: DayCount | null = null;
  let week: DayCount | null = null;
  for (const day of calendar) {
    if (!week || day.weekday === 0) week = { date: day.date, count: 0 };
    week.count += day.count;
    if (!best || week.count > best.count) best = { ...week };
  }
  return best && best.count > 0 ? best : null;
}

export function busiestDay(calendar: ContributionDay[]): DayCount | null {
  const best = calendar.reduce<ContributionDay | null>(
    (top, day) => (!top || day.count > top.count ? day : top),
    null,
  );
  return best && best.count > 0 ? { date: best.date, count: best.count } : null;
}

export function monthTotals(calendar: ContributionDay[]): number[] {
  const totals = Array<number>(12).fill(0);
  for (const day of calendar) totals[Number(day.date.slice(5, 7)) - 1] += day.count;
  return totals;
}

export function busiestMonth(totals: number[]): MonthCount | null {
  const max = Math.max(...totals);
  return max > 0 ? { month: totals.indexOf(max), count: max } : null;
}

export function weekdayTotals(calendar: ContributionDay[]): number[] {
  const totals = Array<number>(7).fill(0);
  for (const day of calendar) totals[day.weekday] += day.count;
  return totals;
}

export function weekendShare(weekdays: number[]): number | null {
  const total = weekdays.reduce((sum, n) => sum + n, 0);
  return total > 0 ? (weekdays[0] + weekdays[6]) / total : null;
}

export function activeDays(calendar: ContributionDay[]): number {
  return calendar.filter((day) => day.count > 0).length;
}

/** Hour-of-day histogram of UTC timestamps, shifted into the author's offset. */
export function commitHourHistogram(timestamps: string[], utcOffsetMinutes: number): number[] {
  const hours = Array<number>(24).fill(0);
  for (const stamp of timestamps) {
    const time = Date.parse(stamp);
    if (Number.isNaN(time)) continue;
    hours[new Date(time + utcOffsetMinutes * 60_000).getUTCHours()] += 1;
  }
  return hours;
}

/** 330 → "UTC+05:30". */
export function formatUtcOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `UTC${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

interface LanguageInput {
  commits: number;
  totalSize: number;
  languages: { name: string; color: string | null; size: number }[];
}

/**
 * Languages weighted by how much the user committed to each repo, split by
 * each repo's language bytes. An estimate of what they worked in, not a
 * count of lines they wrote.
 */
export function languageShares(repos: LanguageInput[], limit = 6): LanguageShare[] {
  const weights = new Map<string, { color: string | null; weight: number }>();

  for (const repo of repos) {
    if (repo.totalSize === 0) continue;
    for (const language of repo.languages) {
      const weight = repo.commits * (language.size / repo.totalSize);
      const entry = weights.get(language.name) ?? { color: language.color, weight: 0 };
      entry.weight += weight;
      weights.set(language.name, entry);
    }
  }

  const total = [...weights.values()].reduce((sum, entry) => sum + entry.weight, 0);
  if (total === 0) return [];

  return [...weights.entries()]
    .map(([name, { color, weight }]) => ({ name, color, share: weight / total }))
    .sort((a, b) => b.share - a.share)
    .slice(0, limit);
}

export function externalRepoCount(repos: RepoContribution[]): number {
  return repos.filter((repo) => !repo.isOwn).length;
}
