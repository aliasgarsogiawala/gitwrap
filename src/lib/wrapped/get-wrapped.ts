import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { GitHubError } from "@/lib/github/client";
import { fetchYearActivity } from "@/lib/github/fetch-year";
import { normalizeUsername } from "@/lib/github/username";
import { buildWrapped } from "./normalize";
import { getWrappedPeriod } from "./period";
import type { WrappedResult } from "./types";

/** Transient failures (rate limits, outages) are cached just long enough to absorb a burst. */
const BRIEFLY = { stale: 30, revalidate: 30, expire: 60 };

export const wrappedCacheTag = (login: string) => `wrapped:${login.toLowerCase()}`;

/**
 * The one entry point for Wrapped data, shared by the page, the API route and
 * the OG image.
 *
 * `use cache: remote` keeps one shared copy per username across serverless
 * instances, which is what protects the GitHub rate limit when a profile goes
 * viral. Errors are returned, not thrown: thrown errors lose their class
 * across the cache boundary. Only successful results are cached for long.
 */
export function getWrapped(username: string): Promise<WrappedResult> {
  return cachedWrapped(username, SCHEMA_VERSION);
}

/**
 * Part of the cache key, so results cached by an older build (a different
 * WrappedData shape) are never served to newer code. Bump with schemaVersion.
 */
const SCHEMA_VERSION = 2;

async function cachedWrapped(username: string, schema: number): Promise<WrappedResult> {
  "use cache: remote";
  void schema;

  const login = normalizeUsername(username);
  if (!login) {
    cacheLife("max");
    return {
      ok: false,
      error: { code: "invalid_username", message: `"${username}" is not a valid GitHub username.` },
    };
  }
  cacheTag(wrappedCacheTag(login));

  const period = getWrappedPeriod();
  try {
    const raw = await fetchYearActivity(login, period);
    cacheLife("hours");
    return { ok: true, data: buildWrapped(raw, period, new Date().toISOString()) };
  } catch (error) {
    if (error instanceof GitHubError) {
      // A missing user stays missing for a while; everything else is transient.
      if (error.code === "not_found") cacheLife("minutes");
      else cacheLife(BRIEFLY);
      return { ok: false, error: { code: error.code, message: error.message, retryAt: error.retryAt } };
    }
    cacheLife(BRIEFLY);
    console.error("[wrapped] unexpected failure", error);
    return { ok: false, error: { code: "upstream", message: "Something went wrong reading GitHub." } };
  }
}
