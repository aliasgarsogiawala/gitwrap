"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";

import { formatNumber } from "@/lib/format";
import { EASE_SNAP } from "@/lib/motion/easing";
import { usePrefersReducedMotion } from "@/lib/motion/use-reduced-motion";

interface Props {
  value: number;
  /** Seconds. */
  duration?: number;
  delay?: number;
  /** Width the number starts at while counting; it settles at its CSS width. */
  fromStretch?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Counts up to `value` while the digits widen from `fromStretch` to the
 * element's own font-stretch. The final number is in the server HTML, so
 * screenshots, no-JS and reduced-motion all show the real figure.
 */
export function CountUp({ value, duration = 1.6, delay = 0, fromStretch = 50, className, style }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;

    // Remember the settled width once, before any animation has touched it.
    node.dataset.stretch ??= getComputedStyle(node).fontStretch;
    const target = node.dataset.stretch;
    const targetStretch = target.endsWith("%") ? Number.parseFloat(target) : 100;

    const controls = animate(0, 1, {
      duration,
      delay,
      ease: EASE_SNAP,
      onUpdate: (t) => {
        node.textContent = formatNumber(value * t);
        node.style.fontStretch = `${fromStretch + (targetStretch - fromStretch) * t}%`;
      },
      onComplete: () => {
        node.style.fontStretch = target;
      },
    });
    node.textContent = formatNumber(0);
    return () => controls.stop();
  }, [value, duration, delay, fromStretch, reduced]);

  return (
    <span ref={ref} className={className} style={style}>
      {formatNumber(value)}
    </span>
  );
}
