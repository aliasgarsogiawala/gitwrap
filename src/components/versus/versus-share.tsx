"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

import { track } from "@/lib/analytics";
import { shareLink } from "@/lib/share/share-link";
import { versusPath } from "@/lib/share/urls";

export function VersusShare({ a, b }: { a: string; b: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const method = await shareLink(versusPath(a, b), `@${a} vs @${b} on GitHub in 2026`);
    if (!method) return;
    track("share", { what: "versus", method });
    if (method === "copy") {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="flex items-center justify-center gap-2 self-start bg-sun px-5 py-3 text-lg font-extrabold text-ink transition-transform active:scale-[0.97]"
    >
      {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
      {copied ? "Link copied" : "Share the result"}
    </button>
  );
}
