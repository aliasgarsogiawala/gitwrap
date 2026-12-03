"use client";

import { motion } from "motion/react";

import { CellBar } from "@/components/ui/cell-bar";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { formatNumber, formatPercent } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import { WEEKDAY_NAMES } from "@/lib/wrapped/period";
import type { SlideProps } from "./types";

/** Monday first, the way most people think about a week. */
const ORDER = [1, 2, 3, 4, 5, 6, 0];

function weekendLine(share: number): string {
  if (share >= 0.4) return "Rest days are a rumour, apparently.";
  if (share <= 0.1) return "You actually log off at the weekend. Respect.";
  return "A healthy split, mostly.";
}

export function WeekdaysSlide({ data }: SlideProps) {
  const totals = valueOf(data.rhythm.weekdayTotals);
  const weekend = valueOf(data.rhythm.weekendShare);
  if (!totals) return null;

  const max = Math.max(...totals);
  const peak = totals.indexOf(max);
  const name = WEEKDAY_NAMES[peak];

  return (
    <div className="flex h-full flex-col justify-center gap-7 px-5">
      <h2 className="font-black tracking-crush">
        <Rise delay={0.1}>
          <span className="block text-headline tracking-tight">You are a</span>
        </Rise>
        <Rise delay={0.2}>
          <span
            className="block leading-[0.85]"
            style={{ fontStretch: "58%", fontSize: fitToMeasure(name.length, 0.44, "11rem") }}
          >
            {name}
          </span>
        </Rise>
        <Rise delay={0.3}>
          <span className="block text-headline tracking-tight">person.</span>
        </Rise>
      </h2>

      <dl className="flex flex-col gap-2">
        {ORDER.map((day, row) => (
          <div key={day} className="grid grid-cols-[2.6rem_1fr_3.5rem] items-center gap-3">
            <dt className={`text-sm font-bold ${day === peak ? "" : "opacity-60"}`}>
              {WEEKDAY_NAMES[day].slice(0, 3)}
            </dt>
            <CellBar
              value={totals[day]}
              max={max}
              cells={16}
              level={day === peak ? 4 : 2}
              delay={12 + row * 2}
            />
            <dd className="text-right text-sm font-semibold tabular-nums">{formatNumber(totals[day])}</dd>
          </div>
        ))}
      </dl>

      {weekend !== null && (
        <motion.p
          className="text-lg font-bold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          Weekends: {formatPercent(weekend)} of your year. {weekendLine(weekend)}
        </motion.p>
      )}
    </div>
  );
}
