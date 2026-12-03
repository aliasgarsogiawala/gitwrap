"use client";

import { Pause, Play, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { slideVariants } from "@/lib/motion/presets";
import type { WrappedData } from "@/lib/wrapped/types";
import { WrappedPlayerContext, type WrappedPlayerApi } from "./player-context";
import { slidesFor } from "./slides/registry";

/** Presses shorter than this navigate; longer ones only pause while held. */
const TAP_MS = 250;
/** Left share of the screen that goes back a slide. */
const BACK_ZONE = 0.3;

/**
 * Full-screen, story-style player. Owns navigation, timing and chrome;
 * slides only render content. Tap right or press → to advance, tap left or
 * press ← to go back, hold anywhere to pause, Esc to leave.
 */
export function WrappedPlayer({ data }: { data: WrappedData }) {
  const router = useRouter();
  const slides = useMemo(() => slidesFor(data), [data]);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [held, setHeld] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const press = useRef<{ time: number; x: number } | null>(null);

  const slide = slides[index];
  const last = index === slides.length - 1;
  const paused = held || userPaused || hidden;

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, slides.length - 1)), [slides.length]);
  const previous = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const restart = useCallback(() => {
    setIndex(0);
    setRun((r) => r + 1);
    setUserPaused(false);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]"))
        return;
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        previous();
      } else if (event.key === "Escape") {
        router.push("/");
      }
    };
    const onVisibility = () => setHidden(document.hidden);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [next, previous, router]);

  const api: WrappedPlayerApi = useMemo(
    () => ({ index, count: slides.length, next, previous, restart }),
    [index, slides.length, next, previous, restart],
  );

  return (
    <WrappedPlayerContext.Provider value={api}>
      {/*
        Phones: the story fills the screen. Wide screens: the same portrait
        composition sits in a 9:16 frame, so every slide has one layout.
        The frame is a size container; slides size type in cqw.
      */}
      <div className="fixed inset-0 bg-black lg:flex lg:items-center lg:justify-center lg:gap-10">
        <div
          data-surface={slide.surface}
          className="@container relative flex h-full w-full select-none flex-col overflow-hidden transition-colors duration-500 lg:aspect-[9/16] lg:h-[calc(100dvh-3rem)] lg:w-auto"
        >
          <header className="relative z-20 flex flex-col gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
            <ol className="flex gap-1" aria-hidden="true">
              {slides.map((s, i) => (
                <li key={s.id} className="h-1 flex-1 overflow-hidden bg-current/25">
                  {i < index && <span className="block h-full bg-current" />}
                  {i === index && (
                    <span
                      key={`${run}-${i}`}
                      className="block h-full origin-left bg-current"
                      style={
                        s.durationMs
                          ? {
                              animation: `fill-bar ${s.durationMs}ms linear forwards`,
                              animationPlayState: paused ? "paused" : "running",
                            }
                          : undefined
                      }
                      onAnimationEnd={next}
                    />
                  )}
                </li>
              ))}
            </ol>

            <div className="flex items-center justify-between gap-3 px-1">
              {/* The summary card carries its own avatar and name for screenshots. */}
              <div className={`flex min-w-0 items-center gap-2.5 ${last ? "invisible" : ""}`}>
                <Image
                  src={data.profile.avatarUrl}
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 shrink-0 object-cover"
                />
                <span className="truncate text-base font-bold">{data.profile.login}</span>
              </div>
              <div className="flex items-center gap-1">
                {!last && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    className="grid size-10 place-items-center"
                    aria-label={userPaused ? "Resume" : "Pause"}
                  >
                    {userPaused ? <Play className="size-5" /> : <Pause className="size-5" />}
                  </button>
                )}
                <Link
                  href="/"
                  className="grid size-10 place-items-center"
                  aria-label="Close and look up someone else"
                >
                  <X className="size-6" />
                </Link>
              </div>
            </div>
          </header>

          <div className="relative min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
            {/* Tap layer: sits under the slide; slide content opts back in with pointer-events-auto. */}
            <div
              className="absolute inset-0 z-0 touch-manipulation"
              onPointerDown={(e) => {
                press.current = { time: e.timeStamp, x: e.clientX };
                setHeld(true);
              }}
              onPointerUp={(e) => {
                const start = press.current;
                press.current = null;
                setHeld(false);
                if (!start || e.timeStamp - start.time > TAP_MS) return;
                const frame = e.currentTarget.getBoundingClientRect();
                if (start.x - frame.left < frame.width * BACK_ZONE) previous();
                else next();
              }}
              onPointerCancel={() => {
                press.current = null;
                setHeld(false);
              }}
            />

            <AnimatePresence mode="wait" initial={false}>
              <motion.section
                key={`${run}-${slide.id}`}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}`}
                className="pointer-events-none absolute inset-0 z-10"
              >
                <slide.Component data={data} />
              </motion.section>
            </AnimatePresence>

            <div className="absolute bottom-3 left-3 z-20 flex gap-2">
              <button
                type="button"
                onClick={previous}
                className="sr-only bg-current px-3 py-2 focus:not-sr-only"
              >
                <span className="text-[var(--surface-bg)]">Previous slide</span>
              </button>
              <button type="button" onClick={next} className="sr-only bg-current px-3 py-2 focus:not-sr-only">
                <span className="text-[var(--surface-bg)]">Next slide</span>
              </button>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            Slide {index + 1} of {slides.length}
          </p>
        </div>
        <p className="hidden w-44 text-sm leading-relaxed text-white/60 lg:block" aria-hidden="true">
          Arrow keys or click to move. Hold to pause. Esc to leave.
        </p>
      </div>
    </WrappedPlayerContext.Provider>
  );
}
