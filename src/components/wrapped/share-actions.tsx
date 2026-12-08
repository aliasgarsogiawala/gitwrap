"use client";

import { ArrowRight, Check, Download, Music, RotateCcw, Share2, Swords } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { track } from "@/lib/analytics";
import { shareLink } from "@/lib/share/share-link";
import { cardImagePath, songPath, wrappedPath } from "@/lib/share/urls";

interface Props {
  login: string;
  /** Card colour, passed to the image so the download matches the screen. */
  surface: string;
  onReplay: () => void;
  /** Opens the head-to-head form. */
  onCompare: () => void;
}

/**
 * Duel first, then share, save, song and replay. Colours come from the
 * current surface so every card colour keeps its buttons readable.
 */
export function ShareActions({ login, surface, onReplay, onCompare }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const method = await shareLink(wrappedPath(login), `${login}'s 2026 on GitHub`);
    if (!method) return;
    track("share", { what: "story", method });
    if (method === "copy") {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const button =
    "pointer-events-auto flex items-center justify-center gap-2 px-4 py-3 text-base font-bold transition-transform active:scale-[0.97]";
  const outline = `${button} border-2 border-current`;

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onCompare}
        className={`${button} w-full justify-between bg-[var(--surface-accent)] py-3.5 text-lg font-extrabold text-[var(--surface-accent-fg)]`}
        style={{ fontStretch: "110%" }}
      >
        <span className="flex items-center gap-2.5">
          <Swords className="size-5" aria-hidden />
          Duel a friend
        </span>
        <ArrowRight className="size-5" aria-hidden />
      </button>
      <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-2">
        <button type="button" onClick={share} className={`${button} bg-current`}>
          <span className="flex items-center gap-2 text-[var(--surface-bg)]">
            {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
            {copied ? "Copied" : "Share"}
          </span>
        </button>
        <a
          href={cardImagePath(login, surface)}
          download={`${login}-wrapped-2026.png`}
          onClick={() => track("card_saved", { surface })}
          className={outline}
        >
          <Download className="size-5" aria-hidden />
          Save
        </a>
        <Link href={songPath(login)} className={outline} aria-label="Your song" title="Your song">
          <Music className="size-5" aria-hidden />
        </Link>
        <button type="button" onClick={onReplay} className={outline} aria-label="Watch again" title="Watch again">
          <RotateCcw className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
