"use client";

import { useMemo } from "react";

import { GRID_ROWS, GRID_WEEKS, noiseLevel, pixelText, seededRandom } from "@/lib/design/pixel-type";

const YEAR_PIXELS = pixelText("2026");

/**
 * A full year of contribution squares with 2026 drawn into it. The noise
 * around the digits is seeded from whatever username is being typed, so
 * every keystroke redraws a different "year" in a left-to-right ripple.
 */
export function HeroGrid({ seed }: { seed: string }) {
  const levels = useMemo(() => {
    const random = seededRandom(seed.toLowerCase() || "2026");
    return Array.from({ length: GRID_WEEKS * GRID_ROWS }, (_, i) => {
      const col = Math.floor(i / GRID_ROWS);
      const row = i % GRID_ROWS;
      return YEAR_PIXELS.has(`${col}:${row}`) ? 4 : noiseLevel(random);
    });
  }, [seed]);

  return (
    <div className="flex justify-center overflow-hidden" aria-hidden="true">
      <div
        className="grid shrink-0 gap-[3px] sm:gap-1"
        style={{
          width: `max(100%, ${GRID_WEEKS * 14}px)`,
          gridTemplateRows: `repeat(${GRID_ROWS}, auto)`,
          gridTemplateColumns: `repeat(${GRID_WEEKS}, minmax(0, 1fr))`,
          gridAutoFlow: "column",
        }}
      >
        {levels.map((level, i) => (
          <span
            key={i}
            className="cell cell-sweep"
            data-level={level}
            style={{ "--col": Math.floor(i / GRID_ROWS), "--row": i % GRID_ROWS } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
