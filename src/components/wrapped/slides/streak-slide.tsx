"use client";

import { motion } from "motion/react";

import { CountUp } from "@/components/ui/count-up";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { formatShortDate, plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { SlideProps } from "./types";

const MAX_CELLS = 140;

function streakLine(days: number): string {
  if (days >= 100) return "That is not a streak. That is a lifestyle.";
  if (days >= 30) return "More than a month without missing a single day.";
  if (days >= 14) return "Two weeks straight, at least.";
  if (days >= 7) return "A full week without a gap.";
  return "Short, sharp, and yours.";
}

/** The longest run, drawn one square per day, then what came after it. */
export function StreakSlide({ data }: SlideProps) {
  const longest = valueOf(data.streaks.longest);
  const current = valueOf(data.streaks.current);
  const gap = valueOf(data.rhythm.longestBreak);
  if (!longest) return null;

  const shown = Math.min(longest.days, MAX_CELLS);
  const columns = shown <= 30 ? 10 : shown <= 70 ? 14 : 20;
  const stillGoing = current && current.start === longest.start;

  return (
    <div className="flex h-full flex-col justify-center gap-5 px-5">
      <p className="text-xl font-extrabold">
        <Rise delay={0.1}>Longest streak</Rise>
      </p>

      <div className="flex items-end gap-3">
        <CountUp
          value={longest.days}
          delay={0.2}
          duration={1.2}
          className="block font-black leading-[0.82] tracking-crush"
          style={{
            fontStretch: "60%",
            fontSize: fitToMeasure(String(longest.days).length + 1.5, 0.42, "16rem"),
          }}
        />
        <span className="pb-[0.4em] text-headline font-extrabold leading-none tracking-tight">
          <Rise delay={0.35}>{plural(longest.days, "day")}</Rise>
          <Rise delay={0.42}>in a row</Rise>
        </span>
      </div>

      <div
        aria-hidden="true"
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: shown }, (_, i) => (
          <span
            key={i}
            className="cell cell-sweep"
            data-level={4}
            style={{ "--col": 15 + i * 0.6, "--row": 0 } as React.CSSProperties}
          />
        ))}
      </div>

      <motion.div
        className="flex flex-col gap-2 text-base"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <p className="text-lg font-bold">
          {formatShortDate(longest.start)} to {formatShortDate(longest.end)}. {streakLine(longest.days)}
        </p>
        {longest.days > MAX_CELLS && (
          <p className="opacity-75">The squares above stop at {MAX_CELLS}. You did not.</p>
        )}
        {stillGoing ? (
          <p>And it is still going.</p>
        ) : current && current.days >= 2 ? (
          <p>
            One running right now: {current.days} {plural(current.days, "day")} and counting.
          </p>
        ) : null}
        {gap && gap.days >= 3 && (
          <p className="opacity-80">
            Longest break: {gap.days} days, {formatShortDate(gap.start)} to {formatShortDate(gap.end)}. Then
            you came back.
          </p>
        )}
      </motion.div>
    </div>
  );
}
