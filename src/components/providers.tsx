"use client";

import { MotionConfig } from "motion/react";

/** Movement is dropped for people who ask for reduced motion; opacity changes stay. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
