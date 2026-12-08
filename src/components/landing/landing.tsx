"use client";

import Link from "next/link";
import { useState } from "react";

import { Wordmark } from "@/components/ui/wordmark";
import { track } from "@/lib/analytics";
import { EXAMPLES } from "@/lib/examples";
import { unlockAudio } from "@/lib/music/audio-context";

import { ExampleGallery } from "./example-gallery";
import { HeroGrid } from "./hero-grid";
import { StoryPreview } from "./story-preview";
import { UsernameForm } from "./username-form";
import { YearCountdown } from "./year-countdown";

export function Landing() {
  const [username, setUsername] = useState("");

  return (
    <main data-surface="cobalt" className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <Wordmark />
        <span className="flex flex-col items-end text-sm font-medium sm:flex-row sm:gap-2">
          <span className="opacity-70">Jan 1 to today</span>
          <YearCountdown className="font-bold text-sun" />
        </span>
      </header>

      <div className="flex flex-1 flex-col justify-center gap-8 py-10 sm:gap-12">
        {/*
          Two lines, one width: the condensed line and the expanded line are
          sized so both span the same measure. Divisors are each line's width
          in em at its font-stretch, measured in the browser.
        */}
        <h1
          className="whitespace-nowrap px-5 font-extrabold tracking-crush sm:px-10"
          style={{ "--measure": "min(100vw - 2.5rem, 66rem)" } as React.CSSProperties}
        >
          <span
            className="stretch-in block leading-[0.98]"
            style={{ fontStretch: "62%", fontSize: "calc(var(--measure) / 4.16)" }}
          >
            You pushed.
          </span>
          <span
            className="stretch-in block leading-[0.95] [animation-delay:120ms]"
            style={{ fontStretch: "128%", fontSize: "calc(var(--measure) / 8.86)" }}
          >
            We counted.
          </span>
        </h1>

        <HeroGrid seed={username} />

        <div className="grid gap-8 px-5 sm:px-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,44rem)] lg:justify-between lg:gap-16">
          <p className="max-w-[36ch] text-lg leading-snug sm:text-xl">
            Type any GitHub username to replay its public 2026: streaks, busiest days, languages, the hours it
            kept, and a card to share at the end.
          </p>
          <div className="flex flex-col gap-3">
            <UsernameForm value={username} onChange={setUsername} />
            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-base">
              <span className="opacity-70">Or watch one:</span>
              {EXAMPLES.map((login) => (
                <Link
                  key={login}
                  href={`/${login}`}
                  onClick={() => {
                    unlockAudio();
                    track("example_open", { from: "quick_link" });
                  }}
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-sun"
                >
                  {login}
                </Link>
              ))}
            </p>
          </div>
        </div>
      </div>

      <section
        aria-labelledby="preview-heading"
        className="grid gap-10 border-t-[3px] border-current px-5 py-12 sm:px-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16"
      >
        <StoryPreview login={EXAMPLES[0]} className="mx-auto w-full max-w-[18rem] lg:mx-0 lg:max-w-none" />
        <div className="flex flex-col gap-6">
          <h2
            id="preview-heading"
            className="font-extrabold leading-[0.95] tracking-title"
            style={{ fontStretch: "80%", fontSize: "clamp(2.25rem, 6vw, 4rem)" }}
          >
            {EXAMPLES.length} real years, already counted
          </h2>
          <p className="max-w-[44ch] text-lg leading-snug">
            Every story has its own personality, an anthem, a soundtrack played from the contribution graph,
            a Git twin, last year for comparison, and a card to share. After that, put yourself head to head
            with a friend.
          </p>
          <ExampleGallery />
        </div>
      </section>

      <footer className="flex flex-col gap-1 px-5 pb-6 text-sm opacity-70 sm:flex-row sm:justify-between sm:px-10">
        <span>No sign-in. Only public activity is read.</span>
        <span>
          Inspired by{" "}
          <a
            href="https://git-wrapped.com"
            className="underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            git-wrapped.com
          </a>
          . An independent project, not affiliated with GitHub.
        </span>
      </footer>
    </main>
  );
}
