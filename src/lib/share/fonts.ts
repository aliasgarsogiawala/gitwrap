import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Static Anybody instances (SIL OFL) for satori, which cannot read variable
 * fonts. Returned as plain Uint8Arrays: a Buffer would cross the cache
 * boundary as JSON.
 */
export async function loadCardFonts() {
  "use cache";
  const dir = join(process.cwd(), "src/lib/share/fonts");
  const [black, bold] = await Promise.all([
    readFile(join(dir, "anybody-condensed-black.ttf")),
    readFile(join(dir, "anybody-bold.ttf")),
  ]);
  return { black: new Uint8Array(black), bold: new Uint8Array(bold) };
}

export async function cardFontOptions() {
  const fonts = await loadCardFonts();
  return [
    {
      name: "Anybody Condensed",
      data: fonts.black.slice().buffer,
      weight: 900 as const,
      style: "normal" as const,
    },
    { name: "Anybody", data: fonts.bold.slice().buffer, weight: 700 as const, style: "normal" as const },
  ];
}
