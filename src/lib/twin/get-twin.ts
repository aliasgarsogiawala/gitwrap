import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getWrapped } from "@/lib/wrapped/get-wrapped";
import { TWIN_POOL } from "./pool";
import { findTwin, toTwinProfile, type TwinProfile } from "./similarity";

export interface TwinResult {
  twin: (TwinProfile & { blurb: string }) | null;
  similarity: number;
  traits: string[];
  poolSize: number;
  /** Pool members with fewer contributions than you this year. */
  outContributed: number;
}

/** How long an incomplete pool (rate limit, outage, missing token) is kept before trying again. */
const RETRY_SOON = { stale: 60, revalidate: 300, expire: 600 };

interface Pool {
  profiles: (TwinProfile & { blurb: string })[];
  /** False when some members failed to load. */
  complete: boolean;
}

/**
 * The pool's profiles, fetched through the normal cached Wrapped pipeline.
 * One shared copy for every visitor, refreshed daily, so twins cost about
 * one pool fetch a day in GitHub calls. Members that fail are left out, and
 * an incomplete pool is only cached for minutes, so one bad fetch cannot
 * leave twins empty or skewed for days.
 */
async function getPoolProfiles(): Promise<Pool> {
  "use cache: remote";
  cacheTag("twin-pool");

  const profiles: (TwinProfile & { blurb: string })[] = [];
  // Small batches keep us clear of GitHub's secondary (concurrency) limits.
  for (let i = 0; i < TWIN_POOL.length; i += 5) {
    const batch = TWIN_POOL.slice(i, i + 5);
    const results = await Promise.all(batch.map((member) => getWrapped(member.login)));
    results.forEach((result, k) => {
      if (result.ok) profiles.push({ ...toTwinProfile(result.data), blurb: batch[k].blurb });
    });
  }
  const complete = profiles.length === TWIN_POOL.length;
  if (complete) cacheLife("days");
  else cacheLife(RETRY_SOON);
  return { profiles, complete };
}

/** Loads (or refreshes) the pool so the first visitor of the day does not wait. */
export async function warmTwinPool(): Promise<{ loaded: number; of: number }> {
  const { profiles } = await getPoolProfiles();
  return { loaded: profiles.length, of: TWIN_POOL.length };
}

export async function getTwin(login: string): Promise<TwinResult | null> {
  "use cache: remote";
  cacheTag(`twin:${login.toLowerCase()}`);

  const [you, { profiles: pool, complete }] = await Promise.all([getWrapped(login), getPoolProfiles()]);
  if (you.ok && complete) cacheLife("hours");
  else cacheLife(RETRY_SOON);
  if (!you.ok || pool.length === 0) return null;

  const profile = toTwinProfile(you.data);
  const match = findTwin(profile, pool);
  const others = pool.filter((p) => p.login.toLowerCase() !== login.toLowerCase());
  return {
    twin: match ? (pool.find((p) => p.login === match.profile.login) ?? null) : null,
    similarity: match?.similarity ?? 0,
    traits: match?.traits ?? [],
    poolSize: others.length,
    outContributed: others.filter((p) => p.total < profile.total).length,
  };
}
