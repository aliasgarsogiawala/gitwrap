import type { ContributionLevel } from "@/lib/wrapped/types";

interface Props {
  value: number;
  max: number;
  /** Squares in a full bar. */
  cells?: number;
  level?: ContributionLevel;
  /** "row" fills left to right; "column" fills bottom to top. */
  direction?: "row" | "column";
  /** Shift the sweep-in delay, in columns (see .cell-sweep). */
  delay?: number;
  /** Show unfilled squares as level 0, or leave them empty. */
  showEmpty?: boolean;
  className?: string;
}

/**
 * A bar made of contribution squares, so every chart in the experience is
 * drawn in the same unit as the year itself. Any non-zero value gets at
 * least one square.
 */
export function CellBar({
  value,
  max,
  cells = 20,
  level = 4,
  direction = "row",
  delay = 0,
  showEmpty = true,
  className = "",
}: Props) {
  const filled = max > 0 && value > 0 ? Math.max(1, Math.round((value / max) * cells)) : 0;
  const column = direction === "column";

  return (
    <span
      aria-hidden="true"
      className={`${column ? "flex flex-col-reverse" : "grid"} gap-[2px] ${className}`}
      style={column ? undefined : { gridTemplateColumns: `repeat(${cells}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: cells }, (_, i) =>
        i < filled ? (
          <span
            key={i}
            className="cell cell-sweep"
            data-level={level}
            style={{ "--col": delay + (column ? 0 : i), "--row": column ? i : 0 } as React.CSSProperties}
          />
        ) : showEmpty ? (
          <span key={i} className="cell" data-level={0} />
        ) : (
          <span key={i} className="aspect-square" />
        ),
      )}
    </span>
  );
}
