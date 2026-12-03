/**
 * Rule-based achievements. Each one checks real, available data and says
 * why it was earned in its description. Order here is display order.
 */
import { valueOf } from "./metric";
import type { Achievement, WrappedData } from "./types";

type Input = Omit<WrappedData, "personality" | "achievements">;
type Check = (input: Input) => Achievement | null;

const fmt = (n: number) => n.toLocaleString("en-US");

const CHECKS: Check[] = [
  ({ streaks }) => {
    const longest = valueOf(streaks.longest);
    if (!longest || longest.days < 30) return null;
    return {
      id: "unbroken",
      title: "Unbroken",
      description: `A ${longest.days}-day streak without a single empty square.`,
    };
  },
  ({ rhythm }) => {
    const peak = valueOf(rhythm.busiestDay);
    if (!peak || peak.count < 50) return null;
    return {
      id: "big-day",
      title: "What happened here?",
      description: `${fmt(peak.count)} contributions in one day.`,
    };
  },
  ({ languages }) => {
    const list = valueOf(languages) ?? [];
    const meaningful = list.filter((l) => l.share >= 0.05);
    if (meaningful.length < 4) return null;
    return {
      id: "polyglot",
      title: "Polyglot",
      description: `${meaningful.length} languages with a real share of your work.`,
    };
  },
  ({ pullRequests }) => {
    const merged = valueOf(pullRequests.merged) ?? 0;
    if (merged < 1) return null;
    return {
      id: "merged",
      title: merged >= 100 ? "Merge train" : "It got merged",
      description: `${fmt(merged)} public pull request${merged === 1 ? "" : "s"} merged.`,
    };
  },
  ({ repositories }) => {
    const stars = valueOf(repositories.starsOnNewRepos) ?? 0;
    if (stars < 10) return null;
    return {
      id: "new-stars",
      title: "Fresh stars",
      description: `${fmt(stars)} stars on repos you started this year.`,
    };
  },
  ({ contributions }) => {
    const days = contributions.calendar.filter(
      (d) => d.count > 0 && (d.date.endsWith("-12-25") || d.date.endsWith("-01-01")),
    );
    if (days.length === 0) return null;
    return {
      id: "holiday-shift",
      title: "Holiday shift",
      description: `Contributed on ${days.map((d) => (d.date.endsWith("-01-01") ? "New Year's Day" : "Christmas")).join(" and ")}.`,
    };
  },
  ({ rhythm }) => {
    if (rhythm.commitHours.status !== "sample" || rhythm.commitHours.sampleSize < 20) return null;
    const hours = rhythm.commitHours.value;
    const early = hours.slice(5, 8).reduce((a, b) => a + b, 0);
    if (early / rhythm.commitHours.sampleSize < 0.15) return null;
    return {
      id: "early-bird",
      title: "Early bird",
      description: "A real share of your sampled commits land between 5 and 8am.",
    };
  },
  ({ streaks }) => {
    const current = valueOf(streaks.current);
    if (!current || current.days < 7) return null;
    return {
      id: "still-going",
      title: "Still going",
      description: `A ${current.days}-day streak that is still alive.`,
    };
  },
  ({ rhythm, period }) => {
    const months = valueOf(rhythm.monthTotals);
    if (!months) return null;
    const elapsed = new Date(period.to).getUTCMonth() + 1;
    if (elapsed < 3 || months.slice(0, elapsed).some((n) => n === 0)) return null;
    return {
      id: "every-month",
      title: "Never a blank month",
      description: `Contributions in every one of the ${elapsed} months so far.`,
    };
  },
  ({ rhythm }) => {
    const share = valueOf(rhythm.weekendShare);
    if (share === null || share < 0.35) return null;
    return {
      id: "weekend-shift",
      title: "Weekend shift",
      description: `${Math.round(share * 100)}% of your contributions landed on Saturdays and Sundays.`,
    };
  },
  ({ rhythm }) => {
    if (rhythm.commitHours.status !== "sample" || rhythm.commitHours.sampleSize < 20) return null;
    const hours = rhythm.commitHours.value;
    const late = hours.slice(0, 4).reduce((a, b) => a + b, 0) + hours[23];
    if (late / rhythm.commitHours.sampleSize < 0.15) return null;
    return {
      id: "night-owl",
      title: "Night owl",
      description: "A real share of your sampled commits land between 11pm and 4am.",
    };
  },
  ({ repositories }) => {
    const external = valueOf(repositories.externalReposContributedTo) ?? 0;
    if (external < 3) return null;
    return {
      id: "good-neighbour",
      title: "Good neighbour",
      description: `Commits to ${external} public repos you do not own.`,
    };
  },
  ({ contributions }) => {
    const reviews = valueOf(contributions.reviews) ?? 0;
    if (reviews < 10) return null;
    return {
      id: "second-pair-of-eyes",
      title: "Second pair of eyes",
      description: `${fmt(reviews)} pull request reviews.`,
    };
  },
  ({ rhythm, period }) => {
    const days = valueOf(rhythm.activeDays) ?? 0;
    if (days / period.daysElapsed < 0.6) return null;
    return {
      id: "regular",
      title: "Regular",
      description: `Active on ${days} of ${period.daysElapsed} days.`,
    };
  },
  ({ repositories }) => {
    const created = valueOf(repositories.createdThisYear) ?? [];
    if (created.length < 10) return null;
    return {
      id: "fresh-start",
      title: "Fresh starts",
      description: `${created.length} new public repositories this year.`,
    };
  },
];

export function collectAchievements(input: Input): Achievement[] {
  return CHECKS.map((check) => check(input)).filter((a): a is Achievement => a !== null);
}
