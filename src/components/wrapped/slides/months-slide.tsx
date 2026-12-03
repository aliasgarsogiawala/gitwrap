"use client";

import { motion } from "motion/react";

import { CellBar } from "@/components/ui/cell-bar";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { formatNumber, formatShortDate, plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import { MONTH_NAMES } from "@/lib/wrapped/period";
import type { SlideProps } from "./types";

const DAY_MS = 86_400_000;

/** Busiest month as a skyline of twelve columns, plus the biggest week. */
export function MonthsSlide({ data }: SlideProps) {
  const months = valueOf(data.rhythm.monthTotals);
  const peak = valueOf(data.rhythm.busiestMonth);
  const week = valueOf(data.rhythm.busiestWeek);
  if (!months || !peak) return null;

  const elapsed = new Date(data.period.to).getUTCMonth() + 1;
  const name = MONTH_NAMES[peak.month];
  // A month still in progress is not "quiet", just unfinished.
  const complete = data.period.isPartial ? elapsed - 1 : elapsed;
  const past = months.slice(0, complete);
  const quietest = past.indexOf(Math.min(...past));
  const weekEndIso = week
    ? new Date(Math.min(Date.parse(`${week.date}T00:00:00Z`) + 6 * DAY_MS, Date.parse(data.period.to)))
        .toISOString()
        .slice(0, 10)
    : null;

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <h2 className="font-black tracking-crush">
        <Rise delay={0.1}>
          <span
            className="block leading-[0.85] text-sun"
            style={{ fontStretch: "58%", fontSize: fitToMeasure(name.length, 0.44, "11rem") }}
          >
            {name}
          </span>
        </Rise>
        <Rise delay={0.25}>
          <span className="block text-headline tracking-tight">was your month.</span>
        </Rise>
      </h2>

      <div className="grid grid-cols-12 items-end gap-[5px]">
        {months.map((count, i) => (
          <div key={i} className="flex flex-col items-stretch gap-1.5">
            {i < elapsed ? (
              <CellBar
                value={count}
                max={peak.count}
                cells={10}
                direction="column"
                level={i === peak.month ? 4 : 2}
                delay={10 + i * 2}
              />
            ) : (
              <span className="flex flex-col gap-[2px]" aria-hidden="true">
                {Array.from({ length: 10 }, (_, k) => (
                  <span key={k} className="aspect-square rounded-[2px] border border-current opacity-20" />
                ))}
              </span>
            )}
            <span className={`text-center text-xs font-bold ${i === peak.month ? "" : "opacity-60"}`}>
              {MONTH_NAMES[i][0]}
            </span>
          </div>
        ))}
      </div>

      <motion.div
        className="flex flex-col gap-2 text-base"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
      >
        <p className="text-lg font-bold">
          {formatNumber(peak.count)} {plural(peak.count, "contribution")} in {name}.
        </p>
        {week && weekEndIso && (
          <p>
            Biggest week: {formatShortDate(week.date)} to {formatShortDate(weekEndIso)}, with{" "}
            {formatNumber(week.count)}.
          </p>
        )}
        {past.length > 1 && quietest !== peak.month && (
          <p className="opacity-75">
            Quietest: {MONTH_NAMES[quietest]}, with {formatNumber(past[quietest])}.
          </p>
        )}
      </motion.div>
    </div>
  );
}
