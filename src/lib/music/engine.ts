/**
 * A tiny Web Audio sequencer: no samples, no files, every sound synthesised.
 * Notes are scheduled slightly ahead on the audio clock (the "two clocks"
 * pattern), so timing stays tight even when the main thread is busy
 * animating slides.
 */
import { getAudioContext } from "./audio-context";
import type { Song } from "./composer";

const LOOKAHEAD_S = 0.12;
const TICK_MS = 25;
const MASTER_LEVEL = 0.5;

const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export class Soundtrack {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private delayIn: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private step = 0;
  private starting: Promise<boolean> | null = null;
  /** Bumped by stop(); a start that began before it is discarded. */
  private generation = 0;
  private bar = 0;
  /** Steps scheduled ahead of the audio clock, so visuals can follow what is heard. */
  private timeline: { time: number; bar: number; step: number }[] = [];
  private heard: { bar: number; step: number } | null = null;

  constructor(private readonly song: Song) {}

  /** The bar (= week) and sixteenth sounding right now, or null when stopped. */
  now(): { bar: number; step: number } | null {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return null;
    while (this.timeline.length > 0 && this.timeline[0].time <= ctx.currentTime) {
      this.heard = this.timeline.shift()!;
    }
    return this.heard;
  }

  get playing(): boolean {
    return this.timer !== null;
  }

  /**
   * Starts playback if the browser allows audio right now (inside a user
   * gesture, or after `unlockAudio()` ran in one). Resolves false otherwise.
   */
  start(): Promise<boolean> {
    if (this.playing) return Promise.resolve(true);
    // Two quick calls (story mount and first tap) share one start.
    if (this.starting) return this.starting;
    const generation = this.generation;
    const pending = this.begin(generation).finally(() => {
      if (this.starting === pending) this.starting = null;
    });
    this.starting = pending;
    return pending;
  }

  private async begin(generation: number): Promise<boolean> {
    const ctx = getAudioContext();
    // Outside a gesture, resume() can stay pending for good: give up quickly
    // and let the next tap try again.
    await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 300))]);
    // stop() or dispose() ran while we waited (React dev mounts effects twice):
    // this start is stale, so do nothing.
    if (generation !== this.generation || ctx.state !== "running") return false;
    this.ctx = ctx;

    if (!this.master) this.buildGraph(ctx);
    const master = this.master!;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(MASTER_LEVEL, ctx.currentTime + 0.8);

    this.nextTime = ctx.currentTime + 0.05;
    this.timer = setInterval(() => this.tick(), TICK_MS);
    return true;
  }

  /** Fades out and stops scheduling. The context is kept for a quick restart. */
  stop(): void {
    this.generation += 1;
    this.starting = null;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.timeline = [];
    this.heard = null;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
  }

  /** Stops and detaches this song's nodes. The shared context stays open. */
  dispose(): void {
    this.stop();
    const master = this.master;
    this.ctx = null;
    this.master = null;
    if (master) setTimeout(() => master.disconnect(), 400);
  }

  private buildGraph(ctx: AudioContext) {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;
    compressor.connect(ctx.destination);

    this.master = ctx.createGain();
    this.master.connect(compressor);

    // A dotted-eighth echo for the melody, filtered so repeats sit behind.
    const delay = ctx.createDelay(2);
    delay.delayTime.value = (60 / this.song.preset.bpm) * 0.75;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2200;
    this.delayIn = ctx.createGain();
    this.delayIn.gain.value = 0.3;
    this.delayIn.connect(delay);
    delay.connect(tone);
    tone.connect(feedback);
    feedback.connect(delay);
    tone.connect(this.master);

    const length = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = this.noise.getChannelData(0);
    for (let i = 0; i < length; i++) channel[i] = Math.random() * 2 - 1;
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx) return;
    const { preset } = this.song;
    const sixteenth = 60 / preset.bpm / 4;

    while (this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      const swing = this.step % 2 === 1 ? preset.swing * sixteenth : 0;
      this.timeline.push({ time: this.nextTime + swing, bar: this.bar, step: this.step });
      this.scheduleStep(this.nextTime + swing, sixteenth);
      this.nextTime += sixteenth;
      this.step += 1;
      if (this.step === 16) {
        this.step = 0;
        this.bar = (this.bar + 1) % this.song.bars.length;
      }
    }
  }

  private scheduleStep(time: number, sixteenth: number) {
    const { preset } = this.song;
    const bar = this.song.bars[this.bar];
    const s = this.step;

    if (preset.kick[s] === "x") this.kick(time);
    if (preset.snare[s] === "x") this.snare(time);
    if (preset.hat[s] === "x") this.hat(time, s % 4 === 2 ? 0.16 : 0.09);
    if (preset.bass[s] === "x") this.bass(time, bar.chordRoot, sixteenth * 1.8);
    if (s === 0 && preset.pad && bar.chord.length > 0) this.pad(time, bar.chord, sixteenth * 16);
    for (const note of bar.lead) {
      if (note.step === s) this.lead(time, note.midi, sixteenth * 1.6, note.velocity);
    }
  }

  /* ---------- instruments ---------- */

  private envelope(gain: GainNode, time: number, peak: number, attack: number, release: number) {
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + attack + release);
  }

  private kick(time: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    this.envelope(gain, time, 0.9, 0.003, 0.32);
    osc.connect(gain).connect(this.master!);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  private noiseHit(
    time: number,
    filterType: BiquadFilterType,
    frequency: number,
    peak: number,
    release: number,
  ) {
    const ctx = this.ctx!;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    const gain = ctx.createGain();
    this.envelope(gain, time, peak, 0.002, release);
    source.connect(filter).connect(gain).connect(this.master!);
    source.start(time, Math.random() * 0.5);
    source.stop(time + release + 0.05);
  }

  private snare(time: number) {
    this.noiseHit(time, "bandpass", 1900, 0.45, 0.16);
    const ctx = this.ctx!;
    const body = ctx.createOscillator();
    const gain = ctx.createGain();
    body.type = "triangle";
    body.frequency.value = 190;
    this.envelope(gain, time, 0.25, 0.002, 0.08);
    body.connect(gain).connect(this.master!);
    body.start(time);
    body.stop(time + 0.12);
  }

  private hat(time: number, peak: number) {
    this.noiseHit(time, "highpass", 7500, peak, 0.04);
  }

  private bass(time: number, midi: number, duration: number) {
    const ctx = this.ctx!;
    const { preset } = this.song;
    const osc = ctx.createOscillator();
    osc.type = preset.bassWave;
    osc.frequency.value = midiToHz(midi);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(preset.cutoff * 2, time);
    filter.frequency.exponentialRampToValueAtTime(preset.cutoff * 0.5, time + duration);
    const gain = ctx.createGain();
    this.envelope(gain, time, 0.32, 0.005, duration);
    osc.connect(filter).connect(gain).connect(this.master!);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private lead(time: number, midi: number, duration: number, velocity: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = this.song.preset.leadWave;
    osc.frequency.value = midiToHz(midi);
    const gain = ctx.createGain();
    const loud =
      this.song.preset.leadWave === "sine" || this.song.preset.leadWave === "triangle" ? 0.22 : 0.09;
    this.envelope(gain, time, loud * velocity, 0.008, duration);
    osc.connect(gain);
    gain.connect(this.master!);
    gain.connect(this.delayIn!);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private pad(time: number, chord: number[], duration: number) {
    const ctx = this.ctx!;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = this.song.preset.cutoff;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.05, time + duration * 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    filter.connect(gain).connect(this.master!);
    for (const midi of chord) {
      for (const detune of [-7, 7]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = midiToHz(midi);
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + duration + 0.05);
      }
    }
  }
}
