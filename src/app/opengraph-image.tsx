import { ImageResponse } from "next/og";

import { GRID_ROWS, GRID_WEEKS, pixelText } from "@/lib/design/pixel-type";
import { cardFontOptions } from "@/lib/share/fonts";

export const alt = "GitHub Wrapped 2026: you pushed, we counted";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COBALT = "#1f2bff";
const LILAC = "#ebe7ff";
const SUN = "#ffd23f";

/**
 * Link preview for the landing page: the headline over a year of squares
 * with 2026 drawn into it, like the hero. Static, so it renders at build.
 */
export default async function Image() {
  const fonts = await cardFontOptions();
  const pixels = pixelText("2026");
  // A fixed, gentle texture around the digits (no randomness: same image every build).
  const level = (col: number, row: number) =>
    pixels.has(`${col}:${row}`) ? 4 : (col * 7 + row * 13) % 11 === 0 ? 2 : (col + row) % 5 === 0 ? 1 : 0;
  const colors = ["rgba(235,231,255,0.10)", "rgba(235,231,255,0.26)", "rgba(235,231,255,0.46)", "", SUN];

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "56px 60px",
        background: COBALT,
        color: LILAC,
        fontFamily: "Anybody",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
        <div>GitHub Wrapped</div>
        <div>Any username. No sign-in.</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 24 }}>
        <div style={{ fontFamily: "Anybody Condensed", fontSize: 150, lineHeight: 0.9, color: LILAC }}>
          You pushed.
        </div>
        <div style={{ fontFamily: "Anybody Condensed", fontSize: 150, lineHeight: 0.9, color: SUN }}>
          We counted.
        </div>
      </div>
      <div style={{ display: "flex", gap: 4, marginTop: "auto" }}>
        {Array.from({ length: GRID_WEEKS }, (_, col) => (
          <div key={col} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {Array.from({ length: GRID_ROWS }, (_, row) => (
              <div
                key={row}
                style={{ width: 16, height: 16, borderRadius: 2, background: colors[level(col, row)] }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>,
    { ...size, fonts },
  );
}
