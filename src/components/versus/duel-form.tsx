"use client";

import { ArrowRight, Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { track } from "@/lib/analytics";
import { normalizeUsername } from "@/lib/github/username";
import { unlockAudio } from "@/lib/music/audio-context";
import { versusPath } from "@/lib/share/urls";

/** Two usernames in, the head-to-head page out. Used on the landing page. */
export function DuelForm() {
  const router = useRouter();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const aId = useId();
  const bId = useId();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const loginA = normalizeUsername(a);
    const loginB = normalizeUsername(b);
    if (!loginA || !loginB) {
      setError(!a.trim() || !b.trim() ? "You need two usernames for a duel." : "One of those isn't a GitHub username.");
      return;
    }
    if (loginA === loginB) {
      setError("Same person twice. That's a tie before it starts.");
      return;
    }
    setError(null);
    unlockAudio();
    track("versus_start", { from: "landing" });
    startTransition(() => router.push(versusPath(loginA, loginB)));
  }

  const field =
    "flex min-w-0 flex-1 items-baseline gap-1 border-b-[3px] border-current pb-2 transition-colors focus-within:border-ink";
  const input =
    "w-full min-w-0 bg-transparent text-xl font-semibold outline-none placeholder:text-current placeholder:opacity-40 sm:text-2xl";

  return (
    <form onSubmit={submit} noValidate className="flex w-full flex-col gap-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-5">
        <label htmlFor={aId} className={field}>
          <span className="shrink-0 text-xl opacity-60 sm:text-2xl">@</span>
          <input
            id={aId}
            value={a}
            onChange={(e) => {
              setA(e.target.value);
              if (error) setError(null);
            }}
            placeholder="you"
            aria-label="Your GitHub username"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={100}
            className={input}
            style={{ fontStretch: "88%" }}
          />
        </label>
        <span
          aria-hidden="true"
          className="self-center text-2xl font-black uppercase sm:self-end sm:pb-2"
          style={{ fontStretch: "60%" }}
        >
          vs
        </span>
        <label htmlFor={bId} className={field}>
          <span className="shrink-0 text-xl opacity-60 sm:text-2xl">@</span>
          <input
            id={bId}
            value={b}
            onChange={(e) => {
              setB(e.target.value);
              if (error) setError(null);
            }}
            placeholder="your rival"
            aria-label="Their GitHub username"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            maxLength={100}
            className={input}
            style={{ fontStretch: "88%" }}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="flex items-center justify-center gap-2 bg-ink px-6 py-4 text-lg font-extrabold text-sun transition-transform active:scale-[0.97] disabled:opacity-70 sm:text-xl"
          style={{ fontStretch: "110%" }}
        >
          <Swords className="size-5" aria-hidden />
          {pending ? "Loading…" : "Fight"}
          <ArrowRight className="size-5" aria-hidden />
        </button>
      </div>
      <p aria-live="polite" className="min-h-6 text-base font-bold">
        {error}
      </p>
    </form>
  );
}
