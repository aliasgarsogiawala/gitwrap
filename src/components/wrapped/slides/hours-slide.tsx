"use client";

import { motion } from "motion/react";

import { CellBar } from "@/components/ui/cell-bar";
import { MetricNote } from "@/components/ui/metric-note";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { formatHour, formatPercent } from "@/lib/format";
import type { SlideProps } from "./types";

function hourLine(hour: number): string {
  if (hour <= 4) return "The house was asleep. You were not.";
  if (hour <= 8) return "Up before the standup. Before everyone, really.";
  if (hour <= 11) return "A morning person, fuelled by something.";
  if (hour <= 17) return "Afternoons are when it clicks.";
  if (hour <= 21) return "The after-hours shift.";
  return "Late nights, good commits.";
}

/** Commit hours from a labelled sample, in the author's own timezone. */
export function HoursSlide({ data }: SlideProps) {
  const metric = data.rhythm.commitHours;
  if (metric.status !== "sample") return null;

  const hours = metric.value;
  const max = Math.max(...hours);
  const peak = hours.indexOf(max);
  const late = (hours.slice(0, 4).reduce((a, b) => a + b, 0) + hours[23]) / metric.sampleSize;
  const label = formatHour(peak);

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <h2 className="font-black tracking-crush">
        <Rise delay={0.1}>
          <span className="block text-headline tracking-tight">Your peak hour</span>
        </Rise>
        <Rise delay={0.2}>
          <span
            className="block leading-[0.85]"
            style={{ fontStretch: "58%", fontSize: fitToMeasure(label.length + 1, 0.44, "12rem") }}
          >
            {label}
          </span>
        </Rise>
      </h2>

      <div>
        <div className="grid grid-cols-24 items-end gap-[3px]">
          {hours.map((count, hour) => (
            <CellBar
              key={hour}
              value={count}
              max={max}
              cells={10}
              direction="column"
              level={hour === peak ? 4 : 2}
              delay={10 + hour}
              showEmpty={false}
            />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-4 text-xs font-bold opacity-70">
          <span>12am</span>
          <span>6am</span>
          <span>noon</span>
          <span>6pm</span>
        </div>
      </div>

      <motion.div
        className="flex flex-col gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
      >
        <p className="text-lg font-bold">{hourLine(peak)}</p>
        <p className="text-base">Between 11pm and 4am: {formatPercent(late)} of your commits.</p>
        <p className="text-sm opacity-75">
          From {metric.sampleSize} sampled commits. <MetricNote metric={metric} />
        </p>
      </motion.div>
    </div>
  );
}
