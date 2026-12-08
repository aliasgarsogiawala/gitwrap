"use client";

import { Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { CellBar } from "@/components/ui/cell-bar";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { soundMuted } from "@/lib/music/audio-context";
import { AnthemPlayer, loadAnthem, unlockForAnthem } from "@/lib/music/anthem-player";
import { ANTHEM_CREDIT, ANTHEM_LICENSE, ANTHEM_LICENSE_URL, ANTHEMS } from "@/lib/music/anthems";
import { track } from "@/lib/analytics";
import { useWrappedPlayer } from "../player-context";
import type { SlideProps } from "./types";

type State = "loading" | "ready" | "playing" | "paused" | "error";

/**
 * The personality's anthem. It starts by itself when audio is already
 * unlocked (Play on the landing page, or any earlier tap) and the person
 * has not muted sound; otherwise it waits for the play button. While it
 * plays or is paused, the story holds on this slide; when it ends, the
 * story moves on and the generated soundtrack comes back.
 */
export function AnthemSlide({ data }: SlideProps) {
  const anthem = ANTHEMS[data.personality.id];
  const { sound, holdStory, next } = useWrappedPlayer();
  const { stop: stopSoundtrack, playing: soundtrackPlaying } = sound;
  const player = useRef<AnthemPlayer | null>(null);
  const [state, setState] = useState<State>("loading");
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(45);

  const start = useCallback(() => {
    const current = player.current;
    if (!current?.play()) return false;
    stopSoundtrack();
    holdStory(true);
    setState("playing");
    return true;
  }, [stopSoundtrack, holdStory]);

  useEffect(() => {
    let cancelled = false;
    loadAnthem(anthem.src).then(
      (buffer) => {
        if (cancelled) return;
        const created = new AnthemPlayer(buffer);
        created.onEnded = () => {
          holdStory(false);
          next();
        };
        player.current = created;
        setDuration(created.duration);
        if (soundMuted() || !start()) setState("ready");
        else track("anthem_play", { auto: true });
      },
      () => {
        if (!cancelled) setState("error");
      },
    );
    return () => {
      cancelled = true;
      player.current?.dispose();
      player.current = null;
      // Releasing the hold also brings the soundtrack back (see WrappedPlayer).
      holdStory(false);
    };
  }, [anthem.src, holdStory, next, start]);

  // Turning the soundtrack on from the header pauses the anthem, so the
  // two never play over each other.
  useEffect(() => {
    if (!soundtrackPlaying || !player.current?.playing) return;
    player.current.pause();
    setState("paused");
  }, [soundtrackPlaying]);

  // Progress, and pausing while the tab is hidden.
  useEffect(() => {
    if (state !== "playing") return;
    let frame = 0;
    const tick = () => {
      setElapsed(player.current?.position ?? 0);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onVisibility = () => {
      if (document.hidden) player.current?.pause();
      else player.current?.play();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [state]);

  const onToggle = async () => {
    const current = player.current;
    if (!current) return;
    if (current.playing) {
      current.pause();
      setState("paused");
      return;
    }
    await unlockForAnthem();
    if (start()) track("anthem_play", { auto: false });
  };

  const longestWord = Math.max(...anthem.title.split(" ").map((w) => w.length));
  const playing = state === "playing";

  return (
    <div className="flex h-full flex-col justify-center gap-5 px-5">
      <p className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>Your 2026 anthem</Rise>
      </p>

      <div>
        <h2
          className="font-black uppercase leading-[0.9] tracking-title"
          style={{
            fontStretch: "70%",
            wordSpacing: "0.12em",
            fontSize: fitToMeasure(Math.max(longestWord, anthem.title.length * 0.5), 0.5, "8rem"),
          }}
        >
          <Rise delay={0.25}>{anthem.title}</Rise>
        </h2>
        <p className="mt-2 text-2xl font-extrabold" style={{ fontStretch: "110%" }}>
          <Rise delay={0.4}>{anthem.artist}</Rise>
        </p>
      </div>

      <motion.p
        className="max-w-[34ch] text-lg font-semibold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        {anthem.reason}
      </motion.p>

      <motion.div
        className="flex items-center gap-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
      >
        <button
          type="button"
          onClick={onToggle}
          disabled={state === "loading" || state === "error"}
          className="pointer-events-auto grid size-14 shrink-0 place-items-center bg-current disabled:opacity-40"
          aria-label={playing ? `Pause ${anthem.title}` : `Play ${anthem.title}`}
        >
          {playing ? (
            <Pause className="size-6 text-[var(--surface-bg)]" fill="currentColor" />
          ) : (
            <Play className="size-6 translate-x-px text-[var(--surface-bg)]" fill="currentColor" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <CellBar value={elapsed} max={duration} cells={45} level={4} className="h-3" />
          <p className="mt-1.5 text-sm font-bold" aria-live="polite">
            {state === "error"
              ? "The anthem could not load."
              : state === "loading"
                ? "Loading…"
                : playing
                  ? "Playing. The story waits for the song."
                  : state === "paused"
                    ? "Paused. Tap to move on, or play to finish it."
                    : "Press play to hear it."}
          </p>
        </div>
      </motion.div>

      <p className="text-xs opacity-75">
        {ANTHEM_CREDIT}, licensed under{" "}
        <a
          href={ANTHEM_LICENSE_URL}
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto underline"
        >
          {ANTHEM_LICENSE}
        </a>
      </p>
    </div>
  );
}
