/**
 * Turns a contribution calendar into a song. One bar per week of the year;
 * each day becomes a note on its own sixteenth, pitched by how busy it was.
 * Empty days are rests, so a quiet week really is quiet. Pure and
 * client-safe.
 */
import type { ContributionDay, PersonalityId } from "@/lib/wrapped/types";
import { PRESETS, type Preset } from "./presets";

export interface NoteEvent {
  /** Step within the bar, 0–15. */
  step: number;
  midi: number;
  /** 0–1. */
  velocity: number;
}

export interface Bar {
  /** MIDI note of this bar's chord root (bass octave). */
  chordRoot: number;
  /** Chord tones for the pad, in a middle register. */
  chord: number[];
  lead: NoteEvent[];
}

export interface Song {
  preset: Preset;
  bars: Bar[];
}

/** Day of the week → step. Seven days spread across a 16-step bar. */
const DAY_STEPS = [0, 2, 4, 6, 8, 10, 12];

/** MIDI note for a scale degree (can exceed the scale length: wraps up an octave). */
export function degreeToMidi(preset: Preset, degree: number, octave = 0): number {
  const size = preset.scale.length;
  const wrapped = ((degree % size) + size) % size;
  const octaves = Math.floor(degree / size);
  return preset.root + preset.scale[wrapped] + 12 * (octave + octaves);
}

export function composeSong(calendar: ContributionDay[], personality: PersonalityId): Song {
  const preset = PRESETS[personality];

  // Group days into Sunday-started weeks, the same shape as the graph.
  const weeks: ContributionDay[][] = [];
  for (const day of calendar) {
    if (weeks.length === 0 || day.weekday === 0) weeks.push([]);
    weeks[weeks.length - 1].push(day);
  }

  const bars = weeks.map((week, index): Bar => {
    const degree = preset.progression[index % preset.progression.length];
    const lead = week
      .filter((day) => day.level > 0)
      .map((day) => ({
        step: DAY_STEPS[day.weekday],
        // Busier days climb the chord: level 1 = root, 4 = two chord tones up.
        midi: degreeToMidi(preset, degree + (day.level - 1) * 2 + (day.weekday % 2), preset.leadOctave),
        velocity: 0.35 + day.level * 0.15,
      }));

    return {
      chordRoot: degreeToMidi(preset, degree, -1),
      chord: [0, 2, 4].map((offset) => degreeToMidi(preset, degree + offset, 1)),
      lead,
    };
  });

  return { preset, bars: bars.length > 0 ? bars : [{ chordRoot: preset.root - 12, chord: [], lead: [] }] };
}
