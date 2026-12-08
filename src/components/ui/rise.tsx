"use client";

import { motion } from "motion/react";

import { riseVariants } from "@/lib/motion/presets";

interface Props {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

/** One line of type rising out of its own mask. Block-level. */
export function Rise({ children, delay = 0, className, style }: Props) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] ${className ?? ""}`} style={style}>
      <motion.span className="block" variants={riseVariants} initial="hidden" animate="shown" custom={delay}>
        {children}
        {/* Lines are separate blocks: the space keeps words apart for screen readers and copy-paste. */}{" "}
      </motion.span>
    </span>
  );
}
