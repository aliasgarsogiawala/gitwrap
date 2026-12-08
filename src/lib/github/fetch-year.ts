import "server-only";

import type { WrappedPeriod } from "@/lib/wrapped/types";
import { GitHubError, githubGraphQL, githubRESTHead } from "./client";
import {
  buildCommitTimesQuery,
  OWNED_REPOS_PAGE_QUERY,
  YEAR_QUERY,
  type CommitTimesResult,
  type OwnedReposPageResult,
  type RawOwnedRepo,
  type RawUser,
  type RawYearActivity,
  type YearQueryResult,
} from "./queries";

/** Owned-repo pages to walk at most (100 repos each). */
const MAX_REPO_PAGES = 5;
/** Repositories sampled for commit times. Each costs one aliased lookup. */
const COMMIT_SAMPLE_REPOS = 6;

/**
 * Fetches one user's public activity for the period: profile, contribution
 * collection, public repos created in the period and a commit-time sample.
 * Two to seven GraphQL requests, depending on how many repos the user has.
 */
export async function fetchYearActivity(login: string, period: WrappedPeriod): Promise<RawYearActivity> {
  const day = (iso: string) => iso.slice(0, 10);
  const first = await githubGraphQL<YearQueryResult>(YEAR_QUERY, {
    login,
    from: period.from,
    to: period.to,
    // `is:public` keeps private PRs out even when the token can see them.
    mergedPrSearch: `author:${login} is:pr is:public is:merged merged:${day(period.from)}..${day(period.to)}`,
    prevFrom: new Date(Date.UTC(period.year - 1, 0, 1)).toISOString(),
    prevTo: new Date(Date.UTC(period.year - 1, 11, 31, 23, 59, 59)).toISOString(),
  });

  if (!first.user) {
    throw new GitHubError("not_found", `No GitHub user called ${login}.`);
  }

  const user = first.user;
  const ownedRepos = await collectReposCreatedSince(login, period.from, user.repositories);
  const commitTimes = await fetchCommitTimes(user.id, user.contributionsCollection, period);

  return {
    user,
    ownedRepos,
    mergedPullRequests: first.mergedPullRequests.issueCount,
    commitTimes,
  };
}

/**
 * Repos arrive newest first, so we stop paging once a page reaches back past
 * the start of the period. Most users need only the first page.
 */
async function collectReposCreatedSince(
  login: string,
  from: string,
  firstPage: RawUser["repositories"],
): Promise<RawOwnedRepo[]> {
  const repos = [...firstPage.nodes];
  let pageInfo = firstPage.pageInfo;
  let pages = 1;

  const reachedPeriodStart = () => {
    const oldest = repos.at(-1);
    return !oldest || oldest.createdAt < from;
  };

  while (pageInfo.hasNextPage && pageInfo.endCursor && pages < MAX_REPO_PAGES && !reachedPeriodStart()) {
    const next = await githubGraphQL<OwnedReposPageResult>(OWNED_REPOS_PAGE_QUERY, {
      login,
      after: pageInfo.endCursor,
    });
    if (!next.user) break;
    repos.push(...next.user.repositories.nodes);
    pageInfo = next.user.repositories.pageInfo;
    pages += 1;
  }

  return repos.filter((repo) => repo.createdAt >= from);
}

/**
 * Samples commit timestamps from the default branches of the user's busiest
 * public repos. Optional: a failure here returns null rather than failing
 * the whole Wrapped, and the dependent stats are marked unavailable.
 */
async function fetchCommitTimes(
  authorId: string,
  collection: RawUser["contributionsCollection"],
  period: WrappedPeriod,
): Promise<RawYearActivity["commitTimes"]> {
  const targets = collection.commitContributionsByRepository
    .filter((entry) => !entry.repository.isPrivate)
    .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount)
    .slice(0, COMMIT_SAMPLE_REPOS);

  if (targets.length === 0) return null;

  const variables: Record<string, string> = {
    authorId,
    since: period.from,
    until: period.to,
  };
  targets.forEach((entry, i) => {
    variables[`owner${i}`] = entry.repository.owner.login;
    variables[`name${i}`] = entry.repository.name;
  });

  try {
    const result = await githubGraphQL<CommitTimesResult>(buildCommitTimesQuery(targets.length), variables);

    const commits = targets.flatMap((entry, i) =>
      (result[`r${i}`]?.defaultBranchRef?.target?.history?.nodes ?? []).map((node) => ({
        ...node,
        repo: entry.repository.nameWithOwner,
      })),
    );
    if (commits.length === 0) return { timestamps: [], repos: targets.length, utcOffsetMinutes: null };

    const latest = commits.reduce((a, b) => (b.authoredDate > a.authoredDate ? b : a));
    return {
      timestamps: commits.map((c) => c.authoredDate),
      repos: targets.length,
      utcOffsetMinutes: await fetchAuthorUtcOffset(latest.repo, latest.oid),
    };
  } catch (error) {
    if (error instanceof GitHubError && error.code === "rate_limited") throw error;
    return null;
  }
}

/**
 * GitHub's APIs report commit times in UTC, but a commit patch keeps git's
 * original header, e.g. "Date: Mon, 8 Jun 2026 03:33:12 +0530". One REST call
 * on the latest sampled commit gives the author's current offset.
 */
async function fetchAuthorUtcOffset(nameWithOwner: string, oid: string): Promise<number | null> {
  try {
    const head = await githubRESTHead(
      `/repos/${nameWithOwner}/commits/${oid}`,
      "application/vnd.github.patch",
    );
    const match = /^Date: .* ([+-])(\d{2})(\d{2})$/m.exec(head);
    if (!match) return null;
    const minutes = Number(match[2]) * 60 + Number(match[3]);
    return match[1] === "-" ? -minutes : minutes;
  } catch (error) {
    if (error instanceof GitHubError && error.code === "rate_limited") throw error;
    return null;
  }
}
