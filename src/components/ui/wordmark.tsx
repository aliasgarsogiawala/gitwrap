import Link from "next/link";

/** Four squares, one lit, and the name. */
export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
      <span aria-hidden="true" className="grid grid-cols-2 gap-[3px]">
        <span className="cell size-[9px]" data-level="1" />
        <span className="cell size-[9px]" data-level="4" />
        <span className="cell size-[9px]" data-level="3" />
        <span className="cell size-[9px]" data-level="2" />
      </span>
      <span style={{ fontStretch: "115%" }}>Wrapped</span>
    </Link>
  );
}
