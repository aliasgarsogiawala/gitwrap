import { getWrapped } from "@/lib/wrapped/get-wrapped";
import type { WrappedErrorCode } from "@/lib/wrapped/types";

const STATUS: Record<WrappedErrorCode, number> = {
  invalid_username: 400,
  not_found: 404,
  rate_limited: 429,
  missing_token: 500,
  unauthorized: 502,
  upstream: 502,
};

/**
 * JSON form of a Wrapped, for client-side features and debugging.
 * Shares the cached `getWrapped`, so it does not cost extra GitHub calls.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/wrapped/[username]">) {
  const { username } = await ctx.params;
  const result = await getWrapped(username);

  if (!result.ok) {
    const headers: HeadersInit = {};
    if (result.error.retryAt) {
      const seconds = Math.max(1, Math.ceil((Date.parse(result.error.retryAt) - Date.now()) / 1000));
      headers["Retry-After"] = String(seconds);
    }
    return Response.json({ error: result.error }, { status: STATUS[result.error.code], headers });
  }

  return Response.json(result.data, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
