"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { normalizeUsername } from "@/lib/github/username";
import { unlockAudio } from "@/lib/music/audio-context";
import { wrappedPath } from "@/lib/share/urls";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function UsernameForm({ value, onChange }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputId = useId();
  const errorId = useId();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const login = normalizeUsername(value);
    if (!login) {
      setError(
        value.trim()
          ? "That is not a GitHub username. Use letters, numbers and single hyphens."
          : "Type a GitHub username first.",
      );
      return;
    }
    setError(null);
    // This click is the gesture browsers need before audio: unlock now so
    // the soundtrack can start with the story.
    unlockAudio();
    startTransition(() => router.push(wrappedPath(login)));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <label
          htmlFor={inputId}
          className="flex min-w-0 flex-1 items-baseline gap-1 border-b-[3px] border-current pb-2 transition-colors focus-within:border-sun"
        >
          <span className="shrink-0 text-xl opacity-55 sm:text-2xl" style={{ fontStretch: "88%" }}>
            github.com/
          </span>
          <input
            id={inputId}
            name="username"
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              if (error) setError(null);
            }}
            placeholder="username"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            maxLength={100}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="w-full min-w-0 bg-transparent text-xl font-semibold outline-none placeholder:text-current placeholder:opacity-35 sm:text-2xl"
            style={{ fontStretch: "88%" }}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="bg-sun px-7 py-4 text-lg font-extrabold text-ink transition-transform active:scale-[0.97] disabled:opacity-70 sm:text-xl"
          style={{ fontStretch: "110%" }}
        >
          {pending ? "Counting…" : "Play 2026"}
        </button>
      </div>
      <p id={errorId} aria-live="polite" className="min-h-6 text-base font-medium text-sun">
        {error}
      </p>
    </form>
  );
}
