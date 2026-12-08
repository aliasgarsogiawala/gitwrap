import { EXAMPLES, type ExampleSummary } from "@/lib/examples";
import { ANTHEMS } from "@/lib/music/anthems";
import { valueOf } from "@/lib/wrapped/metric";
import { getWrapped } from "@/lib/wrapped/get-wrapped";

/**
 * A small summary of each landing-page example: enough for the gallery,
 * without sending four full calendars. Uses the shared Wrapped cache, so it
 * costs nothing extra once the examples have been looked up.
 */
export async function GET() {
  const results = await Promise.all(EXAMPLES.map((login) => getWrapped(login)));
  const examples: ExampleSummary[] = results.flatMap((result) =>
    result.ok
      ? [
          {
            login: result.data.profile.login,
            name: result.data.profile.name,
            avatarUrl: result.data.profile.avatarUrl,
            personality: result.data.personality.title,
            anthem: ANTHEMS[result.data.personality.id].title,
            total: valueOf(result.data.contributions.total) ?? 0,
            longestStreak: valueOf(result.data.streaks.longest)?.days ?? 0,
          },
        ]
      : [],
  );
  return Response.json(examples, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
