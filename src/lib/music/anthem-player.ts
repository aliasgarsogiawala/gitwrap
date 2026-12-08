/**
 * Plays an anthem clip through the page's shared AudioContext rather than
 * an <audio> element. The context is unlocked by the landing page's Play
 * click or the first tap in the story, and once it runs it can start sound
 * at any time, on iOS too, so the anthem starts by itself when its slide
 * appears.
 */
import { getAudioContext, unlockAudio } from "./audio-context";

const FADE_IN_S = 0.6;
const FADE_OUT_S = 0.15;

const buffers = new Map<string, Promise<AudioBuffer>>();

/** Fetches and decodes a clip once per page. Decoding works before unlock. */
export function loadAnthem(src: string): Promise<AudioBuffer> {
  let pending = buffers.get(src);
  if (!pending) {
    pending = fetch(src)
      .then((response) => {
        if (!response.ok) throw new Error(`Anthem ${src}: HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then((bytes) => getAudioContext().decodeAudioData(bytes));
    // A failed load can be retried on the next visit to the slide.
    pending.catch(() => buffers.delete(src));
    buffers.set(src, pending);
  }
  return pending;
}

/** Call inside a click or tap: unlocks audio and waits briefly for it to run. */
export async function unlockForAnthem(): Promise<void> {
  unlockAudio();
  const ctx = getAudioContext();
  await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 300))]);
}

export class AnthemPlayer {
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private startedAt = 0;
  private offset = 0;
  /** Called when the clip plays to its end (not on pause or dispose). */
  onEnded: (() => void) | null = null;

  constructor(private readonly buffer: AudioBuffer) {}

  get playing(): boolean {
    return this.source !== null;
  }

  get duration(): number {
    return this.buffer.duration;
  }

  /** Seconds into the clip. */
  get position(): number {
    if (!this.source) return this.offset;
    return Math.min(this.duration, getAudioContext().currentTime - this.startedAt);
  }

  /** Starts or resumes. Returns false if the browser has not allowed audio yet. */
  play(): boolean {
    if (this.source) return true;
    const ctx = getAudioContext();
    if (ctx.state !== "running") return false;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE_IN_S);
    gain.connect(ctx.destination);

    const source = ctx.createBufferSource();
    source.buffer = this.buffer;
    source.connect(gain);
    source.onended = () => {
      // stop() from pause() also fires this; only a natural end counts.
      if (this.source !== source) return;
      this.source = null;
      this.offset = 0;
      gain.disconnect();
      this.onEnded?.();
    };
    source.start(0, this.offset);
    this.startedAt = ctx.currentTime - this.offset;
    this.source = source;
    this.gain = gain;
    return true;
  }

  pause(): void {
    const source = this.source;
    const gain = this.gain;
    if (!source || !gain) return;
    this.offset = this.position;
    this.source = null;
    this.gain = null;
    const ctx = getAudioContext();
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE_OUT_S);
    source.stop(ctx.currentTime + FADE_OUT_S + 0.02);
    setTimeout(() => gain.disconnect(), (FADE_OUT_S + 0.1) * 1000);
  }

  dispose(): void {
    this.onEnded = null;
    this.pause();
    this.offset = 0;
  }
}
