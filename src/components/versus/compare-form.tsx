"use client";

import { Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";

import { track } from "@/lib/analytics";
import { normalizeUsername } from "@/lib/github/username";
import { versusPath } from "@/lib/share/urls";

interface Props {
  /** The person being compared. */
  login: string;
  from: "summary" | "versus" | "landing";
  className?: string;
  /** Focus the input on mount, for when the form opens from a button. */
  autoFocus?: boolean;
}

/** "vs @___": opens the head-to-head page. */
export function CompareForm({ login, from, className = "", autoFocus = false }: Props) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputId = useId();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const other = normalizeUsername(value);
    if (!other) {
      setError(value.trim() ? "That isn't a GitHub username." : "Who are you up against? Type their username.");
      return;
    }
    if (other === login.toLowerCase()) {
      setError("Pick someone else. You'd only tie with yourself.");
      return;
    }
    setError(null);
    track("versus_start", { from });
    startTransition(() => router.push(versusPath(login, other)));
  }

  return (
    <form onSubmit={submit} noValidate className={`pointer-events-auto flex flex-col gap-1 ${className}`}>
      <div className="flex items-stretch gap-2">
        <label htmlFor={inputId} className="flex min-w-0 flex-1 items-center gap-1 border-2 border-current px-3">
          <span className="shrink-0 font-bold opacity-70">vs @</span>
          <input
            id={inputId}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder="a friend"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            autoFocus={autoFocus}
            maxLength={100}
            aria-label="GitHub username to compare with"
            className="w-full min-w-0 bg-transparent py-2.5 text-base font-semibold outline-none placeholder:text-current placeholder:opacity-45"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 bg-current px-4 py-2.5 font-bold transition-transform active:scale-[0.97] disabled:opacity-70"
        >
          <Swords className="size-5 text-[var(--surface-bg)]" aria-hidden />
          <span className="text-[var(--surface-bg)]">{pending ? "Loading…" : "Duel"}</span>
        </button>
      </div>
      <p aria-live="polite" className="min-h-5 text-sm font-semibold">
        {error}
      </p>
    </form>
  );
}
