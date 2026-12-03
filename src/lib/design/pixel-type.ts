/**
 * A seven-row pixel face, the height of a GitHub contribution graph, so text
 * can be "drawn" into a year of squares. Each glyph is five columns wide.
 */
const GLYPHS: Record<string, string[]> = {
  "0": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
};

export const GRID_ROWS = 7;
/** Weeks in a year, the width of a contribution graph. */
export const GRID_WEEKS = 53;

/**
 * Set of "col:row" keys lit by `text`, centred in a grid `columns` wide.
 * Glyphs are separated by `spacing` empty columns.
 */
export function pixelText(text: string, columns = GRID_WEEKS, spacing = 2): Set<string> {
  const glyphs = [...text].map((char) => GLYPHS[char]).filter(Boolean);
  const width = glyphs.length * 5 + Math.max(0, glyphs.length - 1) * spacing;
  const start = Math.floor((columns - width) / 2);
  const lit = new Set<string>();

  glyphs.forEach((glyph, index) => {
    const offset = start + index * (5 + spacing);
    glyph.forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (pixel === "#") lit.add(`${offset + x}:${y}`);
      });
    });
  });
  return lit;
}

/** Small deterministic PRNG (mulberry32) seeded from a string. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Background noise levels that look like a plausible contribution graph. */
export function noiseLevel(random: () => number): 0 | 1 | 2 | 3 {
  const r = random();
  if (r < 0.55) return 0;
  if (r < 0.85) return 1;
  if (r < 0.97) return 2;
  return 3;
}
