"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

import { WrappedPlayerContext, type WrappedPlayerApi } from "@/components/wrapped/player-context";
import { slidesFor } from "@/components/wrapped/slides/registry";
import { slideVariants } from "@/lib/motion/presets";
import { usePrefersReducedMotion } from "@/lib/motion/use-reduced-motion";
import { composeSong } from "@/lib/music/composer";
import type { WrappedData } from "@/lib/wrapped/types";

/**
 * Slides that read well small and silent: no audio, no twin, no buttons,
 * and short enough to fit the small frame (2026 vs 2025 is too text-heavy).
 */
const PREVIEW_SLIDES = new Set([
  "intro",
  "contributions",
  "heatmap",
  "streak",
  "firsts",
  "months",
  "languages",
  "personality",
]);
const SLIDE_MS = 3600;
const NO_TWIN = new Promise<null>(() => {});

/**
 * A muted, looping cut of a real story in a small 9:16 frame, so people see
 * what they get before typing anything. Loads after the page, from the same
 * cached JSON the API serves, and is purely decorative.
 */
export function StoryPreview({ login, className = "" }: { login: string; className?: string }) {
  const [data, setData] = useState<WrappedData | null>(null);
  const [index, setIndex] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/wrapped/${login}`, { signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<WrappedData>) : null))
      .then((json) => {
        if (json?.schemaVersion === 2) setData(json);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [login]);

  const slides = useMemo(
    () => (data ? slidesFor(data).filter((slide) => PREVIEW_SLIDES.has(slide.id)) : []),
    [data],
  );

  useEffect(() => {
    if (slides.length === 0 || reduced) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearInterval(timer);
  }, [slides.length, reduced]);

  const api = useMemo<WrappedPlayerApi | null>(() => {
    if (!data) return null;
    const { preset } = composeSong(data.contributions.calendar, data.personality.id);
    const noop = () => {};
    return {
      index,
      count: slides.length,
      next: noop,
      previous: noop,
      restart: noop,
      twin: NO_TWIN,
      surfaceOverride: null,
      setSurfaceOverride: noop,
      sound: {
        playing: false,
        genre: preset.genre,
        bpm: preset.bpm,
        keyName: preset.keyName,
        toggle: noop,
        stop: noop,
        autoStart: noop,
      },
      holdStory: noop,
    };
  }, [data, index, slides.length]);

  const slide = slides[index % Math.max(slides.length, 1)];

  return (
    <div
      aria-hidden="true"
      inert
      className={`@container relative aspect-[9/16] overflow-hidden transition-colors duration-500 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] ${className}`}
      data-surface={slide?.surface ?? "ink"}
    >
      {api && slide ? (
        <WrappedPlayerContext.Provider value={api}>
          <div className="absolute inset-x-3 top-3 z-10 flex gap-1">
            {slides.map((s, i) => (
              <span key={s.id} className={`h-1 flex-1 ${i <= index ? "bg-current" : "bg-current/25"}`} />
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.id}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="pointer-events-none absolute inset-0 pt-6 transition-colors duration-500"
            >
              <slide.Component data={data!} />
            </motion.div>
          </AnimatePresence>
        </WrappedPlayerContext.Provider>
      ) : (
        <div className="grid h-full place-items-center text-sm font-bold opacity-60">Loading a real story…</div>
      )}
    </div>
  );
}
