"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";

import { GRID_ROWS } from "@/lib/design/pixel-type";

const WEEKS = 12;

/**
 * Shown while GitHub answers (a few seconds on a cold cache). A small graph
 * pulses column by column so the wait reads as counting, not hanging.
 */
export function WrappedLoading() {
  return (
    <main
      data-surface="cobalt"
      className="fixed inset-0 flex flex-col items-center justify-center gap-8 px-6"
    >
      <div
        aria-hidden="true"
        className="grid gap-[3px]"
        style={{
          gridTemplateRows: `repeat(${GRID_ROWS}, 14px)`,
          gridTemplateColumns: `repeat(${WEEKS}, 14px)`,
          gridAutoFlow: "column",
        }}
      >
        {Array.from({ length: WEEKS * GRID_ROWS }, (_, i) => (
          <span
            key={i}
            className="cell motion-safe:animate-[pulse-level_1.8s_ease-in-out_infinite]"
            style={{ animationDelay: `${Math.floor(i / GRID_ROWS) * 90 + (i % GRID_ROWS) * 25}ms` }}
          />
        ))}
      </div>
      <p
        className="text-center text-2xl font-extrabold tracking-tight sm:text-3xl"
        style={{ fontStretch: "90%" }}
        role="status"
      >
        <Suspense fallback="Counting squares">
          <CountingLabel />
        </Suspense>
      </p>
    </main>
  );
}

/** The username is runtime data, so it streams in after the static shell. */
function CountingLabel() {
  const params = useParams<{ username?: string }>();
  const login = params.username ? decodeURIComponent(params.username) : null;
  return login ? `Counting ${login}'s squares` : "Counting squares";
}
