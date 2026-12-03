import type { Metric } from "./types";

export const exact = <T>(value: T): Metric<T> => ({ status: "exact", value });

export const estimate = <T>(value: T, basis: string): Metric<T> => ({
  status: "estimate",
  value,
  basis,
});

export const sample = <T>(value: T, basis: string, sampleSize: number): Metric<T> => ({
  status: "sample",
  value,
  basis,
  sampleSize,
});

export const unavailable = <T = never>(reason: string): Metric<T> => ({
  status: "unavailable",
  reason,
});

/** The value when there is one, otherwise null. Use for rules and UI guards. */
export function valueOf<T>(metric: Metric<T>): T | null {
  return metric.status === "unavailable" ? null : metric.value;
}
