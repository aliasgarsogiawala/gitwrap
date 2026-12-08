"use client";

import { motion } from "motion/react";

import { Rise } from "@/components/ui/rise";
import { formatLongDate, formatNumber, plural } from "@/lib/format";
import { EASE_SNAP } from "@/lib/motion/easing";
import { valueOf } from "@/lib/wrapped/metric";
import type { DayCount } from "@/lib/wrapped/types";
import type { SlideProps } from "./types";

const DAY_MS = 86_400_000;

function biggestDayLine(count: number): string {
  if (count >= 100) return "Triple digits in one day.";
  if (count >= 40) return "Whatever happened that day, it was a lot.";
  if (count >= 15) return "A proper heads-down day.";
  return "Your busiest single day.";
}

/** Three dates that bookend the year: where it started, where it peaked, where it is now. */
export function FirstsSlide({ data }: SlideProps) {
  const first = valueOf(data.rhythm.firstContribution);
  const biggest = valueOf(data.rhythm.busiestDay);
  const latest = valueOf(data.rhythm.lastContribution);
  if (!first || !biggest || !latest) return null;

  const yearStart = Date.UTC(data.period.year, 0, 1);
  const dayOfYear = (day: DayCount) => Math.round((Date.parse(`${day.date}T00:00:00Z`) - yearStart) / DAY_MS) + 1;
  const firstDay = dayOfYear(first);

  const rows = [
    {
      label: "First contribution",
      day: first,
      note:
        firstDay === 1
          ? "Day one. No warm-up."
          : `Day ${firstDay} of the year, with ${formatNumber(first.count)} ${plural(first.count, "contribution")}.`,
    },
    {
      label: "Biggest day",
      day: biggest,
      note: `${formatNumber(biggest.count)} ${plural(biggest.count, "contribution")}. ${biggestDayLine(biggest.count)}`,
    },
    {
      label: data.period.isPartial ? "Most recent" : "Last of the year",
      day: latest,
      note: `${formatNumber(latest.count)} ${plural(latest.count, "contribution")}.`,
    },
  ];

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <p className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>Firsts and bests</Rise>
      </p>

      <ol className="flex flex-col gap-5">
        {rows.map((row, i) => (
          <motion.li
            key={row.label}
            className="flex gap-4"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.25, duration: 0.6, ease: EASE_SNAP }}
          >
            <span className="cell mt-1 size-5 shrink-0" data-level={i === 1 ? 4 : 2} aria-hidden="true" />
            <span className="flex flex-col">
              <span className="text-sm font-bold uppercase tracking-wide opacity-80">{row.label}</span>
              <span
                className="font-black leading-[0.95] tracking-tight"
                style={{ fontStretch: "70%", fontSize: "min(13cqw, 4.5rem)" }}
              >
                {formatLongDate(row.day.date)}
              </span>
              <span className="text-base font-semibold">{row.note}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
