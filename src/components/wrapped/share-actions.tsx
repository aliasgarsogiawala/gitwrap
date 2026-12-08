"use client";

import { Check, Download, Music, RotateCcw, Share2, Swords } from "lucide-react";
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

/** Share, download the portrait story card, open the song, and replay. */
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

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={share} className={`${button} bg-ink text-gum`}>
        {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
        {copied ? "Link copied" : "Share"}
      </button>
      <a
        href={cardImagePath(login, surface)}
        download={`${login}-wrapped-2026.png`}
        onClick={() => track("card_saved", { surface })}
        className={`${button} border-2 border-ink`}
      >
        <Download className="size-5" aria-hidden />
        Save
      </a>
      <Link href={songPath(login)} className={`${button} border-2 border-ink`} aria-label="Your song" title="Your song">
        <Music className="size-5" aria-hidden />
      </Link>
      <button
        type="button"
        onClick={onCompare}
        className={`${button} border-2 border-ink`}
        aria-label="Compare with a friend"
        title="Compare with a friend"
      >
        <Swords className="size-5" aria-hidden />
      </button>
      <button
        type="button"
        onClick={onReplay}
        className={`${button} border-2 border-ink`}
        aria-label="Watch again"
        title="Watch again"
      >
        <RotateCcw className="size-5" aria-hidden />
      </button>
    </div>
  );
}
