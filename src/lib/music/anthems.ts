import type { PersonalityId } from "@/lib/wrapped/types";

/**
 * An anthem per personality: a 45-second clip of a Kevin MacLeod track,
 * served from /public/anthems and played through the story's own audio.
 * The tracks are licensed CC BY 4.0, which allows this use as long as
 * the credit (ANTHEM_CREDIT) is shown wherever a clip plays.
 * Source files: https://incompetech.com (downloaded 2026-12-08), trimmed,
 * faded and loudness-matched to -14 LUFS with ffmpeg.
 * The reasons are our own words.
 */
export interface Anthem {
  title: string;
  artist: string;
  /** Path of the clip under /public. */
  src: string;
  reason: string;
}

const ARTIST = "Kevin MacLeod";

export const ANTHEM_CREDIT = "Music by Kevin MacLeod (incompetech.com)";
export const ANTHEM_LICENSE = "CC BY 4.0";
export const ANTHEM_LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";

export const ANTHEMS: Record<PersonalityId, Anthem> = {
  "commit-machine": {
    title: "Volatile Reaction",
    artist: ARTIST,
    src: "/anthems/commit-machine.mp3",
    reason: "Fast, loud and it never really stops. Like your commit log.",
  },
  "midnight-developer": {
    title: "Hackbeat",
    artist: ARTIST,
    src: "/anthems/midnight-developer.mp3",
    reason: "A dark, steady beat for someone who does their best work after midnight.",
  },
  "repository-hoarder": {
    title: "Itty Bitty 8 Bit",
    artist: ARTIST,
    src: "/anthems/repository-hoarder.mp3",
    reason: "Small, bright and plenty of it. Like your list of repos.",
  },
  architect: {
    title: "The Complex",
    artist: ARTIST,
    src: "/anthems/architect.mp3",
    reason: "Layered and deliberate, every part in its place.",
  },
  "open-source-warrior": {
    title: "Big Rock",
    artist: ARTIST,
    src: "/anthems/open-source-warrior.mp3",
    reason: "Loud enough to be heard in everyone else's repos.",
  },
  "bug-whisperer": {
    title: "Investigations",
    artist: ARTIST,
    src: "/anthems/bug-whisperer.mp3",
    reason: "Someone is on the case. Bugs do not stay hidden from you for long.",
  },
  "weekend-hacker": {
    title: "Funkorama",
    artist: ARTIST,
    src: "/anthems/weekend-hacker.mp3",
    reason: "Saturday energy, for the person who codes through theirs.",
  },
  "steady-builder": {
    title: "Movement Proposition",
    artist: ARTIST,
    src: "/anthems/steady-builder.mp3",
    reason: "Always moving forward, one steady day at a time.",
  },
  sprinter: {
    title: "Cut and Run",
    artist: ARTIST,
    src: "/anthems/sprinter.mp3",
    reason: "Quiet, quiet, then everything at once.",
  },
  "quiet-year": {
    title: "Carefree",
    artist: ARTIST,
    src: "/anthems/quiet-year.mp3",
    reason: "An easy year on the graph. Plenty of room for the next push.",
  },
};
