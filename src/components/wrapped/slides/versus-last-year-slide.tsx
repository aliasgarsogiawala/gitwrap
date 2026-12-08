"use client";

import { motion } from "motion/react";

import { CellBar } from "@/components/ui/cell-bar";
import { MetricNote } from "@/components/ui/metric-note";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { formatNumber, formatShortDate, plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { SlideProps } from "./types";

function changeLine(change: number | null, thisYear: number, lastYear: number): string {
  if (change === null) return lastYear === 0 && thisYear > 0 ? "From nothing to this." : "About the same as last year.";
  if (change >= 1) return "More than double. Something clicked.";
  if (change >= 0.25) return "A clear step up on last year.";
  if (change > 0.02) return "A little ahead of last year.";
  if (change >= -0.02) return "Almost exactly last year's pace.";
  if (change >= -0.25) return "A little quieter than last year.";
  return "A quieter year on the graph. It happens.";
}

/**
 * This year against the same stretch of last year (like for like, so a
 * running year is never compared with a finished one), then where the
 * current pace would land by Dec 31.
 */
export function VersusLastYearSlide({ data }: SlideProps) {
  const total = valueOf(data.contributions.total) ?? 0;
  const previous = valueOf(data.contributions.previousYear);
  const projected = data.contributions.projectedTotal;
  const projectedValue = valueOf(projected);
  const activeDays = valueOf(data.rhythm.activeDays) ?? 0;
  const longest = valueOf(data.streaks.longest)?.days ?? 0;
  const through = formatShortDate(data.period.to);

  const lastYear = previous?.samePeriodTotal ?? 0;
  const change = previous && lastYear > 0 ? total / lastYear - 1 : null;
  const headline = !previous
    ? null
    : change === null
      ? lastYear === 0 && total > 0
        ? "New"
        : "Even"
      : `${change >= 0 ? "+" : "−"}${formatNumber(Math.abs(change) * 100)}%`;
  const max = Math.max(total, lastYear, 1);

  return (
    <div className="flex h-full flex-col justify-center gap-5 px-5">
      <p className="text-xl font-extrabold">
        <Rise delay={0.1}>{previous ? `${data.period.year} vs ${previous.year}` : "On pace for"}</Rise>
      </p>

      {previous && headline ? (
        <>
          <h2
            className="font-black leading-[0.82] tracking-crush"
            style={{ fontStretch: "60%", fontSize: fitToMeasure(headline.length + 0.5, 0.42, "14rem") }}
          >
            <Rise delay={0.2}>{headline}</Rise>
          </h2>
          <p className="text-headline font-extrabold leading-none tracking-tight">
            <Rise delay={0.35}>{changeLine(change, total, lastYear)}</Rise>
          </p>

          <motion.div
            className="flex flex-col gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {[
              { label: String(data.period.year), value: total, level: 4 as const },
              { label: String(previous.year), value: lastYear, level: 2 as const },
            ].map((row) => (
              <div key={row.label} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between text-base font-bold">
                  <span>{row.label}</span>
                  <span>
                    {formatNumber(row.value)} {plural(row.value, "contribution")}
                  </span>
                </div>
                <CellBar value={row.value} max={max} cells={30} level={row.level} className="h-4" />
              </div>
            ))}
            <p className="text-sm opacity-80">Both counted from Jan 1 to {through}, so it is like for like.</p>
          </motion.div>

          <motion.ul
            className="flex flex-col gap-1 text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <li>
              Active days: {formatNumber(activeDays)} this year, {formatNumber(previous.samePeriodActiveDays)} by
              this point last year.
            </li>
            <li>
              Longest streak: {longest} {plural(longest, "day")} this year, {previous.longestStreak} in all of{" "}
              {previous.year}.
            </li>
            {projectedValue !== null && (
              <li className="font-bold">
                At this pace, {data.period.year} ends near {formatNumber(projectedValue)}
                {projectedValue > previous.total
                  ? `, past all of ${previous.year} (${formatNumber(previous.total)}).`
                  : `. All of ${previous.year} was ${formatNumber(previous.total)}.`}{" "}
                <MetricNote metric={projected} />
              </li>
            )}
          </motion.ul>
        </>
      ) : projectedValue !== null ? (
        <>
          <h2
            className="font-black leading-[0.82] tracking-crush"
            style={{
              fontStretch: "60%",
              fontSize: fitToMeasure(formatNumber(projectedValue).length + 0.5, 0.42, "14rem"),
            }}
          >
            <Rise delay={0.2}>{formatNumber(projectedValue)}</Rise>
          </h2>
          <p className="text-headline font-extrabold leading-none tracking-tight">
            <Rise delay={0.35}>contributions by Dec 31</Rise>
          </p>
          <motion.p
            className="text-lg font-semibold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {formatNumber(total)} so far, at your average of{" "}
            {formatNumber(total / data.period.daysElapsed)} a day. <MetricNote metric={projected} />
          </motion.p>
        </>
      ) : null}
    </div>
  );
}
