"use client";

import { Swords } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Wordmark } from "@/components/ui/wordmark";
import { DuelForm } from "@/components/versus/duel-form";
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
            Drop in a GitHub username (yours, or a friend&apos;s if you&apos;re nosy) and watch the year play
            back like a story. Longest streak, busiest day, favourite languages, the hour you commit most.
            You get a card to share at the end.
          </p>
          <div className="flex flex-col gap-3">
            <UsernameForm value={username} onChange={setUsername} />
            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-base">
              <span className="opacity-70">Or peek at someone else&apos;s:</span>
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
            <a
              href="#duel"
              className="mt-2 flex items-center gap-2 self-start text-base font-bold text-sun underline decoration-2 underline-offset-4"
            >
              <Swords className="size-5" aria-hidden />
              Or duel a friend instead
            </a>
          </div>
        </div>
      </div>

      <section
        id="duel"
        data-surface="sun"
        aria-labelledby="duel-heading"
        className="grid scroll-mt-4 gap-8 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-[minmax(0,26rem)_minmax(0,44rem)] lg:justify-between lg:gap-16"
      >
        <div className="flex flex-col gap-4">
          <h2
            id="duel-heading"
            className="flex items-center gap-3 font-black uppercase leading-[0.9] tracking-title"
            style={{ fontStretch: "70%", fontSize: "clamp(2.75rem, 8vw, 5.5rem)" }}
          >
            <Swords className="size-[0.8em] shrink-0" aria-hidden strokeWidth={2.5} />
            Duel a friend
          </h2>
          <p className="max-w-[40ch] text-lg leading-snug">
            Reckon you shipped more than your teammate? Put both usernames in and settle it. We line the two
            years up row by row, from contributions and streaks to pull requests and reviews, and keep score.
          </p>
        </div>
        <div className="flex flex-col justify-end">
          <DuelForm />
        </div>
      </section>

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
            Watch a real one first
          </h2>
          <p className="max-w-[44ch] text-lg leading-snug">
            Each story gives you a coding personality and an anthem to go with it. The music playing in the
            background is made from your contribution graph, so no two years sound alike. You&apos;ll also meet
            your Git twin and see how you did against 2025.
          </p>
          <ExampleGallery />
        </div>
      </section>

      <footer className="flex flex-col gap-1 px-5 pb-6 text-sm opacity-70 sm:flex-row sm:justify-between sm:px-10">
        <span>No sign-in needed. We only look at public activity.</span>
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
          . Made independently, not affiliated with GitHub.
        </span>
      </footer>
    </main>
  );
}
