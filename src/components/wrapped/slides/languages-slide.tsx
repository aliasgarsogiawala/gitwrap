"use client";

import { motion } from "motion/react";

import { CellBar } from "@/components/ui/cell-bar";
import { MetricNote } from "@/components/ui/metric-note";
import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { formatPercent } from "@/lib/format";
import type { LanguageShare } from "@/lib/wrapped/types";
import type { SlideProps } from "./types";

function languageLine(list: LanguageShare[]): string {
  const [top, second] = list;
  const meaningful = list.filter((l) => l.share >= 0.05).length;
  if (top.share >= 0.7) return "One language. Total commitment.";
  if (meaningful >= 4) return "A polyglot year.";
  return second ? `A ${top.name} year, with a side of ${second.name}.` : `A ${top.name} year.`;
}

/** A typographic ranking: each language set smaller than the one above. */
export function LanguagesSlide({ data }: SlideProps) {
  if (data.languages.status !== "estimate" && data.languages.status !== "exact") return null;
  // Anything under 1% would read as "0%": leave it out of the ranking.
  const list = data.languages.value.filter((l, i) => i === 0 || l.share >= 0.01).slice(0, 5);
  const [top, ...rest] = list;

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <p className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>You mostly wrote</Rise>
      </p>

      <div className="flex flex-col gap-1">
        <Rise delay={0.2}>
          <span
            className="block font-black leading-[0.86] tracking-crush"
            style={{ fontStretch: "58%", fontSize: fitToMeasure(top.name.length, 0.44, "9rem") }}
          >
            {top.name}
          </span>
        </Rise>
        <div className="flex items-center gap-3">
          <CellBar value={top.share} max={1} cells={20} level={4} delay={12} className="flex-1" />
          <span className="w-12 text-right text-lg font-black tabular-nums">{formatPercent(top.share)}</span>
        </div>
      </div>

      <ol className="flex flex-col gap-3">
        {rest.map((language, i) => (
          <motion.li
            key={language.name}
            className="flex flex-col gap-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.12 }}
          >
            <span
              className="flex items-center gap-2 font-extrabold"
              style={{ fontSize: `${1.6 - i * 0.2}rem`, fontStretch: "80%" }}
            >
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-[2px]"
                style={{ background: language.color ?? "currentColor" }}
              />
              {language.name}
            </span>
            <span className="flex items-center gap-3">
              <CellBar
                value={language.share}
                max={1}
                cells={20}
                level={2}
                delay={16 + i * 3}
                className="flex-1"
              />
              <span className="w-12 text-right text-sm font-bold tabular-nums">
                {formatPercent(language.share)}
              </span>
            </span>
          </motion.li>
        ))}
      </ol>

      <motion.p
        className="text-base font-bold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        {languageLine(list)} <MetricNote metric={data.languages} />
      </motion.p>
    </div>
  );
}
