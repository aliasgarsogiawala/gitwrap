"use client";

import { motion } from "motion/react";
import Image from "next/image";

import { Rise } from "@/components/ui/rise";
import { formatLongDate, ordinal, yearsBetween } from "@/lib/format";
import { EASE_SNAP } from "@/lib/motion/easing";
import { useWrappedPlayer } from "../player-context";
import type { SlideProps } from "./types";

export function IntroSlide({ data }: SlideProps) {
  const { profile, period } = data;
  const { sound } = useWrappedPlayer();
  const firstName = profile.name?.trim().split(/\s+/)[0] || profile.login;
  // Joined in March 2019 and it is December 2026: this is their 8th year.
  const onGitHub = yearsBetween(profile.createdAt, period.to) + 1;

  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden px-5 pb-0 pt-4">
      <motion.div
        className="relative aspect-square w-[46cqw] max-w-[20rem]"
        initial={{ clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration: 0.9, ease: EASE_SNAP, delay: 0.1 }}
      >
        <Image src={profile.avatarUrl} alt="" fill sizes="20rem" className="object-cover" preload />
      </motion.div>

      <div className="flex flex-col gap-4">
        <h2 className="text-headline font-extrabold tracking-tight" style={{ fontStretch: "92%" }}>
          <Rise delay={0.25}>Hey {firstName}.</Rise>
          <Rise delay={0.35}>This was your year</Rise>
          <Rise delay={0.45}>on GitHub.</Rise>
        </h2>
        <motion.p
          className="max-w-[32ch] text-base opacity-80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 0.8 }}
        >
          {formatLongDate(period.from)} to {formatLongDate(period.to)}
          {period.isPartial ? ", and the year is not over yet." : "."} Your {ordinal(onGitHub)} year on
          GitHub.
        </motion.p>
        {!sound.playing && (
          <button
            type="button"
            onClick={sound.toggle}
            className="pointer-events-auto self-start border-2 border-current px-3 py-2 text-sm font-bold"
          >
            Turn the sound on. Your year has a soundtrack.
          </button>
        )}
      </div>

      {/* The year, cropped by the bottom edge of the screen. */}
      <Rise delay={0.15} className="-mb-[0.18em] mt-6">
        <span
          aria-hidden="true"
          className="block font-black leading-[0.8] tracking-crush text-sun"
          style={{ fontStretch: "58%", fontSize: "min(calc((100cqw - 2.5rem) / 1.95), 34rem)" }}
        >
          {period.year}
        </span>
      </Rise>
    </div>
  );
}
