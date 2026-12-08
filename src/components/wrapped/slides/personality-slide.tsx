"use client";

import { motion } from "motion/react";

import { Rise } from "@/components/ui/rise";
import { fitToMeasure } from "@/lib/design/fit";
import { EASE_SNAP } from "@/lib/motion/easing";
import { useWrappedPlayer } from "../player-context";
import type { SlideProps } from "./types";

/** The reveal. A beat of suspense, then the title word by word in gum. */
export function PersonalitySlide({ data }: SlideProps) {
  const { personality } = data;
  const { sound } = useWrappedPlayer();
  const words = personality.title.split(" ");
  const longestWord = Math.max(...words.map((w) => w.length));

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <motion.p
        className="text-xl font-bold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        Based on everything so far, you are
      </motion.p>

      <h2
        className="font-black uppercase leading-[0.86] tracking-crush text-gum"
        style={{ fontStretch: "60%", fontSize: fitToMeasure(longestWord, 0.45, "8rem") }}
      >
        {words.map((word, i) => (
          <Rise key={i} delay={0.9 + i * 0.14}>
            {word}
          </Rise>
        ))}
      </h2>

      <motion.div
        className="flex flex-col gap-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.6, ease: EASE_SNAP }}
      >
        <p className="text-xl font-semibold">{personality.tagline}</p>
        {personality.evidence.length > 0 && (
          <ul className="flex flex-col gap-1 text-base">
            {personality.evidence.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <span className="cell size-2.5" data-level={4} aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm">
          {sound.playing ? "That track you are hearing" : "Your soundtrack"} is {sound.genre} at {sound.bpm}{" "}
          bpm in {sound.keyName}, played from your contribution graph: one bar per week, one note per active
          day.
        </p>
        {personality.alsoFits.length > 0 && (
          <p className="text-sm opacity-70">
            Also a bit of: {personality.alsoFits.map((fit) => fit.title.replace(/^The /, "")).join(", ")}.
          </p>
        )}
      </motion.div>
    </div>
  );
}
