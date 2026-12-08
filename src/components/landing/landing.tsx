"use client";

import Link from "next/link";
import { useState } from "react";

import { unlockAudio } from "@/lib/music/audio-context";

import { HeroGrid } from "./hero-grid";
import { UsernameForm } from "./username-form";
import { Wordmark } from "@/components/ui/wordmark";

const EXAMPLES = ["torvalds", "yyx990803", "sindresorhus", "karpathy"];

export function Landing() {
  const [username, setUsername] = useState("");

  return (
    <main data-surface="cobalt" className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <Wordmark />
        <span className="text-sm font-medium opacity-70">Jan 1 to today</span>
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
                  onClick={unlockAudio}
                  className="font-bold underline decoration-2 underline-offset-4 hover:text-sun"
                >
                  {login}
                </Link>
              ))}
            </p>
          </div>
        </div>
      </div>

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
