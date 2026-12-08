import type { Surface } from "@/components/wrapped/slides/types";

/**
 * Surface colours as plain hex, for places CSS variables cannot reach
 * (satori image rendering). Keep in step with [data-surface] in globals.css.
 */
export interface SurfaceColors {
  bg: string;
  fg: string;
  /** Contribution levels 0–4. */
  cells: [string, string, string, string, string];
}

const ink = (a: number) => `rgba(0,0,0,${a})`;
const lilac = (a: number) => `rgba(235,231,255,${a})`;
const mint = (a: number) => `rgba(109,242,193,${a})`;

export const SURFACE_COLORS: Record<Surface, SurfaceColors> = {
  cobalt: {
    bg: "#1f2bff",
    fg: "#ebe7ff",
    cells: [lilac(0.1), lilac(0.26), lilac(0.46), lilac(0.72), "#ffd23f"],
  },
  sun: { bg: "#ffd23f", fg: "#000000", cells: [ink(0.08), ink(0.22), ink(0.42), ink(0.68), "#1f2bff"] },
  ink: { bg: "#000000", fg: "#ebe7ff", cells: [mint(0.09), mint(0.3), mint(0.52), mint(0.76), "#6df2c1"] },
  gum: { bg: "#ff6fb5", fg: "#000000", cells: [ink(0.08), ink(0.22), ink(0.42), ink(0.68), "#000000"] },
  tangerine: { bg: "#ff7a1a", fg: "#000000", cells: [ink(0.08), ink(0.22), ink(0.42), ink(0.68), "#ebe7ff"] },
  mint: { bg: "#6df2c1", fg: "#000000", cells: [ink(0.08), ink(0.22), ink(0.42), ink(0.68), "#000000"] },
  lilac: {
    bg: "#ebe7ff",
    fg: "#000000",
    cells: [
      "rgba(31,43,255,0.09)",
      "rgba(31,43,255,0.26)",
      "rgba(31,43,255,0.48)",
      "rgba(31,43,255,0.74)",
      "#1f2bff",
    ],
  },
};

/** Colours offered for the shareable card. */
export const CARD_SURFACES: Surface[] = ["gum", "cobalt", "sun", "mint", "ink"];

export const isCardSurface = (value: string | null): value is Surface =>
  !!value && (CARD_SURFACES as string[]).includes(value);
