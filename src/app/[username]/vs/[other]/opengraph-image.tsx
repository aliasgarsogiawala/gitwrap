import { ImageResponse } from "next/og";

import { formatNumber } from "@/lib/format";
import { normalizeUsername } from "@/lib/github/username";
import { cardFontOptions } from "@/lib/share/fonts";
import { buildVersus } from "@/lib/versus/compare";
import { getWrapped } from "@/lib/wrapped/get-wrapped";
import { valueOf } from "@/lib/wrapped/metric";

export const alt = "A GitHub Wrapped 2026 head to head";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#000000";
const LILAC = "#ebe7ff";
const SUN = "#ffd23f";
const GUM = "#ff6fb5";

/**
 * Link preview for /<a>/vs/<b>: both names, the score and how alike they
 * are. Same cached data as the page, so no extra GitHub calls.
 */
export default async function Image({ params }: { params: Promise<{ username: string; other: string }> }) {
  const { username, other } = await params;
  const a = normalizeUsername(decodeURIComponent(username)) ?? "";
  const b = normalizeUsername(decodeURIComponent(other)) ?? "";
  const [resultA, resultB, fonts] = await Promise.all([getWrapped(a), getWrapped(b), cardFontOptions()]);

  const frame = {
    display: "flex",
    flexDirection: "column" as const,
    width: "100%",
    height: "100%",
    padding: "56px 64px",
    background: INK,
    color: LILAC,
    fontFamily: "Anybody",
  };

  if (!resultA.ok || !resultB.ok) {
    return new ImageResponse(
      <div style={{ ...frame, justifyContent: "flex-end" }}>
        <div style={{ fontFamily: "Anybody Condensed", fontSize: 150, lineHeight: 0.85, color: SUN }}>
          {`@${a} vs @${b}`}
        </div>
        <div style={{ fontSize: 48, marginTop: 24 }}>GitHub Wrapped 2026</div>
      </div>,
      { ...size, fonts },
    );
  }

  const { score, match } = buildVersus(resultA.data, resultB.data);
  const side = (data: typeof resultA.data, wins: number, align: "flex-start" | "flex-end") => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align, gap: 8, width: 470 }}>
      <div style={{ fontSize: 44 }}>{`@${data.profile.login}`}</div>
      <div style={{ fontSize: 28, color: GUM }}>{data.personality.title}</div>
      <div style={{ fontSize: 30 }}>
        {`${formatNumber(valueOf(data.contributions.total) ?? 0)} contributions`}
      </div>
      <div style={{ fontFamily: "Anybody Condensed", fontSize: 190, lineHeight: 0.85, color: SUN }}>
        {String(wins)}
      </div>
    </div>
  );

  return new ImageResponse(
    <div style={frame}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
        <div>Head to head</div>
        <div>GitHub Wrapped 2026</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "auto" }}>
        {side(resultA.data, score.a, "flex-start")}
        <div style={{ fontFamily: "Anybody Condensed", fontSize: 120, color: LILAC, paddingBottom: 20 }}>vs</div>
        {side(resultB.data, score.b, "flex-end")}
      </div>
      <div style={{ display: "flex", fontSize: 32, marginTop: 28 }}>{`${match.similarity}% alike`}</div>
    </div>,
    { ...size, fonts },
  );
}
