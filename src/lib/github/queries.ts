/**
 * GraphQL documents and the raw shapes they return.
 * Raw types mirror GitHub's response; `lib/wrapped/normalize.ts` turns them
 * into the Wrapped contract. Keep both in step when editing a query.
 */

const LANGUAGE_FIELDS = /* GraphQL */ `
  primaryLanguage { name color }
`;

const OWNED_REPO_FIELDS = /* GraphQL */ `
  nameWithOwner
  url
  description
  createdAt
  stargazerCount
  forkCount
  ${LANGUAGE_FIELDS}
`;

/** Profile, the year's contribution collection and the first page of repos. */
export const YEAR_QUERY = /* GraphQL */ `
  query WrappedYear(
    $login: String!
    $from: DateTime!
    $to: DateTime!
    $mergedPrSearch: String!
    $prevFrom: DateTime!
    $prevTo: DateTime!
  ) {
    rateLimit { cost remaining resetAt }
    user(login: $login) {
      id
      login
      name
      avatarUrl(size: 400)
      url
      bio
      createdAt
      followers { totalCount }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalIssueContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount contributionLevel weekday }
          }
        }
        commitContributionsByRepository(maxRepositories: 50) {
          contributions { totalCount }
          repository {
            nameWithOwner
            name
            url
            isPrivate
            stargazerCount
            owner { login }
            ${LANGUAGE_FIELDS}
            languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
              totalSize
              edges { size node { name color } }
            }
          }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        privacy: PUBLIC
        isFork: false
        orderBy: { field: CREATED_AT, direction: DESC }
      ) {
        pageInfo { hasNextPage endCursor }
        nodes { ${OWNED_REPO_FIELDS} }
      }
      # The whole previous year, for the year-on-year slide. Same request, no extra call.
      lastYear: contributionsCollection(from: $prevFrom, to: $prevTo) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
    mergedPullRequests: search(query: $mergedPrSearch, type: ISSUE, first: 1) {
      issueCount
    }
  }
`;

export const OWNED_REPOS_PAGE_QUERY = /* GraphQL */ `
  query WrappedOwnedRepos($login: String!, $after: String!) {
    user(login: $login) {
      repositories(
        first: 100
        after: $after
        ownerAffiliations: OWNER
        privacy: PUBLIC
        isFork: false
        orderBy: { field: CREATED_AT, direction: DESC }
      ) {
        pageInfo { hasNextPage endCursor }
        nodes { ${OWNED_REPO_FIELDS} }
      }
    }
  }
`;

/**
 * One aliased `history` lookup per repository. GitHub returns `authoredDate`
 * in UTC (the author's offset is dropped), so the fetch layer reads the
 * offset separately from one commit patch. See `fetch-year.ts`.
 */
export function buildCommitTimesQuery(repoCount: number): string {
  const variables = Array.from(
    { length: repoCount },
    (_, i) => `$owner${i}: String!, $name${i}: String!`,
  ).join(", ");

  const lookups = Array.from(
    { length: repoCount },
    (_, i) => /* GraphQL */ `
    r${i}: repository(owner: $owner${i}, name: $name${i}) {
      defaultBranchRef {
        target {
          ... on Commit {
            history(first: 100, since: $since, until: $until, author: { id: $authorId }) {
              nodes { oid authoredDate }
            }
          }
        }
      }
    }`,
  ).join("\n");

  return /* GraphQL */ `
    query WrappedCommitTimes($authorId: ID!, $since: GitTimestamp!, $until: GitTimestamp!, ${variables}) {
      ${lookups}
    }
  `;
}

/* ---------- raw response shapes ---------- */

export interface RawLanguage {
  name: string;
  color: string | null;
}

export interface RawOwnedRepo {
  nameWithOwner: string;
  url: string;
  description: string | null;
  createdAt: string;
  stargazerCount: number;
  forkCount: number;
  primaryLanguage: RawLanguage | null;
}

export interface RawPageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface RawCommitContribution {
  contributions: { totalCount: number };
  repository: {
    nameWithOwner: string;
    name: string;
    url: string;
    isPrivate: boolean;
    stargazerCount: number;
    owner: { login: string };
    primaryLanguage: RawLanguage | null;
    languages: {
      totalSize: number;
      edges: { size: number; node: RawLanguage }[];
    };
  };
}

export type RawContributionLevel =
  "NONE" | "FIRST_QUARTILE" | "SECOND_QUARTILE" | "THIRD_QUARTILE" | "FOURTH_QUARTILE";

export interface RawUser {
  id: string;
  login: string;
  name: string | null;
  avatarUrl: string;
  url: string;
  bio: string | null;
  createdAt: string;
  followers: { totalCount: number };
  contributionsCollection: {
    totalCommitContributions: number;
    totalIssueContributions: number;
    totalPullRequestContributions: number;
    totalPullRequestReviewContributions: number;
    restrictedContributionsCount: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: {
        contributionDays: {
          date: string;
          contributionCount: number;
          contributionLevel: RawContributionLevel;
          weekday: number;
        }[];
      }[];
    };
    commitContributionsByRepository: RawCommitContribution[];
  };
  repositories: { pageInfo: RawPageInfo; nodes: RawOwnedRepo[] };
  lastYear: {
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
    };
  };
}

export interface YearQueryResult {
  rateLimit: { cost: number; remaining: number; resetAt: string } | null;
  user: RawUser | null;
  mergedPullRequests: { issueCount: number };
}

export interface OwnedReposPageResult {
  user: { repositories: { pageInfo: RawPageInfo; nodes: RawOwnedRepo[] } } | null;
}

export type CommitTimesResult = Record<
  string,
  {
    defaultBranchRef: {
      target: { history?: { nodes: { oid: string; authoredDate: string }[] } } | null;
    } | null;
  } | null
>;

/** Everything the Wrapped pipeline needs from GitHub for one user. */
export interface RawYearActivity {
  user: RawUser;
  /** Public, non-fork repos owned by the user, newest first, back to `from`. */
  ownedRepos: RawOwnedRepo[];
  mergedPullRequests: number;
  /** Sampled commit times, or null when the sample failed. */
  commitTimes: {
    /** UTC ISO timestamps. */
    timestamps: string[];
    repos: number;
    /** Author's UTC offset from their latest sampled commit, if readable. */
    utcOffsetMinutes: number | null;
  } | null;
}
