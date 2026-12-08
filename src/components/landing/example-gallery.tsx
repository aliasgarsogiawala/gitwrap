"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { track } from "@/lib/analytics";
import { EXAMPLES, type ExampleSummary } from "@/lib/examples";
import { formatNumber } from "@/lib/format";
import { unlockAudio } from "@/lib/music/audio-context";
import { wrappedPath } from "@/lib/share/urls";

/**
 * The example developers as cards: personality, anthem and a couple of
 * numbers. Until the summaries arrive (or if they fail), plain name cards.
 */
export function ExampleGallery() {
  const [examples, setExamples] = useState<ExampleSummary[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/examples", { signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<ExampleSummary[]>) : null))
      .then((json) => {
        if (json && json.length > 0) setExamples(json);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const cards = examples ?? EXAMPLES.map((login) => ({ login }) as Partial<ExampleSummary> & { login: string });

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {cards.map((example) => (
        <li key={example.login}>
          <Link
            href={wrappedPath(example.login)}
            onClick={() => {
              unlockAudio();
              track("example_open", { from: "gallery" });
            }}
            className="flex h-full items-center gap-4 border-2 border-current p-4 transition-colors hover:bg-lilac hover:text-cobalt"
          >
            {example.avatarUrl ? (
              <Image src={example.avatarUrl} alt="" width={56} height={56} className="size-14 shrink-0 object-cover" />
            ) : (
              <span className="cell size-14 shrink-0" data-level={2} aria-hidden="true" />
            )}
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-lg font-extrabold">@{example.login}</span>
              {example.personality ? (
                <>
                  <span className="truncate text-base font-bold text-sun">{example.personality}</span>
                  <span className="truncate text-sm opacity-80">
                    {formatNumber(example.total ?? 0)} contributions · anthem: {example.anthem}
                  </span>
                </>
              ) : (
                <span className="text-sm opacity-70">Watch their 2026</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
