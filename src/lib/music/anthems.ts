import type { PersonalityId } from "@/lib/wrapped/types";

/**
 * A Def Leppard anthem per personality, played through Spotify's official
 * embed (Spotify holds the licence; logged-out visitors hear a preview,
 * logged-in ones the full track). Never bundle or re-synthesise the songs
 * themselves. IDs come from Def Leppard's official artist page on Spotify
 * (spotify:artist:6H1RjVyNruCmrBEWRbD0VZ), checked 2026-12-04.
 * The reasons are our own words, not lyrics.
 */
export interface Anthem {
  title: string;
  artist: string;
  spotifyId: string;
  reason: string;
}

const DEF_LEPPARD = "Def Leppard";

export const ANTHEMS: Record<PersonalityId, Anthem> = {
  "commit-machine": {
    title: "Rock Of Ages",
    artist: DEF_LEPPARD,
    spotifyId: "2AmEv442DGwSxMGZ9XEvBA",
    reason: "Relentless, loud, and it never really stops. Like your commit log.",
  },
  "midnight-developer": {
    title: "Hysteria",
    artist: DEF_LEPPARD,
    spotifyId: "2PFIZFcGry0po3ZfRZkzKc",
    reason: "A late-night song for someone who does their best work after dark.",
  },
  "repository-hoarder": {
    title: "Photograph",
    artist: DEF_LEPPARD,
    spotifyId: "18URo35acNKRTHfEdjTcGn",
    reason: "You keep a snapshot of every idea. Usually as a new repo.",
  },
  architect: {
    title: "Love Bites",
    artist: DEF_LEPPARD,
    spotifyId: "3Dfy8YIxq89i84t108TvMi",
    reason: "Slow, precise, every part in its place. Then the chorus lands.",
  },
  "open-source-warrior": {
    title: "Animal",
    artist: DEF_LEPPARD,
    spotifyId: "4qjscZh4jfhkpcQG4ZQfi2",
    reason: "Out in the wild, running with the pack, in everyone else's repos.",
  },
  "bug-whisperer": {
    title: "Foolin'",
    artist: DEF_LEPPARD,
    spotifyId: "1wv8bYmoqY3TAKKQY3Qn7t",
    reason: "No bug fools you for long. You write it up before it gets the chance.",
  },
  "weekend-hacker": {
    title: "Pour Some Sugar On Me",
    artist: DEF_LEPPARD,
    spotifyId: "0PdM2a6oIjqepoEfcJo0RO",
    reason: "The ultimate weekend anthem, for the person who codes through theirs.",
  },
  "steady-builder": {
    title: "When Love And Hate Collide",
    artist: DEF_LEPPARD,
    spotifyId: "4YwR2G26Pp5jNUX3gN3EIP",
    reason: "A slow build that pays off, one steady day at a time.",
  },
  sprinter: {
    title: "Armageddon It",
    artist: DEF_LEPPARD,
    spotifyId: "16MQZkAIAAtI4X5NuiEwuq",
    reason: "Quiet, quiet, then everything at once.",
  },
  "quiet-year": {
    title: "Too Late For Love",
    artist: DEF_LEPPARD,
    spotifyId: "5vHyWEoEyIJT5RhR1fcN7y",
    reason: "A quieter year on the graph. It is never too late for the next push.",
  },
};
