/**
 * Rule-based developer personality. Each rule reads only metrics that are
 * available and returns a score (0 = does not apply) plus the evidence a
 * slide can quote. The highest score wins; the next two become `alsoFits`.
 *
 * To add a personality: add its id to `PersonalityId` in types.ts, then a
 * rule here. Thresholds are deliberately simple so they are easy to tune.
 * Sort is stable, so equal scores keep rule order.
 */
import { valueOf } from "./metric";
import type { Personality, PersonalityId, WrappedData } from "./types";

type Input = Omit<WrappedData, "personality" | "achievements">;

interface Rule {
  id: PersonalityId;
  title: string;
  tagline: string;
  evaluate: (input: Input) => { score: number; evidence: string[] } | null;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (n: number) => `${Math.round(n * 100)}%`;

const RULES: Rule[] = [
  {
    id: "commit-machine",
    title: "The Commit Machine",
    tagline: "Small commits, often, forever.",
    evaluate: ({ contributions, rhythm }) => {
      const commits = valueOf(contributions.commits);
      const days = valueOf(rhythm.activeDays);
      if (!commits || !days) return null;
      const perDay = commits / days;
      if (commits < 750 && perDay < 8) return null;
      return {
        score: Math.max(commits / 750, perDay / 8),
        evidence: [`${fmt(commits)} commits`, `${perDay.toFixed(1)} commits per active day`],
      };
    },
  },
  {
    id: "midnight-developer",
    title: "The Midnight Developer",
    tagline: "Your best ideas show up after the house goes quiet.",
    evaluate: ({ rhythm }) => {
      if (rhythm.commitHours.status !== "sample" || rhythm.commitHours.sampleSize < 30) return null;
      const hours = rhythm.commitHours.value;
      const total = hours.reduce((a, b) => a + b, 0);
      const late = hours.slice(0, 5).reduce((a, b) => a + b, 0) + hours[23];
      const share = late / total;
      if (share < 0.25) return null;
      return {
        score: share / 0.25,
        evidence: [`${pct(share)} of sampled commits between 11pm and 5am`],
      };
    },
  },
  {
    id: "repository-hoarder",
    title: "The Repository Hoarder",
    tagline: "Every idea deserves a repo. Most of them got one.",
    evaluate: ({ repositories }) => {
      const created = valueOf(repositories.createdThisYear)?.length ?? 0;
      if (created < 15) return null;
      return { score: created / 15, evidence: [`${created} new public repositories`] };
    },
  },
  {
    id: "architect",
    title: "The Architect",
    tagline: "You ship through pull requests and shape everyone else's.",
    evaluate: ({ contributions }) => {
      const prs = valueOf(contributions.pullRequests) ?? 0;
      const reviews = valueOf(contributions.reviews) ?? 0;
      if (prs < 25 || reviews < 25) return null;
      return {
        score: Math.min(prs, reviews) / 25,
        evidence: [`${fmt(prs)} pull requests`, `${fmt(reviews)} reviews`],
      };
    },
  },
  {
    id: "open-source-warrior",
    title: "The Open Source Warrior",
    tagline: "Other people's repos are your playground.",
    evaluate: ({ repositories, pullRequests }) => {
      const external = valueOf(repositories.externalReposContributedTo) ?? 0;
      const merged = valueOf(pullRequests.merged) ?? 0;
      if (external < 5 && merged < 20) return null;
      return {
        score: Math.max(external / 5, merged / 20),
        evidence: [
          `Commits to ${external} repos you do not own`,
          `${fmt(merged)} public pull requests merged`,
        ],
      };
    },
  },
  {
    id: "bug-whisperer",
    title: "The Bug Whisperer",
    tagline: "You find them, you name them, you write them up.",
    evaluate: ({ contributions }) => {
      const issues = valueOf(contributions.issues) ?? 0;
      if (issues < 25) return null;
      return { score: issues / 25, evidence: [`${fmt(issues)} issues opened`] };
    },
  },
  {
    id: "weekend-hacker",
    title: "The Weekend Hacker",
    tagline: "Saturdays are for side projects.",
    evaluate: ({ rhythm }) => {
      const share = valueOf(rhythm.weekendShare);
      // Two of seven days is 29%, so 40% is a clear weekend lean.
      if (share === null || share < 0.4) return null;
      return { score: share / 0.4, evidence: [`${pct(share)} of contributions on weekends`] };
    },
  },
  {
    id: "steady-builder",
    title: "The Steady Builder",
    tagline: "No heroics. Just showing up, day after day.",
    evaluate: ({ rhythm, period }) => {
      const days = valueOf(rhythm.activeDays) ?? 0;
      const ratio = days / period.daysElapsed;
      if (ratio < 0.5) return null;
      return { score: ratio / 0.5, evidence: [`Active on ${days} of ${period.daysElapsed} days`] };
    },
  },
];

const SPRINTER: Omit<Personality, "evidence" | "alsoFits"> = {
  id: "sprinter",
  title: "The Sprinter",
  tagline: "Quiet weeks, then everything at once.",
};

const QUIET_YEAR: Omit<Personality, "evidence" | "alsoFits"> = {
  id: "quiet-year",
  title: "The Quiet Year",
  tagline: "Less on the graph, more somewhere else. That counts too.",
};

export function choosePersonality(input: Input): Personality {
  const matches = RULES.flatMap((rule) => {
    const result = rule.evaluate(input);
    return result && result.score > 0 ? [{ rule, ...result }] : [];
  }).sort((a, b) => b.score - a.score);

  const alsoFits = matches.slice(1, 3).map(({ rule }) => ({ id: rule.id, title: rule.title }));

  if (matches.length > 0) {
    const { rule, evidence } = matches[0];
    return { id: rule.id, title: rule.title, tagline: rule.tagline, evidence, alsoFits };
  }

  const total = valueOf(input.contributions.total) ?? 0;
  if (total < 50) {
    const evidence =
      total === 0 ? ["No public contributions yet this year"] : [`${fmt(total)} public contributions so far`];
    return { ...QUIET_YEAR, evidence, alsoFits };
  }
  const peak = valueOf(input.rhythm.busiestDay);
  return {
    ...SPRINTER,
    evidence: peak ? [`${fmt(peak.count)} contributions on your busiest day`] : [],
    alsoFits,
  };
}
