import { seededRandom } from "@/lib/design/pixel-type";

/**
 * A 5×5 mirrored pixel mark generated from an id, like a tiny identicon in
 * contribution squares. Same id, same mark, on every device.
 */
export function PixelBadge({ id, className = "" }: { id: string; className?: string }) {
  const random = seededRandom(id);
  const half = Array.from({ length: 15 }, () => random());
  const levels = Array.from({ length: 25 }, (_, i) => {
    const row = Math.floor(i / 5);
    const col = i % 5;
    const r = half[row * 3 + (col < 3 ? col : 4 - col)];
    return r > 0.55 ? 4 : r > 0.3 ? 2 : 0;
  });

  return (
    <span aria-hidden="true" className={`grid shrink-0 grid-cols-5 gap-[2px] ${className}`}>
      {levels.map((level, i) => (
        <span key={i} className="cell" data-level={level} />
      ))}
    </span>
  );
}
