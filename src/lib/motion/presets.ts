import type { Variants } from "motion/react";

import { EASE_SNAP } from "./easing";

/** Whole-slide enter/exit. Slides cut fast; their contents do the performing. */
export const slideVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

/** A line of type rising out of an overflow-hidden mask. */
export const riseVariants: Variants = {
  hidden: { y: "105%" },
  shown: (delay: number = 0) => ({
    y: "0%",
    transition: { duration: 0.8, ease: EASE_SNAP, delay },
  }),
};
