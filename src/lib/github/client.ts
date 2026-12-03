import "server-only";

import type { WrappedErrorCode } from "@/lib/wrapped/types";

/**
 * Thin GitHub transport: auth, timeouts, retries and error mapping.
 * Knows nothing about Wrapped. The token never leaves the server: this module
 * imports `server-only`, so a client import fails the build.
 */

const API_ROOT = "https://api.github.com";
const TIMEOUT_MS = 15_000;
const MAX_RETRIES = 2;

export class GitHubError extends Error {
  constructor(
    public readonly code: Exclude<WrappedErrorCode, "invalid_username">,
    message: string,
    public readonly retryAt?: string,
  ) {
    super(message);
    this.name = "GitHubError";
  }
}

function readToken(): string {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new GitHubError(
      "missing_token",
      "GITHUB_TOKEN is not set. Add it to .env.local (see .env.example).",
    );
  }
  return token;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Turns GitHub's rate-limit headers into an ISO reset time, when present. */
function resetTimeFrom(headers: Headers): string | undefined {
  const retryAfter = headers.get("retry-after");
  if (retryAfter && !Number.isNaN(Number(retryAfter))) {
    return new Date(Date.now() + Number(retryAfter) * 1000).toISOString();
  }
  const reset = headers.get("x-ratelimit-reset");
  if (reset && !Number.isNaN(Number(reset))) {
    return new Date(Number(reset) * 1000).toISOString();
  }
  return undefined;
}

async function request(path: string, init: RequestInit, attempt = 0): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${readToken()}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "github-wrapped-2026",
        ...init.headers,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof GitHubError) throw error;
    if (attempt < MAX_RETRIES) {
      await sleep(400 * 2 ** attempt);
      return request(path, init, attempt + 1);
    }
    throw new GitHubError("upstream", "GitHub did not respond in time.");
  }

  if (response.status === 401) {
    throw new GitHubError("unauthorized", "GitHub rejected the server token.");
  }

  if (response.status === 403 || response.status === 429) {
    const limited =
      response.status === 429 ||
      response.headers.get("x-ratelimit-remaining") === "0" ||
      response.headers.has("retry-after");
    if (limited) {
      throw new GitHubError(
        "rate_limited",
        "GitHub's rate limit for this app is used up.",
        resetTimeFrom(response.headers),
      );
    }
    throw new GitHubError("upstream", `GitHub refused the request (${response.status}).`);
  }

  if (response.status >= 500 && attempt < MAX_RETRIES) {
    await sleep(400 * 2 ** attempt);
    return request(path, init, attempt + 1);
  }

  if (response.status === 404) {
    throw new GitHubError("not_found", "GitHub has no such resource.");
  }

  if (!response.ok) {
    throw new GitHubError("upstream", `GitHub answered ${response.status}.`);
  }

  return response;
}

interface GraphQLErrorItem {
  type?: string;
  message: string;
}

/** POST a GraphQL query. Maps GitHub's error types onto `GitHubError` codes. */
export async function githubGraphQL<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await request("/graphql", {
    method: "POST",
    body: JSON.stringify({ query, variables }),
    headers: { "Content-Type": "application/json" },
  });

  const body = (await response.json()) as { data?: T; errors?: GraphQLErrorItem[] };

  if (body.errors?.length) {
    if (body.errors.some((e) => e.type === "NOT_FOUND")) {
      throw new GitHubError("not_found", body.errors[0].message);
    }
    if (body.errors.some((e) => e.type === "RATE_LIMITED")) {
      throw new GitHubError(
        "rate_limited",
        "GitHub's GraphQL rate limit for this app is used up.",
        resetTimeFrom(response.headers),
      );
    }
    // Partial data is still useful (e.g. one aliased repo failed); only fail
    // when there is nothing to work with.
    if (!body.data) {
      throw new GitHubError("upstream", body.errors.map((e) => e.message).join("; "));
    }
  }

  if (!body.data) {
    throw new GitHubError("upstream", "GitHub returned an empty response.");
  }
  return body.data;
}

/** GET a REST endpoint, e.g. `/users/octocat`. */
export async function githubREST<T>(path: string): Promise<T> {
  const response = await request(path, { method: "GET" });
  return (await response.json()) as T;
}

/**
 * GET a REST endpoint as text and read only its first `maxBytes`.
 * Used for commit patches, where the header is all we need and the diff
 * below it can be megabytes.
 */
export async function githubRESTHead(path: string, accept: string, maxBytes = 2048): Promise<string> {
  const response = await request(path, { method: "GET", headers: { Accept: accept } });
  const reader = response.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder();
  let text = "";
  while (text.length < maxBytes) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => undefined);
  return text.slice(0, maxBytes);
}
