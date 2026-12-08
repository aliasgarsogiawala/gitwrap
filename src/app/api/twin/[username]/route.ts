import { normalizeUsername } from "@/lib/github/username";
import { getTwin } from "@/lib/twin/get-twin";

/**
 * The Git twin, fetched by the story in the browser. Kept out of the page
 * render on purpose: on a cold cache the twin pool takes 25–50 s to fill,
 * which held the page response open and tripped the dev server's "use cache"
 * hang detector. Here it runs on its own while the story plays.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/twin/[username]">) {
  const { username } = await ctx.params;
  const login = normalizeUsername(decodeURIComponent(username));
  if (!login) return Response.json(null, { status: 400 });

  const twin = await getTwin(login);
  if (!twin) return Response.json(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  return Response.json(twin, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
