"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { composeSong } from "@/lib/music/composer";
import { rememberSound, soundMuted, unlockAudio } from "@/lib/music/audio-context";
import { Soundtrack } from "@/lib/music/engine";
import type { WrappedData } from "@/lib/wrapped/types";

/**
 * The year's soundtrack: composed from the calendar, styled by personality.
 * Starts with the story when the landing page's Play click unlocked audio,
 * otherwise on the first tap; an explicit mute is remembered for the
 * session. Pauses while the tab is hidden.
 */
export function useSoundtrack(data: WrappedData) {
  const song = useMemo(() => composeSong(data.contributions.calendar, data.personality.id), [data]);
  const engine = useRef<Soundtrack | null>(null);
  const [playing, setPlaying] = useState(false);

  const start = useCallback(() => {
    engine.current ??= new Soundtrack(song);
    const current = engine.current;
    // Reflect what the engine is actually doing, whichever start finished last.
    void current.start().then(() => setPlaying(current.playing));
  }, [song]);

  const toggle = useCallback(() => {
    unlockAudio();
    if (engine.current?.playing) {
      engine.current.stop();
      setPlaying(false);
      rememberSound(false);
    } else {
      rememberSound(true);
      start();
    }
  }, [start]);

  /**
   * Plays unless the person muted it this session. Only sounds if audio is
   * already unlocked or this runs inside a gesture; otherwise it is a no-op.
   */
  const autoStart = useCallback(() => {
    if (soundMuted() || engine.current?.playing) return;
    start();
  }, [start]);

  const stop = useCallback(() => {
    engine.current?.stop();
    setPlaying(false);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) engine.current?.stop();
      else if (playing) start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing, start]);

  useEffect(() => () => engine.current?.dispose(), []);

  return useMemo(
    () => ({
      playing,
      toggle,
      stop,
      autoStart,
      genre: song.preset.genre,
      bpm: song.preset.bpm,
      keyName: song.preset.keyName,
    }),
    [playing, toggle, stop, autoStart, song],
  );
}
