/**
 * One AudioContext for the whole page. Browsers only let audio start inside
 * a user gesture, so `unlockAudio()` is called from the landing page's Play
 * click (and from taps in the story). Client-side navigation keeps the same
 * document, so the story can start the soundtrack straight away.
 */
let shared: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  shared ??= new AudioContext();
  return shared;
}

/** Call inside a click, tap or key handler. Safe to call repeatedly. */
export function unlockAudio(): void {
  try {
    // iOS: play through the silent switch like a media app (Safari 17+).
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    void getAudioContext().resume();
  } catch {
    // No Web Audio: the story still works, silently.
  }
}

export const isAudioUnlocked = (): boolean => shared?.state === "running";

/** Remembers an explicit mute for the rest of the session. */
const PREF_KEY = "wrapped:sound";
export const soundMuted = (): boolean => {
  try {
    return sessionStorage.getItem(PREF_KEY) === "off";
  } catch {
    return false;
  }
};
export const rememberSound = (on: boolean): void => {
  try {
    sessionStorage.setItem(PREF_KEY, on ? "on" : "off");
  } catch {
    // Private mode without storage: preference just is not remembered.
  }
};
