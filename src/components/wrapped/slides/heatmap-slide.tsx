"use client";

import { motion } from "motion/react";

import { Rise } from "@/components/ui/rise";
import { formatNumber, formatShortDate, plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { ContributionDay } from "@/lib/wrapped/types";
import type { SlideProps } from "./types";

const WEEKS = 53;
const DAY_MS = 86_400_000;

type Square =
  | { kind: "pad" }
  | { kind: "day"; day: ContributionDay; streak: boolean; peak: boolean }
  | { kind: "future" };

/** The whole year as squares, week by week, Jan 1 sitting on its real weekday. */
function buildSquares(data: SlideProps["data"]): Square[] {
  const { calendar } = data.contributions;
  const longest = valueOf(data.streaks.longest);
  const peak = valueOf(data.rhythm.busiestDay);
  const yearStart = Date.UTC(data.period.year, 0, 1);
  const offset = new Date(yearStart).getUTCDay();
  const daysInYear = (Date.UTC(data.period.year + 1, 0, 1) - yearStart) / DAY_MS;

  const squares: Square[] = Array.from({ length: offset }, () => ({ kind: "pad" }) as const);
  for (let i = 0; i < daysInYear; i++) {
    const day = calendar[i];
    if (!day) {
      squares.push({ kind: "future" });
      continue;
    }
    const inStreak = !!longest && day.date >= longest.start && day.date <= longest.end;
    squares.push({ kind: "day", day, streak: inStreak, peak: peak?.date === day.date });
  }
  while (squares.length < WEEKS * 7) squares.push({ kind: "pad" });
  return squares;
}

/**
 * The year as a tall tower, one row per week, beside the copy. Slides are
 * portrait compositions (the player frames them 9:16 on wide screens).
 */
export function HeatmapSlide({ data }: SlideProps) {
  const squares = buildSquares(data);
  const longest = valueOf(data.streaks.longest);
  const peak = valueOf(data.rhythm.busiestDay);
  const active = valueOf(data.rhythm.activeDays) ?? 0;

  return (
    <div className="grid h-full grid-cols-[auto_1fr] gap-6 px-5 py-2">
      <div
        aria-hidden="true"
        className="grid h-full min-h-0 grid-flow-row grid-cols-[repeat(7,minmax(0,1fr))] grid-rows-[repeat(53,minmax(0,1fr))] gap-[2px] [aspect-ratio:7/53]"
      >
        {squares.map((square, i) => {
          const week = Math.floor(i / 7);
          const style = { "--col": week, "--row": 0 } as React.CSSProperties;
          if (square.kind === "pad") return <span key={i} />;
          if (square.kind === "future") {
            return <span key={i} className="rounded-[2px] border border-current opacity-15" />;
          }
          return (
            <span
              key={i}
              className={`cell cell-sweep ${square.streak ? "outline-2 -outline-offset-1 outline-sun" : ""} ${square.peak ? "outline-2 outline-offset-1 outline-lilac" : ""}`}
              data-level={square.day.level}
              style={style}
            />
          );
        })}
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-6">
        <h2 className="text-headline font-extrabold tracking-tight" style={{ fontStretch: "86%" }}>
          <Rise delay={0.2}>Every square</Rise>
          <Rise delay={0.3}>of it.</Rise>
        </h2>

        <motion.dl
          className="grid gap-5 text-base"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.5 }}
        >
          <div>
            <dt className="opacity-70">Active days</dt>
            <dd className="text-3xl font-extrabold">
              {active} <span className="text-lg font-semibold opacity-70">of {data.period.daysElapsed}</span>
            </dd>
          </div>
          {longest && (
            <div>
              <dt className="flex items-center gap-2 opacity-70">
                <span
                  className="size-3 rounded-[2px] outline-2 -outline-offset-1 outline-sun"
                  aria-hidden="true"
                />
                Longest streak
              </dt>
              <dd className="text-3xl font-extrabold">
                {longest.days} {plural(longest.days, "day")}
              </dd>
              <dd className="text-sm opacity-70">
                {formatShortDate(longest.start)} to {formatShortDate(longest.end)}
              </dd>
            </div>
          )}
          {peak && (
            <div>
              <dt className="flex items-center gap-2 opacity-70">
                <span className="size-3 rounded-[2px] outline-2 outline-lilac" aria-hidden="true" />
                Busiest day
              </dt>
              <dd className="text-3xl font-extrabold">{formatShortDate(peak.date)}</dd>
              <dd className="text-sm opacity-70">
                {formatNumber(peak.count)} {plural(peak.count, "contribution")}
              </dd>
            </div>
          )}
        </motion.dl>
      </div>
    </div>
  );
}
