"use client";

import { motion } from "motion/react";

import { CountUp } from "@/components/ui/count-up";
import { Rise } from "@/components/ui/rise";
import { formatLongDate, formatNumber, plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { ContributionLevel } from "@/lib/wrapped/types";
import type { SlideProps } from "./types";

const STRIP_CELLS = 40;
const STRIP_COLUMNS = 20;

interface Part {
  label: string;
  count: number;
  level: ContributionLevel;
}

/**
 * The headline number, then what it was made of, drawn as a strip of
 * contribution squares. "Other" is the remainder GitHub counts in the
 * calendar total but not in the typed totals (mostly repositories created).
 */
export function ContributionsSlide({ data }: SlideProps) {
  const { contributions, period } = data;
  const total = valueOf(contributions.total) ?? 0;
  const privateCount = valueOf(contributions.privateCount) ?? 0;

  const typed: Part[] = [
    {
      label: plural(valueOf(contributions.commits) ?? 0, "commit"),
      count: valueOf(contributions.commits) ?? 0,
      level: 4,
    },
    {
      label: plural(valueOf(contributions.pullRequests) ?? 0, "pull request"),
      count: valueOf(contributions.pullRequests) ?? 0,
      level: 3,
    },
    {
      label: plural(valueOf(contributions.issues) ?? 0, "issue"),
      count: valueOf(contributions.issues) ?? 0,
      level: 2,
    },
    {
      label: plural(valueOf(contributions.reviews) ?? 0, "review"),
      count: valueOf(contributions.reviews) ?? 0,
      level: 2,
    },
  ];
  const typedSum = typed.reduce((sum, part) => sum + part.count, 0);
  const rest: Part[] = [
    { label: "private, undisclosed", count: privateCount, level: 1 },
    { label: "other", count: Math.max(0, total - typedSum - privateCount), level: 0 },
  ];
  const parts = [...typed, ...rest].filter((part) => part.count > 0);

  // Largest-remainder split of the strip so it always has exactly STRIP_CELLS squares.
  const raw = parts.map((part) => (total > 0 ? (part.count / total) * STRIP_CELLS : 0));
  const cells = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; cells.reduce((a, b) => a + b, 0) < STRIP_CELLS && k < order.length; k++)
    cells[order[k][1]] += 1;
  const strip = parts.flatMap((part, i) => Array<ContributionLevel>(cells[i]).fill(part.level));

  const digits = formatNumber(total).length;

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <p className="text-headline font-extrabold tracking-tight" style={{ fontStretch: "100%" }}>
        <Rise delay={0.1}>You made</Rise>
      </p>

      <CountUp
        value={total}
        delay={0.25}
        className="block font-black leading-[0.86] tracking-crush"
        style={{
          // About 0.4em per character at this width: fill the measure, cap on desktop.
          fontSize: `min(calc((100cqw - 2.5rem) / ${(Math.max(digits, 3) * 0.4).toFixed(2)}), 20rem)`,
          fontStretch: "62%",
        }}
      />

      <p className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.4}>{plural(total, "contribution")}</Rise>
      </p>
      <motion.p
        className="max-w-[36ch] text-base"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        between {formatLongDate(period.from)} and {formatLongDate(period.to)}.
      </motion.p>

      <div className="mt-4 flex flex-col gap-4">
        <div
          className="grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${STRIP_COLUMNS}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {strip.map((level, i) => (
            <span
              key={i}
              className="cell cell-sweep"
              data-level={level}
              style={{ "--col": (i % STRIP_COLUMNS) + 20 } as React.CSSProperties}
            />
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          {parts.map((part) => (
            <li key={part.label} className="flex items-center gap-2">
              <span className="cell size-3" data-level={part.level} aria-hidden="true" />
              {formatNumber(part.count)} {part.label}
            </li>
          ))}
        </ul>
        {privateCount > 0 && (
          <p className="max-w-[48ch] text-sm opacity-75">
            GitHub counts {formatNumber(privateCount)} private {plural(privateCount, "contribution")} here
            without saying what they were, so they stay a number.
          </p>
        )}
      </div>
    </div>
  );
}
