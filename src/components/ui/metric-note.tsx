import type { Metric } from "@/lib/wrapped/types";

/**
 * Says how far a number can be trusted. Exact numbers get nothing; estimates
 * and samples get a short tag with the basis on hover and for screen readers.
 */
export function MetricNote({ metric, className }: { metric: Metric<unknown>; className?: string }) {
  if (metric.status === "exact") return null;
  const label = metric.status === "unavailable" ? "not available" : metric.status;
  const detail = metric.status === "unavailable" ? metric.reason : metric.basis;

  return (
    <span
      title={detail}
      className={`inline-block border border-current px-1.5 py-px align-middle text-[0.7rem] font-semibold leading-tight ${className ?? ""}`}
    >
      {label}
      <span className="sr-only">: {detail}</span>
    </span>
  );
}
