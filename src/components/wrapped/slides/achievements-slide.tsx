"use client";

import { motion } from "motion/react";

import { PixelBadge } from "@/components/ui/pixel-badge";
import { Rise } from "@/components/ui/rise";
import { EASE_SNAP } from "@/lib/motion/easing";
import type { SlideProps } from "./types";

const SHOWN = 6;

/** Each achievement gets a pixel mark generated from its id. */
export function AchievementsSlide({ data }: SlideProps) {
  const list = data.achievements;
  const shown = list.slice(0, SHOWN);

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <h2 className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>You unlocked</Rise>
        <Rise delay={0.18}>
          {list.length} {list.length === 1 ? "thing" : "things"}
        </Rise>
      </h2>

      <ul className="flex flex-col gap-4">
        {shown.map((achievement, i) => (
          <motion.li
            key={achievement.id}
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 + i * 0.12, duration: 0.5, ease: EASE_SNAP }}
          >
            <PixelBadge id={achievement.id} className="w-11" />
            <span className="flex min-w-0 flex-col">
              <span className="text-xl font-extrabold leading-tight" style={{ fontStretch: "88%" }}>
                {achievement.title}
              </span>
              <span className="text-sm opacity-80">{achievement.description}</span>
            </span>
          </motion.li>
        ))}
      </ul>

      {list.length > SHOWN && <p className="text-sm font-bold opacity-75">And {list.length - SHOWN} more.</p>}
    </div>
  );
}
