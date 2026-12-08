"use client";

import { Check, Download, RotateCcw, Share2 } from "lucide-react";
import { useState } from "react";

import { cardImagePath, wrappedPath } from "@/lib/share/urls";

interface Props {
  login: string;
  /** Card colour, passed to the image so the download matches the screen. */
  surface: string;
  onReplay: () => void;
}

/** Share, download the portrait story card, and replay. */
export function ShareActions({ login, surface, onReplay }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = new URL(wrappedPath(login), window.location.origin).toString();
    if ("share" in navigator) {
      try {
        await navigator.share({ title: `${login}'s 2026 on GitHub`, url });
        return;
      } catch {
        // Dismissed share sheet: fall through to copying.
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
        className={`${button} border-2 border-ink`}
      >
        <Download className="size-5" aria-hidden />
        Save image
      </a>
      <button type="button" onClick={onReplay} className={`${button} border-2 border-ink`}>
        <RotateCcw className="size-5" aria-hidden />
        Watch again
      </button>
    </div>
  );
}
