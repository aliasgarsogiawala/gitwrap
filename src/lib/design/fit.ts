/**
 * Font size that makes a line of `chars` characters fill the slide measure.
 * `emPerChar` is the average advance at the line's font-stretch (about 0.4
 * for digits and 0.45 for capitals at 60%, about 0.5 for lowercase at 75%).
 * Slides are size containers, so 100cqw is the frame width.
 */
export function fitToMeasure(chars: number, emPerChar: number, max: string): string {
  const divisor = (Math.max(chars, 1) * emPerChar).toFixed(2);
  return `min(calc((100cqw - 2.5rem) / ${divisor}), ${max})`;
}
