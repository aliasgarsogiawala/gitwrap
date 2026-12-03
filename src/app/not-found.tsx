import Link from "next/link";

import { Wordmark } from "@/components/ui/wordmark";

export default function NotFound() {
  return (
    <main data-surface="tangerine" className="flex min-h-dvh flex-col px-5 py-5 sm:px-10 sm:py-8">
      <Wordmark />
      <div className="flex flex-1 flex-col justify-center gap-6 py-12">
        <p
          aria-hidden="true"
          className="font-black leading-[0.8] tracking-crush"
          style={{ fontStretch: "55%", fontSize: "min(calc((100cqw - 2.5rem) / 1.45), 45svh)" }}
        >
          404
        </p>
        <h1 className="max-w-[24ch] text-headline font-extrabold tracking-tight">
          Nothing at this address, and it cannot be a GitHub username either.
        </h1>
        <Link href="/" className="self-start bg-ink px-6 py-4 text-lg font-extrabold text-tangerine">
          Look someone up
        </Link>
      </div>
    </main>
  );
}
