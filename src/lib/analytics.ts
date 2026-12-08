"use client";

import { track as vercelTrack } from "@vercel/analytics";

/**
 * Custom events for Vercel Analytics. One place for the names, so the
 * dashboard stays readable. Properties are low-cardinality on purpose:
 * no usernames, only which slide, colour or entry point.
 */
type Events = {
  slide_view: { slide: string; position: number };
  card_saved: { surface: string };
  card_colour: { surface: string };
  share: { what: "story" | "song" | "versus"; method: "native" | "copy" };
  versus_start: { from: "summary" | "versus" | "landing" };
  song_play: { from: "song_page" };
  example_open: { from: "gallery" | "quick_link" };
  anthem_play: { auto: boolean };
};

export function track<E extends keyof Events>(event: E, properties: Events[E]): void {
  try {
    vercelTrack(event, properties);
  } catch {
    // Analytics must never break the experience.
  }
}
