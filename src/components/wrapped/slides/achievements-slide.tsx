"use client";

import { motion } from "motion/react";

import { PixelBadge } from "@/components/ui/pixel-badge";
import { Rise } from "@/components/ui/rise";
import { EASE_SNAP } from "@/lib/motion/easing";
import type { SlideProps } from "./types";

/** Up to this many, each achievement gets a full row with room to breathe. */
const ROOMY = 6;
/** Past this, two columns of badge and title, so all of them still fit. */
const TWO_COLUMNS = 10;

/** Every achievement earned, each with a pixel mark generated from its id. */
export function AchievementsSlide({ data }: SlideProps) {
  const list = data.achievements;
  const roomy = list.length <= ROOMY;
  const twoColumns = list.length > TWO_COLUMNS;
  // Keep the whole cascade under about a second and a half, however many there are.
  const step = Math.min(0.12, 1.2 / Math.max(list.length, 1));

  return (
    <div className={`flex h-full flex-col justify-center px-5 ${roomy ? "gap-6" : "gap-4"}`}>
      <h2 className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>You unlocked</Rise>
        <Rise delay={0.18}>
          {list.length} {list.length === 1 ? "achievement" : "achievements"}
        </Rise>
      </h2>

      <ul className={twoColumns ? "grid grid-cols-2 gap-x-3 gap-y-3" : `flex flex-col ${roomy ? "gap-4" : "gap-2.5"}`}>
        {list.map((achievement, i) => (
          <motion.li
            key={achievement.id}
            className={`flex items-center ${roomy ? "gap-4" : "gap-3"}`}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 + i * step, duration: 0.5, ease: EASE_SNAP }}
          >
            <PixelBadge id={achievement.id} className={roomy ? "w-11" : twoColumns ? "w-7" : "w-8"} />
            <span className="flex min-w-0 flex-col">
              <span
                className={`font-extrabold leading-tight ${roomy ? "text-xl" : twoColumns ? "text-sm" : "text-base"}`}
                style={{ fontStretch: "88%" }}
              >
                {achievement.title}
              </span>
              {!twoColumns && (
                <span className={`opacity-80 ${roomy ? "text-sm" : "text-xs leading-snug"}`}>
                  {achievement.description}
                </span>
              )}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
