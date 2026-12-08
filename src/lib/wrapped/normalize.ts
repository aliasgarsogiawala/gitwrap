/**
 * Raw GitHub activity → WrappedData. This is the only module that knows both
 * GitHub's shapes and the Wrapped contract.
 */
import type { RawContributionLevel, RawYearActivity } from "@/lib/github/queries";
import { collectAchievements } from "./achievements";
import { estimate, exact, sample, unavailable } from "./metric";
import { choosePersonality } from "./personality";
import * as stats from "./stats";
import type {
  ContributionDay,
  ContributionLevel,
  RepoContribution,
  RepoSummary,
  WrappedData,
  WrappedPeriod,
  YearComparison,
} from "./types";

const LEVELS: Record<RawContributionLevel, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const NO_ACTIVITY = "No public contributions in this period yet.";

export function buildWrapped(raw: RawYearActivity, period: WrappedPeriod, generatedAt: string): WrappedData {
  const { user } = raw;
  const collection = user.contributionsCollection;
  const fromDay = period.from.slice(0, 10);
  const toDay = period.to.slice(0, 10);

  const calendar: ContributionDay[] = collection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .filter((day) => day.date >= fromDay && day.date <= toDay)
    .map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVELS[day.contributionLevel],
      weekday: day.weekday,
    }));

  // Private repos can appear when the token owner looks themselves up.
  // Wrapped only describes public work, so drop them here.
  const publicCommitRepos = collection.commitContributionsByRepository.filter(
    (entry) => !entry.repository.isPrivate,
  );

  const topContributed: RepoContribution[] = publicCommitRepos
    .map((entry) => ({
      nameWithOwner: entry.repository.nameWithOwner,
      url: entry.repository.url,
      commits: entry.contributions.totalCount,
      isOwn: entry.repository.owner.login.toLowerCase() === user.login.toLowerCase(),
      stars: entry.repository.stargazerCount,
      language: entry.repository.primaryLanguage?.name ?? null,
      languageColor: entry.repository.primaryLanguage?.color ?? null,
    }))
    .sort((a, b) => b.commits - a.commits);

  const createdThisYear: RepoSummary[] = raw.ownedRepos.map((repo) => ({
    nameWithOwner: repo.nameWithOwner,
    url: repo.url,
    description: repo.description,
    createdAt: repo.createdAt,
    stars: repo.stargazerCount,
    forks: repo.forkCount,
    language: repo.primaryLanguage?.name ?? null,
    languageColor: repo.primaryLanguage?.color ?? null,
  }));

  const languages = stats.languageShares(
    publicCommitRepos.map((entry) => ({
      commits: entry.contributions.totalCount,
      totalSize: entry.repository.languages.totalSize,
      languages: entry.repository.languages.edges.map((edge) => ({
        name: edge.node.name,
        color: edge.node.color,
        size: edge.size,
      })),
    })),
  );

  const months = stats.monthTotals(calendar);
  const weekdays = stats.weekdayTotals(calendar);
  const longest = stats.longestStreak(calendar);
  const current = stats.currentStreak(calendar);
  const peakDay = stats.busiestDay(calendar);
  const peakMonth = stats.busiestMonth(months);
  const peakWeek = stats.busiestWeek(calendar);
  const first = stats.firstContribution(calendar);
  const latest = stats.lastContribution(calendar);
  const total = collection.contributionCalendar.totalContributions;
  const projected = stats.projectYearTotal(total, period.daysElapsed, daysInYear(period.year));
  const gap = stats.longestBreak(calendar);
  const weekend = stats.weekendShare(weekdays);
  const hasActivity = calendar.some((day) => day.count > 0);

  const commitHours = buildCommitHours(raw.commitTimes);

  const input: Omit<WrappedData, "personality" | "achievements"> = {
    schemaVersion: 2,
    generatedAt,
    period,
    profile: {
      login: user.login,
      name: user.name,
      avatarUrl: user.avatarUrl,
      url: user.url,
      bio: user.bio,
      createdAt: user.createdAt,
      followers: user.followers.totalCount,
    },
    contributions: {
      total: exact(total),
      privateCount: exact(collection.restrictedContributionsCount),
      commits: exact(collection.totalCommitContributions),
      pullRequests: exact(collection.totalPullRequestContributions),
      issues: exact(collection.totalIssueContributions),
      reviews: exact(collection.totalPullRequestReviewContributions),
      calendar,
      previousYear: buildPreviousYear(raw, period),
      projectedTotal:
        period.isPartial && projected !== null
          ? estimate(projected, `Your daily average so far (${period.daysElapsed} days), carried to Dec 31`)
          : unavailable("Only projected while the year is still running."),
    },
    streaks: {
      longest: longest ? exact(longest) : unavailable(NO_ACTIVITY),
      current: current ? exact(current) : unavailable("No streak running right now."),
    },
    rhythm: {
      activeDays: exact(stats.activeDays(calendar)),
      busiestDay: peakDay ? exact(peakDay) : unavailable(NO_ACTIVITY),
      busiestMonth: peakMonth ? exact(peakMonth) : unavailable(NO_ACTIVITY),
      busiestWeek: peakWeek ? exact(peakWeek) : unavailable(NO_ACTIVITY),
      firstContribution: first ? exact(first) : unavailable(NO_ACTIVITY),
      lastContribution: latest ? exact(latest) : unavailable(NO_ACTIVITY),
      longestBreak: gap ? exact(gap) : unavailable("No gaps between your first and latest contribution."),
      weekdayTotals: hasActivity ? exact(weekdays) : unavailable(NO_ACTIVITY),
      monthTotals: hasActivity ? exact(months) : unavailable(NO_ACTIVITY),
      weekendShare: weekend === null ? unavailable(NO_ACTIVITY) : exact(weekend),
      commitHours,
    },
    pullRequests: {
      merged: exact(raw.mergedPullRequests),
    },
    languages:
      languages.length > 0
        ? estimate(
            languages,
            "Language bytes of the public repos you committed to, weighted by your commits to each",
          )
        : unavailable("No public commits to repositories with language data."),
    repositories: {
      createdThisYear: exact(createdThisYear),
      starsOnNewRepos: exact(createdThisYear.reduce((sum, repo) => sum + repo.stars, 0)),
      starsOnOlderRepos: unavailable(
        "Stars earned this year on older repos need stargazer timelines, which are not fetched yet.",
      ),
      topContributed: exact(topContributed.slice(0, 10)),
      externalReposContributedTo: exact(stats.externalRepoCount(topContributed)),
    },
  };

  return {
    ...input,
    personality: choosePersonality(input),
    achievements: collectAchievements(input),
  };
}

function buildCommitHours(times: RawYearActivity["commitTimes"]): WrappedData["rhythm"]["commitHours"] {
  if (times === null) return unavailable("Commit times could not be sampled.");
  if (times.timestamps.length === 0) {
    return unavailable("No commits found on the default branches we sampled.");
  }
  if (times.utcOffsetMinutes === null) {
    return unavailable("GitHub reports commit times in UTC and your timezone could not be read.");
  }
  return sample(
    stats.commitHourHistogram(times.timestamps, times.utcOffsetMinutes),
    `Commits on the default branches of your ${times.repos} busiest public repos (up to 100 each), ` +
      `in ${stats.formatUtcOffset(times.utcOffsetMinutes)}, the timezone on your latest sampled commit`,
    times.timestamps.length,
  );
}

const daysInYear = (year: number) => (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000;

/**
 * Last year's calendar, compared like for like: the headline uses Jan 1 to
 * the same day of the year, so a running year is never measured against a
 * finished one. Accounts created after last year get no comparison.
 */
function buildPreviousYear(raw: RawYearActivity, period: WrappedPeriod): WrappedData["contributions"]["previousYear"] {
  const year = period.year - 1;
  if (raw.user.createdAt > new Date(Date.UTC(year, 11, 31, 23, 59, 59)).toISOString()) {
    return unavailable(`The account was created after ${year}.`);
  }
  const cutoff = `${year}-${period.to.slice(5, 10)}`;
  const days: ContributionDay[] = raw.user.lastYear.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .filter((day) => day.date.startsWith(`${year}-`))
    .map((day) => ({ date: day.date, count: day.contributionCount, level: 0, weekday: 0 }));
  const samePeriod = days.filter((day) => day.date <= cutoff);

  const comparison: YearComparison = {
    year,
    total: raw.user.lastYear.contributionCalendar.totalContributions,
    samePeriodTotal: samePeriod.reduce((sum, day) => sum + day.count, 0),
    samePeriodActiveDays: stats.activeDays(samePeriod),
    activeDays: stats.activeDays(days),
    longestStreak: stats.longestStreak(days)?.days ?? 0,
  };
  return exact(comparison);
}
