"use client";

import { createContext, useContext } from "react";

export interface WrappedPlayerApi {
  index: number;
  count: number;
  next: () => void;
  previous: () => void;
  restart: () => void;
}

export const WrappedPlayerContext = createContext<WrappedPlayerApi | null>(null);

/** For slides that need to drive the player, e.g. a replay button. */
export function useWrappedPlayer(): WrappedPlayerApi {
  const api = useContext(WrappedPlayerContext);
  if (!api) throw new Error("useWrappedPlayer must be used inside WrappedPlayer");
  return api;
}
