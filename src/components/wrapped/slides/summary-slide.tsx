"use client";

import { motion } from "motion/react";
import { Suspense, use, useState } from "react";
import Image from "next/image";

import { MetricNote } from "@/components/ui/metric-note";
import { CompareForm } from "@/components/versus/compare-form";
import { track } from "@/lib/analytics";
import { fitToMeasure } from "@/lib/design/fit";
import { CARD_SURFACES } from "@/lib/design/surfaces";
import { ANTHEMS } from "@/lib/music/anthems";
import { formatHour, formatNumber, formatPercent, plural } from "@/lib/format";
import { EASE_SNAP } from "@/lib/motion/easing";
import { valueOf } from "@/lib/wrapped/metric";
import { MONTH_NAMES } from "@/lib/wrapped/period";
import type { Metric } from "@/lib/wrapped/types";
import { useWrappedPlayer } from "../player-context";
import { ShareActions } from "../share-actions";
import type { SlideProps } from "./types";

interface Fact {
  value: string;
  label: string;
  note?: Metric<unknown>;
}

/**
 * The card people screenshot: who, what they were, the year as squares,
 * six highlights, anthem and twin. The framed card is the shareable crop;
 * colour, duel and share controls sit below it.
 */
export function SummarySlide({ data }: SlideProps) {
  const { restart, surfaceOverride, setSurfaceOverride } = useWrappedPlayer();
  const surface = surfaceOverride ?? "gum";
  const [comparing, setComparing] = useState(false);
  const { personality, profile, period } = data;
  const total = valueOf(data.contributions.total) ?? 0;
  const longest = valueOf(data.streaks.longest);
  const topLanguage = valueOf(data.languages)?.[0];
  const month = valueOf(data.rhythm.busiestMonth);
  const created = valueOf(data.repositories.createdThisYear)?.length ?? 0;
  const hours = data.rhythm.commitHours;
  const peakHour = hours.status === "sample" ? hours.value.indexOf(Math.max(...hours.value)) : null;

  const facts = [
    { value: formatNumber(total), label: plural(total, "contribution") },
    longest && { value: String(longest.days), label: "day streak" },
    topLanguage && {
      value: topLanguage.name,
      label: `${formatPercent(topLanguage.share)} of your work`,
      note: data.languages,
    },
    peakHour !== null && { value: formatHour(peakHour), label: "peak hour", note: hours },
    month && { value: MONTH_NAMES[month.month], label: "best month" },
    { value: formatNumber(created), label: `new public ${plural(created, "repo")}` },
  ].filter(Boolean) as Fact[];

  const words = personality.title.split(" ");
  const longestLine = Math.max(personality.title.length * 0.55, ...words.map((w) => w.length));

  const yearStart = new Date(Date.UTC(period.year, 0, 1)).getUTCDay();
  const squares = [
    ...Array<number | null>(yearStart).fill(null),
    ...data.contributions.calendar.map((day) => day.level),
  ];
  while (squares.length < 53 * 7) squares.push(-1);

  const anthem = ANTHEMS[personality.id];

  return (
    // The last slide scrolls on short screens instead of clipping its buttons.
    // It takes taps itself, so the story's tap-to-navigate layer is not reached here.
    <div className="pointer-events-auto flex h-full flex-col justify-between gap-4 overflow-y-auto overscroll-contain px-4 pb-5 pt-1">
      <article className="flex flex-col border-[3px] border-current">
        <header className="flex items-center gap-2.5 bg-current px-3 py-2">
          <Image src={profile.avatarUrl} alt="" width={32} height={32} className="size-8 shrink-0 object-cover" />
          <span className="min-w-0 flex-1 truncate text-base font-extrabold text-[var(--surface-bg)]">
            @{profile.login}
          </span>
          <span
            className="shrink-0 text-sm font-black uppercase text-[var(--surface-bg)]"
            style={{ fontStretch: "70%" }}
          >
            Wrapped {period.year}
          </span>
        </header>

        <div className="flex flex-col gap-3 px-3.5 pb-4 pt-3.5">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wider opacity-70">
              {period.year} personality
            </span>
            <motion.h2
              className="font-black uppercase leading-[0.9] tracking-title"
              style={{
                fontStretch: "70%",
                wordSpacing: "0.12em",
                fontSize: fitToMeasure(longestLine, 0.56, "4.5rem"),
              }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_SNAP }}
            >
              {personality.title}
            </motion.h2>
          </div>

          <div
            aria-hidden="true"
            className="grid gap-[2px]"
            style={{
              gridTemplateRows: "repeat(7, minmax(0, 1fr))",
              gridTemplateColumns: "repeat(53, minmax(0, 1fr))",
              gridAutoFlow: "column",
            }}
          >
            {squares.map((level, i) =>
              level === null ? (
                <span key={i} />
              ) : level === -1 ? (
                <span key={i} className="aspect-square rounded-[1px] border border-current opacity-20" />
              ) : (
                <span
                  key={i}
                  className="cell cell-sweep rounded-[1px]"
                  data-level={level}
                  style={{ "--col": Math.floor(i / 7) * 0.5, "--row": 0 } as React.CSSProperties}
                />
              ),
            )}
          </div>
        </div>

        {/* Hairline table: the gaps show the foreground colour between cells. */}
        <dl className="grid grid-cols-2 gap-[2px] border-y-2 border-current bg-current">
          {facts.map((fact, i) => (
            <motion.div
              key={fact.label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 + i * 0.07 }}
              className={`flex min-w-0 flex-col-reverse bg-[var(--surface-bg)] px-3.5 py-2.5 ${
                i === facts.length - 1 && facts.length % 2 === 1 ? "col-span-2" : ""
              }`}
            >
              <dt className="text-xs font-bold uppercase tracking-wide opacity-75">
                {fact.label} {fact.note && <MetricNote metric={fact.note} />}
              </dt>
              <dd className="truncate text-3xl font-black tracking-tight" style={{ fontStretch: "70%" }}>
                {fact.value}
              </dd>
            </motion.div>
          ))}
        </dl>

        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 px-3.5 py-3 text-sm">
          <dt className="text-xs font-bold uppercase tracking-wide opacity-70">Anthem</dt>
          <dd className="truncate font-bold">
            {anthem.title}, {anthem.artist}
          </dd>
          <Suspense fallback={null}>
            <TwinLine />
          </Suspense>
        </dl>
      </article>

      {comparing ? (
        <div className="flex flex-col gap-2">
          <p className="text-lg font-extrabold" style={{ fontStretch: "110%" }}>
            Who are you up against?
          </p>
          <CompareForm login={profile.login} from="summary" autoFocus />
          <button
            type="button"
            onClick={() => setComparing(false)}
            className="pointer-events-auto self-start text-sm font-bold underline underline-offset-4"
          >
            Back to sharing
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wide opacity-75">Card colour</span>
            <div className="pointer-events-auto flex items-center gap-2" role="radiogroup" aria-label="Card colour">
              {CARD_SURFACES.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={surface === option}
                  aria-label={option}
                  data-surface={option}
                  onClick={() => {
                    setSurfaceOverride(option);
                    track("card_colour", { surface: option });
                  }}
                  className={`size-7 rounded-full border-2 transition-transform ${
                    surface === option
                      ? "scale-110 border-[var(--surface-fg)] outline-2 outline-offset-2 outline-current"
                      : "border-black/25 hover:scale-105"
                  }`}
                />
              ))}
            </div>
          </div>
          <ShareActions
            login={profile.login}
            surface={surface}
            onReplay={restart}
            onCompare={() => setComparing(true)}
          />
        </div>
      )}
    </div>
  );
}

function TwinLine() {
  const { twin } = useWrappedPlayer();
  const result = use(twin);
  if (!result?.twin) return null;
  return (
    <>
      <dt className="text-xs font-bold uppercase tracking-wide opacity-70">Git twin</dt>
      <dd className="truncate font-bold">
        @{result.twin.login}, {result.similarity}% match
      </dd>
    </>
  );
}
