"use client";

import { ArrowRight, Check, Download, LoaderCircle, Music, RotateCcw, Share2, Swords } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { saveFile } from "@/lib/share/save-file";
import { shareLink } from "@/lib/share/share-link";
import { cardImagePath, songPath, wrappedPath } from "@/lib/share/urls";

type SaveState = "idle" | "saving" | "saved" | "failed";

const SAVE_LABEL: Record<SaveState, string> = {
  idle: "Save",
  saving: "Saving",
  saved: "Saved",
  failed: "Retry",
};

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

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const saving = useRef(false);

  // The card is drawn on request and can take a few seconds, so the button
  // has to show that the tap landed.
  async function save() {
    if (saving.current) return;
    saving.current = true;
    setSaveState("saving");
    try {
      await saveFile(cardImagePath(login, surface), `${login}-wrapped-2026.png`);
      track("card_saved", { surface });
      setSaveState("saved");
      setTimeout(() => setSaveState((state) => (state === "saved" ? "idle" : state)), 2000);
    } catch {
      setSaveState("failed");
    } finally {
      saving.current = false;
    }
  }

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
    "pointer-events-auto flex items-center justify-center gap-2 py-3 text-base font-bold transition-transform active:scale-[0.97]";
  const outline = `${button} border-2 border-current`;

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onCompare}
        className={`${button} w-full justify-between bg-[var(--surface-accent)] px-4 py-3.5 text-lg font-extrabold text-[var(--surface-accent-fg)]`}
        style={{ fontStretch: "110%" }}
      >
        <span className="flex items-center gap-2.5">
          <Swords className="size-5" aria-hidden />
          Duel a friend
        </span>
        <ArrowRight className="size-5" aria-hidden />
      </button>
      {/* Fixed tracks, so a longer label ("Saving") never pushes the last button off the slide. */}
      <div className="grid grid-cols-2 gap-2 @min-[22.5rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3rem_3rem]">
        <button type="button" onClick={share} className={`${button} bg-current`}>
          <span className="flex items-center gap-2 text-[var(--surface-bg)]">
            {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
            {copied ? "Copied" : "Share"}
          </span>
        </button>
        <button
          type="button"
          onClick={save}
          aria-disabled={saveState === "saving"}
          aria-busy={saveState === "saving"}
          className={`${outline} whitespace-nowrap aria-disabled:cursor-progress`}
        >
          <SaveIcon state={saveState} />
          <span aria-live="polite">{SAVE_LABEL[saveState]}</span>
        </button>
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

function SaveIcon({ state }: { state: SaveState }) {
  if (state === "saving") return <LoaderCircle className="size-5 shrink-0 animate-spin" aria-hidden />;
  if (state === "saved") return <Check className="size-5 shrink-0" aria-hidden />;
  if (state === "failed") return <RotateCcw className="size-5 shrink-0" aria-hidden />;
  return <Download className="size-5 shrink-0" aria-hidden />;
}
