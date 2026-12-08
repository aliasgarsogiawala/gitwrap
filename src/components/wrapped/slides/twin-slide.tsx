"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { Suspense, use } from "react";

import { CountUp } from "@/components/ui/count-up";
import { Rise } from "@/components/ui/rise";
import { EASE_SNAP } from "@/lib/motion/easing";
import { useWrappedPlayer } from "../player-context";
import type { SlideProps } from "./types";

/**
 * Your closest match among well-known developers, on this year's public
 * activity. The pool streams in after the story starts; by the time anyone
 * gets here it has usually arrived.
 */
export function TwinSlide(props: SlideProps) {
  return (
    <Suspense fallback={<Searching />}>
      <Twin {...props} />
    </Suspense>
  );
}

function Searching() {
  return (
    <div className="flex h-full flex-col items-start justify-center gap-6 px-5">
      <div className="grid grid-cols-6 gap-[3px]" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="cell size-5 motion-safe:animate-[pulse-level_1.6s_ease-in-out_infinite]"
            style={{ animationDelay: `${(i % 6) * 90 + Math.floor(i / 6) * 40}ms` }}
          />
        ))}
      </div>
      <p className="text-headline font-extrabold tracking-tight" role="status">
        Looking for your Git twin
      </p>
    </div>
  );
}

function Twin({ data }: SlideProps) {
  const { twin } = useWrappedPlayer();
  const result = use(twin);

  if (!result?.twin) {
    return (
      <div className="flex h-full flex-col justify-center gap-4 px-5">
        <p className="text-headline font-extrabold tracking-tight">No twin this time.</p>
        <p className="text-lg">The comparison pool could not be loaded. Try again in a few minutes.</p>
      </div>
    );
  }

  const match = result.twin;

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <h2 className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>Your Git twin</Rise>
      </h2>

      <div className="flex items-end gap-0">
        <motion.div
          className="relative z-10 aspect-square w-[34cqw] max-w-44 border-4 border-[var(--surface-bg)]"
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE_SNAP, delay: 0.2 }}
        >
          <Image src={data.profile.avatarUrl} alt="You" fill sizes="11rem" className="object-cover" />
        </motion.div>
        <motion.div
          className="relative -ml-4 aspect-square w-[34cqw] max-w-44 border-4 border-[var(--surface-bg)]"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE_SNAP, delay: 0.35 }}
        >
          <Image src={match.avatarUrl} alt={match.login} fill sizes="11rem" className="object-cover" />
        </motion.div>
        <div className="ml-4 flex flex-col pb-1">
          <span className="flex items-baseline">
            <CountUp
              value={result.similarity}
              delay={0.5}
              duration={1.2}
              className="block font-black leading-[0.85] tracking-crush"
              style={{ fontStretch: "60%", fontSize: "min(22cqw, 7rem)" }}
            />
            <span className="text-3xl font-black">%</span>
          </span>
          <span className="text-sm font-bold">match</span>
        </div>
      </div>

      <div>
        <p className="text-4xl font-black tracking-tight" style={{ fontStretch: "80%" }}>
          <Rise delay={0.6}>@{match.login}</Rise>
        </p>
        <motion.p
          className="text-lg font-semibold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          {match.blurb}
        </motion.p>
      </div>

      {result.traits.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-base">
          {result.traits.map((trait, i) => (
            <motion.li
              key={trait}
              className="flex items-start gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 + i * 0.12 }}
            >
              <span className="cell mt-1.5 size-2.5 shrink-0" data-level={4} aria-hidden="true" />
              {trait}
            </motion.li>
          ))}
        </ul>
      )}

      <motion.p
        className="text-sm opacity-75"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.75 }}
        transition={{ delay: 1.6 }}
      >
        You out-contributed {result.outContributed} of the {result.poolSize} developers we compare against
        this year. Matched on public 2026 activity, just for fun.
      </motion.p>
    </div>
  );
}
