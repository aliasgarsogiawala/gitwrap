"use client";

import { motion } from "motion/react";
import { useCallback } from "react";

import { Rise } from "@/components/ui/rise";
import { SpotifyEmbed } from "@/components/ui/spotify-embed";
import { fitToMeasure } from "@/lib/design/fit";
import { ANTHEMS } from "@/lib/music/anthems";
import { useWrappedPlayer } from "../player-context";
import type { SlideProps } from "./types";

/**
 * A Def Leppard anthem picked by personality, through Spotify's own player.
 * Pressing play holds the story on this slide and stops the generated
 * soundtrack, so the two never play over each other.
 */
export function AnthemSlide({ data }: SlideProps) {
  const anthem = ANTHEMS[data.personality.id];
  const { sound, holdStory } = useWrappedPlayer();
  const { stop } = sound;

  const onPlayingChange = useCallback(
    (playing: boolean) => {
      if (playing) stop();
      holdStory(playing);
    },
    [stop, holdStory],
  );

  const longestWord = Math.max(...anthem.title.split(" ").map((w) => w.length));

  return (
    <div className="flex h-full flex-col justify-center gap-5 px-5">
      <p className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>Your 2026 anthem</Rise>
      </p>

      <div>
        <h2
          className="font-black uppercase leading-[0.86] tracking-crush"
          style={{
            fontStretch: "60%",
            wordSpacing: "0.12em",
            fontSize: fitToMeasure(Math.max(longestWord, anthem.title.length * 0.5), 0.45, "8rem"),
          }}
        >
          <Rise delay={0.25}>{anthem.title}</Rise>
        </h2>
        <p className="mt-2 text-2xl font-extrabold" style={{ fontStretch: "110%" }}>
          <Rise delay={0.4}>{anthem.artist}</Rise>
        </p>
      </div>

      <motion.p
        className="max-w-[34ch] text-lg font-semibold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        {anthem.reason}
      </motion.p>

      <motion.div
        className="pointer-events-auto"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
      >
        <SpotifyEmbed
          trackId={anthem.spotifyId}
          title={`${anthem.title} by ${anthem.artist}`}
          onPlayingChange={onPlayingChange}
        />
      </motion.div>

      <p className="text-sm opacity-75">
        Picked for {data.personality.title}. Spotify plays a preview, or the full song if you are logged in.
        Pressing play holds the story here.
      </p>
    </div>
  );
}
