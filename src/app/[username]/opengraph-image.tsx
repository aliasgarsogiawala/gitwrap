import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { normalizeUsername } from "@/lib/github/username";
import { formatNumber } from "@/lib/format";
import { getWrapped } from "@/lib/wrapped/get-wrapped";
import { valueOf } from "@/lib/wrapped/metric";

export const alt = "A GitHub Wrapped 2026 summary";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COBALT = "#1f2bff";
const LILAC = "#ebe7ff";
const SUN = "#ffd23f";
const LEVEL_COLORS = [
  "rgba(235,231,255,0.10)",
  "rgba(235,231,255,0.28)",
  "rgba(235,231,255,0.48)",
  "rgba(235,231,255,0.74)",
  SUN,
];

/** Static Anybody instances (OFL); satori cannot read variable fonts. */
async function loadFonts() {
  "use cache";
  const dir = join(process.cwd(), "src/lib/share/fonts");
  const [black, bold] = await Promise.all([
    readFile(join(dir, "anybody-condensed-black.ttf")),
    readFile(join(dir, "anybody-bold.ttf")),
  ]);
  // Plain Uint8Arrays: a Buffer would cross the cache boundary as JSON.
  return { black: new Uint8Array(black), bold: new Uint8Array(bold) };
}

/**
 * Per-user share image at /<username>/opengraph-image. Uses the same cached
 * Wrapped data as the page, so it costs no extra GitHub calls.
 * Satori rules: any element with more than one child needs display: flex,
 * and text plus an expression must be one template string.
 */
export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const login = normalizeUsername(decodeURIComponent(username)) ?? "";
  const [result, fonts] = await Promise.all([getWrapped(login), loadFonts()]);

  const fontOptions = [
    {
      name: "Anybody Condensed",
      data: fonts.black.slice().buffer,
      weight: 900 as const,
      style: "normal" as const,
    },
    { name: "Anybody", data: fonts.bold.slice().buffer, weight: 700 as const, style: "normal" as const },
  ];

  if (!result.ok) {
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          width: "100%",
          height: "100%",
          padding: 64,
          background: COBALT,
          color: LILAC,
          fontFamily: "Anybody",
        }}
      >
        <div style={{ fontFamily: "Anybody Condensed", fontSize: 220, lineHeight: 0.8, color: SUN }}>
          2026
        </div>
        <div style={{ fontSize: 56, marginTop: 24 }}>GitHub Wrapped</div>
      </div>,
      { ...size, fonts: fontOptions },
    );
  }

  const { data } = result;
  const total = valueOf(data.contributions.total) ?? 0;
  const longest = valueOf(data.streaks.longest);
  const yearStart = new Date(Date.UTC(data.period.year, 0, 1)).getUTCDay();
  const levels = [
    ...Array<number>(yearStart).fill(-1),
    ...data.contributions.calendar.map((day) => day.level),
  ];
  const weeks = Array.from({ length: 53 }, (_, w) => levels.slice(w * 7, w * 7 + 7));

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "52px 60px",
        background: COBALT,
        color: LILAC,
        fontFamily: "Anybody",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
        <div>{`@${data.profile.login}`}</div>
        <div>{`GitHub Wrapped ${data.period.year}`}</div>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 36, marginTop: 28 }}>
        <div
          style={{
            fontFamily: "Anybody Condensed",
            fontSize: 250,
            lineHeight: 0.8,
            color: SUN,
            letterSpacing: -6,
          }}
        >
          {formatNumber(total)}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 34,
            lineHeight: 1.1,
            paddingBottom: 6,
          }}
        >
          <div>contributions</div>
          <div>{longest ? `${longest.days}-day best streak` : "in 2026"}</div>
        </div>
      </div>

      <div style={{ display: "flex", fontSize: 54, marginTop: 30 }}>{data.personality.title}</div>

      <div style={{ display: "flex", gap: 4, marginTop: "auto" }}>
        {weeks.map((week, w) => (
          <div key={w} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {Array.from({ length: 7 }, (_, d) => {
              const level = week[d];
              return (
                <div
                  key={d}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 2,
                    background:
                      level === undefined ? "transparent" : level < 0 ? "transparent" : LEVEL_COLORS[level],
                    border: level === undefined ? "1px solid rgba(235,231,255,0.18)" : "none",
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>,
    { ...size, fonts: fontOptions },
  );
}
