"use client";

import { createContext, useContext } from "react";

import type { TwinResult } from "@/lib/twin/get-twin";
import type { Surface } from "./slides/types";

export interface WrappedPlayerApi {
  index: number;
  count: number;
  next: () => void;
  previous: () => void;
  restart: () => void;
  /** Streams in from the server after the story starts; read it with `use()`. */
  twin: Promise<TwinResult | null>;
  /** Lets the summary card switch colour; null = the slide's own surface. */
  surfaceOverride: Surface | null;
  setSurfaceOverride: (surface: Surface | null) => void;
  /** The generated soundtrack. */
  sound: {
    playing: boolean;
    genre: string;
    bpm: number;
    keyName: string;
    toggle: () => void;
    stop: () => void;
    /** Start unless muted this session; silent no-op if audio is still locked. */
    autoStart: () => void;
  };
  /** Hold the story on the current slide, e.g. while a song plays. */
  holdStory: (hold: boolean) => void;
}

export const WrappedPlayerContext = createContext<WrappedPlayerApi | null>(null);

/** For slides that need to drive the player, e.g. a replay button. */
export function useWrappedPlayer(): WrappedPlayerApi {
  const api = useContext(WrappedPlayerContext);
  if (!api) throw new Error("useWrappedPlayer must be used inside WrappedPlayer");
  return api;
}
