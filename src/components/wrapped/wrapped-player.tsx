"use client";

import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { loadAnthem } from "@/lib/music/anthem-player";
import { ANTHEMS } from "@/lib/music/anthems";
import { isAudioUnlocked, unlockAudio } from "@/lib/music/audio-context";
import { slideVariants } from "@/lib/motion/presets";
import type { TwinResult } from "@/lib/twin/get-twin";
import type { WrappedData } from "@/lib/wrapped/types";
import { WrappedPlayerContext, type WrappedPlayerApi } from "./player-context";
import { slidesFor } from "./slides/registry";
import type { Surface } from "./slides/types";
import { useSoundtrack } from "./use-soundtrack";

/** Presses shorter than this navigate; longer ones only pause while held. */
const TAP_MS = 250;
/** Left share of the screen that goes back a slide. */
const BACK_ZONE = 0.3;

/**
 * Full-screen, story-style player. Owns navigation, timing and chrome;
 * slides only render content. Tap right or press → to advance, tap left or
 * press ← to go back, hold anywhere to pause, Esc to leave.
 */
/** Never settles: stands in for the twin during SSR, where nothing reads it. */
const PENDING_TWIN = new Promise<TwinResult | null>(() => {});

function fetchTwin(login: string): Promise<TwinResult | null> {
  return fetch(`/api/twin/${encodeURIComponent(login.toLowerCase())}`)
    .then((response) => (response.ok ? (response.json() as Promise<TwinResult>) : null))
    .catch(() => null);
}

export function WrappedPlayer({ data }: { data: WrappedData }) {
  // Fetched from the browser, once, as soon as the story mounts: the twin
  // pool can take a while on a cold cache and must not hold up the page.
  const [twin] = useState(() =>
    typeof window === "undefined" ? PENDING_TWIN : fetchTwin(data.profile.login),
  );
  const router = useRouter();
  const slides = useMemo(() => slidesFor(data), [data]);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [held, setHeld] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [surfaceOverride, setSurfaceOverride] = useState<Surface | null>(null);
  const [mediaHold, setMediaHold] = useState(false);
  const sound = useSoundtrack(data);
  const press = useRef<{ time: number; x: number } | null>(null);

  const slide = slides[index];
  const { autoStart } = sound;

  // Came from the landing page's Play click: audio is already unlocked, so
  // the soundtrack starts with the story.
  useEffect(() => {
    if (isAudioUnlocked()) autoStart();
  }, [autoStart]);

  // Which slides people actually reach: the drop-off curve of the story.
  useEffect(() => {
    track("slide_view", { slide: slide.id, position: index + 1 });
  }, [slide.id, index]);

  // Fetch and decode this person's anthem while the story plays, so it can
  // start the moment its slide appears.
  const anthemSrc = ANTHEMS[data.personality.id].src;
  useEffect(() => {
    loadAnthem(anthemSrc).catch(() => undefined);
  }, [anthemSrc]);

  // When a slide lets go of the story (the anthem ended, paused or was left),
  // bring the generated soundtrack back, unless it was muted.
  const wasHeld = useRef(false);
  useEffect(() => {
    if (wasHeld.current && !mediaHold) autoStart();
    wasHeld.current = mediaHold;
  }, [mediaHold, autoStart]);

  /**
   * Any tap or key in the story counts as permission to play. While a slide
   * holds the story for its own audio, the soundtrack stays off.
   */
  const wake = useCallback(() => {
    unlockAudio();
    if (!mediaHold) autoStart();
  }, [autoStart, mediaHold]);
  const last = index === slides.length - 1;
  const paused = held || userPaused || hidden || mediaHold;

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, slides.length - 1)), [slides.length]);
  const previous = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const restart = useCallback(() => {
    setSurfaceOverride(null);
    setMediaHold(false);
    setIndex(0);
    setRun((r) => r + 1);
    setUserPaused(false);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]"))
        return;
      if (event.key !== "Escape") wake();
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
  }, [next, previous, router, wake]);

  const api: WrappedPlayerApi = useMemo(
    () => ({
      index,
      count: slides.length,
      next,
      previous,
      restart,
      twin,
      surfaceOverride,
      setSurfaceOverride,
      sound,
      holdStory: setMediaHold,
    }),
    [index, slides.length, next, previous, restart, twin, surfaceOverride, sound],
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
          data-surface={(last && surfaceOverride) || slide.surface}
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
                <button
                  type="button"
                  onClick={sound.toggle}
                  aria-pressed={sound.playing}
                  className="flex h-10 items-center gap-2 px-2 text-sm font-bold"
                  aria-label={sound.playing ? "Turn sound off" : "Turn sound on"}
                >
                  {sound.playing ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
                  <span aria-hidden="true" className="flex h-3.5 items-end gap-[2px]">
                    {[0, 1, 2, 3].map((bar) => (
                      <span
                        key={bar}
                        className="w-[3px] origin-bottom bg-current"
                        style={{
                          height: "100%",
                          transform: "scaleY(0.25)",
                          animation: sound.playing
                            ? `eq-bar 0.${6 + bar}s ease-in-out ${bar * 0.1}s infinite alternate`
                            : "none",
                        }}
                      />
                    ))}
                  </span>
                </button>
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
                wake();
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
