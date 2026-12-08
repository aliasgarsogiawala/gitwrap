"use client";

import { useEffect, useRef } from "react";

/**
 * Spotify's official embed, driven through its iFrame API so the page can
 * react to playback (pause the story, stop our own soundtrack).
 * https://developer.spotify.com/documentation/embeds/references/iframe-api
 */

interface EmbedController {
  addListener: (event: "playback_update", cb: (e: { data: { isPaused: boolean } }) => void) => void;
  destroy: () => void;
}

interface IFrameApi {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: EmbedController) => void,
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameApi) => void;
  }
}

let apiPromise: Promise<IFrameApi> | null = null;

/** Loads the iFrame API script once per page. */
function loadApi(): Promise<IFrameApi> {
  apiPromise ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  });
  return apiPromise;
}

interface Props {
  trackId: string;
  title: string;
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
}

export function SpotifyEmbed({ trackId, title, onPlayingChange, className = "" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const callback = useRef(onPlayingChange);

  useEffect(() => {
    callback.current = onPlayingChange;
  }, [onPlayingChange]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    // The API replaces the element it is given, so give it a child we own.
    const mount = document.createElement("div");
    element.appendChild(mount);

    let controller: EmbedController | null = null;
    let cancelled = false;
    void loadApi().then((api) => {
      if (cancelled) return;
      api.createController(mount, { uri: `spotify:track:${trackId}`, width: "100%", height: 152 }, (c) => {
        controller = c;
        if (cancelled) {
          c.destroy();
          return;
        }
        c.addListener("playback_update", (e) => callback.current?.(!e.data.isPaused));
      });
    });

    return () => {
      cancelled = true;
      controller?.destroy();
      callback.current?.(false);
      element.replaceChildren();
    };
  }, [trackId]);

  return (
    <div
      ref={host}
      className={`min-h-[152px] overflow-hidden rounded-xl bg-black/15 ${className}`}
      aria-label={`Spotify player: ${title}`}
    />
  );
}
