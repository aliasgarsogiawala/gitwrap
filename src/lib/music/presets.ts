import type { PersonalityId } from "@/lib/wrapped/types";

/**
 * One soundtrack style per personality. Patterns are 16 steps (sixteenth
 * notes), "x" = hit. Scales are semitone offsets from `root` (a MIDI note).
 * Tweak freely: the composer and engine only read these fields.
 */
export interface Preset {
  genre: string;
  bpm: number;
  root: number;
  keyName: string;
  scale: number[];
  /** Scale degrees for the bass/chord root of each bar, cycling. */
  progression: number[];
  kick: string;
  snare: string;
  hat: string;
  bass: string;
  bassWave: OscillatorType;
  leadWave: OscillatorType;
  /** Octaves above the root the melody sits in. */
  leadOctave: number;
  /** 0–0.3: delays every other sixteenth for a lazy feel. */
  swing: number;
  /** Lowpass cutoff (Hz) on bass and pad: lower is warmer and darker. */
  cutoff: number;
  pad: boolean;
}

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR_PENTA = [0, 3, 5, 7, 10];
const MAJOR_PENTA = [0, 2, 4, 7, 9];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];

export const PRESETS: Record<PersonalityId, Preset> = {
  "commit-machine": {
    genre: "techno",
    bpm: 128,
    root: 45,
    keyName: "A minor",
    scale: MINOR,
    progression: [0, 0, 5, 3],
    kick: "x...x...x...x...",
    snare: "....x.......x...",
    hat: "..x...x...x...x.",
    bass: "..x...x...x...x.",
    bassWave: "sawtooth",
    leadWave: "square",
    leadOctave: 2,
    swing: 0,
    cutoff: 900,
    pad: false,
  },
  "midnight-developer": {
    genre: "lo-fi",
    bpm: 74,
    root: 50,
    keyName: "D minor",
    scale: MINOR_PENTA,
    progression: [0, 3, 2, 4],
    kick: "x.......x.x.....",
    snare: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
    bass: "x.......x.......",
    bassWave: "sine",
    leadWave: "triangle",
    leadOctave: 1,
    swing: 0.2,
    cutoff: 700,
    pad: true,
  },
  "repository-hoarder": {
    genre: "chiptune",
    bpm: 140,
    root: 48,
    keyName: "C major",
    scale: MAJOR,
    progression: [0, 4, 5, 3],
    kick: "x...x...x...x...",
    snare: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
    bass: "x.x.x.x.x.x.x.x.",
    bassWave: "square",
    leadWave: "square",
    leadOctave: 2,
    swing: 0,
    cutoff: 3000,
    pad: false,
  },
  architect: {
    genre: "ambient minimal",
    bpm: 92,
    root: 52,
    keyName: "E lydian",
    scale: LYDIAN,
    progression: [0, 1, 0, 4],
    kick: "x.........x.....",
    snare: "................",
    hat: "....x.......x...",
    bass: "x.......x.......",
    bassWave: "sine",
    leadWave: "sine",
    leadOctave: 2,
    swing: 0,
    cutoff: 1000,
    pad: true,
  },
  "open-source-warrior": {
    genre: "synthwave",
    bpm: 108,
    root: 45,
    keyName: "A minor",
    scale: MINOR,
    progression: [0, 5, 2, 6],
    kick: "x...x...x...x...",
    snare: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
    bass: "x.x.x.x.x.x.x.x.",
    bassWave: "sawtooth",
    leadWave: "sawtooth",
    leadOctave: 2,
    swing: 0,
    cutoff: 1200,
    pad: true,
  },
  "bug-whisperer": {
    genre: "glitch",
    bpm: 100,
    root: 46,
    keyName: "B♭ phrygian",
    scale: PHRYGIAN,
    progression: [0, 1, 0, 6],
    kick: "x..x..x...x..x..",
    snare: "....x..x....x...",
    hat: "x.xxx.x..xx.x.xx",
    bass: "x..x......x.....",
    bassWave: "square",
    leadWave: "triangle",
    leadOctave: 2,
    swing: 0,
    cutoff: 1600,
    pad: false,
  },
  "weekend-hacker": {
    genre: "house",
    bpm: 122,
    root: 50,
    keyName: "D dorian",
    scale: DORIAN,
    progression: [0, 3, 4, 3],
    kick: "x...x...x...x...",
    snare: "....x.......x...",
    hat: "..x...x...x...x.",
    bass: "x..x..x.x..x..x.",
    bassWave: "sawtooth",
    leadWave: "triangle",
    leadOctave: 2,
    swing: 0.08,
    cutoff: 1100,
    pad: true,
  },
  "steady-builder": {
    genre: "boom bap",
    bpm: 88,
    root: 48,
    keyName: "C minor",
    scale: MINOR,
    progression: [0, 5, 3, 4],
    kick: "x.....x...x.....",
    snare: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
    bass: "x.....x...x.....",
    bassWave: "sine",
    leadWave: "triangle",
    leadOctave: 1,
    swing: 0.22,
    cutoff: 800,
    pad: true,
  },
  sprinter: {
    genre: "drum and bass",
    bpm: 172,
    root: 45,
    keyName: "A minor",
    scale: MINOR,
    progression: [0, 5, 3, 4],
    kick: "x.........x.....",
    snare: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
    bass: "x.......x.x.....",
    bassWave: "sawtooth",
    leadWave: "square",
    leadOctave: 2,
    swing: 0,
    cutoff: 900,
    pad: false,
  },
  "quiet-year": {
    genre: "ambient",
    bpm: 64,
    root: 48,
    keyName: "C major",
    scale: MAJOR_PENTA,
    progression: [0, 3, 1, 2],
    kick: "................",
    snare: "................",
    hat: "................",
    bass: "x...............",
    bassWave: "sine",
    leadWave: "sine",
    leadOctave: 2,
    swing: 0,
    cutoff: 700,
    pad: true,
  },
};
