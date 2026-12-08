"use client";

import { Check, Pause, Play, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Wordmark } from "@/components/ui/wordmark";
import { track } from "@/lib/analytics";
import { formatShortDate } from "@/lib/format";
import { unlockAudio } from "@/lib/music/audio-context";
import { composeSong } from "@/lib/music/composer";
import { Soundtrack } from "@/lib/music/engine";
import { shareLink } from "@/lib/share/share-link";
import { songPath, wrappedPath } from "@/lib/share/urls";
import type { ContributionDay, WrappedData } from "@/lib/wrapped/types";

/** Day of the week → sixteenth within the bar. Must match the composer. */
const DAY_STEPS = [0, 2, 4, 6, 8, 10, 12];

/**
 * The year as a song you can send to someone. The graph is the score: one
 * column per bar, and each square lights as its note plays. Audio needs a
 * tap, so nothing plays until Play is pressed.
 */
export function SongPlayer({ data }: { data: WrappedData }) {
  const song = useMemo(() => composeSong(data.contributions.calendar, data.personality.id), [data]);
  // Weeks grouped exactly as the composer groups them: bar i = week i.
  const weeks = useMemo(() => {
    const grouped: ContributionDay[][] = [];
    for (const day of data.contributions.calendar) {
      if (grouped.length === 0 || day.weekday === 0) grouped.push([]);
      grouped[grouped.length - 1].push(day);
    }
    return grouped;
  }, [data]);

  const engine = useRef<Soundtrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<{ bar: number; step: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const { preset } = song;

  async function toggle() {
    unlockAudio();
    if (engine.current?.playing) {
      engine.current.stop();
      setPlaying(false);
      setPosition(null);
      return;
    }
    engine.current ??= new Soundtrack(song);
    const started = await engine.current.start();
    setPlaying(started);
    if (started) track("song_play", { from: "song_page" });
  }

  // Follow the audio clock; only re-render when the step changes.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = "";
    const tick = () => {
      const now = engine.current?.now() ?? null;
      const key = now ? `${now.bar}:${now.step}` : "";
      if (key !== last) {
        last = key;
        setPosition(now);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onVisibility = () => {
      if (!document.hidden) return;
      engine.current?.stop();
      setPlaying(false);
      setPosition(null);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [playing]);

  useEffect(() => () => engine.current?.dispose(), []);

  async function share() {
    const method = await shareLink(songPath(data.profile.login), `${data.profile.login}'s 2026, as a song`);
    if (!method) return;
    track("share", { what: "song", method });
    if (method === "copy") {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const currentWeek = position ? weeks[position.bar] : null;
  const leadIn = weeks[0] ? weeks[0][0].weekday : 0;

  return (
    <main data-surface="ink" className="flex min-h-dvh flex-col gap-8 px-5 pb-10 pt-5 sm:px-10">
      <header className="flex items-center justify-between">
        <Wordmark />
        <Link href={wrappedPath(data.profile.login)} className="text-sm font-bold underline underline-offset-4">
          Watch the story
        </Link>
      </header>

      <section className="flex flex-col gap-3">
        <p className="text-xl font-extrabold">@{data.profile.login}&apos;s {data.period.year}, played</p>
        <h1
          className="font-black uppercase leading-[0.9] tracking-title text-mint"
          style={{ fontStretch: "70%", fontSize: "min(17vw, 9rem)" }}
        >
          {preset.genre}
        </h1>
        <p className="text-lg font-semibold">
          {preset.bpm} bpm in {preset.keyName}, picked for {data.personality.title}. One bar per week, one note
          per active day, higher for busier days. Quiet weeks are quiet.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <div
          role="img"
          aria-label={`Contribution graph for ${data.period.year}, lit up as the song plays`}
          className="grid gap-[2px] sm:gap-[3px]"
          style={{
            gridTemplateRows: "repeat(7, minmax(0, 1fr))",
            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
            gridAutoFlow: "column",
          }}
        >
          {Array.from({ length: leadIn }, (_, i) => (
            <span key={`lead-${i}`} />
          ))}
          {weeks.flatMap((week, w) =>
            week.map((day) => {
              const inBar = position?.bar === w;
              const step = DAY_STEPS[day.weekday];
              const lit = inBar && day.level > 0 && position.step >= step && position.step < step + 2;
              return (
                <span
                  key={day.date}
                  className="cell rounded-[1px] transition-[transform,opacity] duration-100"
                  data-level={lit ? 4 : day.level}
                  style={{
                    opacity: position && !inBar ? 0.55 : 1,
                    transform: lit ? "scale(1.45)" : undefined,
                    outline: inBar ? "1px solid var(--surface-fg)" : undefined,
                  }}
                />
              );
            }),
          )}
        </div>
        <p className="min-h-6 text-base font-bold" aria-live="off">
          {currentWeek
            ? `Week ${position!.bar + 1} of ${weeks.length}, from ${formatShortDate(currentWeek[0].date)}`
            : `${weeks.length} weeks, about ${Math.round((weeks.length * 16 * 60) / preset.bpm / 4)} seconds a loop`}
        </p>
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-3 bg-mint px-7 py-4 text-xl font-extrabold text-ink transition-transform active:scale-[0.97]"
        >
          {playing ? <Pause className="size-6" fill="currentColor" aria-hidden /> : <Play className="size-6" fill="currentColor" aria-hidden />}
          {playing ? "Pause" : "Play the year"}
        </button>
        <button
          type="button"
          onClick={share}
          className="flex items-center gap-2 border-2 border-current px-5 py-4 text-lg font-bold"
        >
          {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
          {copied ? "Link copied" : "Share the song"}
        </button>
      </section>

      <p className="mt-auto text-sm opacity-70">
        Generated in your browser from the public contribution graph. No recordings, nothing uploaded.
      </p>
    </main>
  );
}
