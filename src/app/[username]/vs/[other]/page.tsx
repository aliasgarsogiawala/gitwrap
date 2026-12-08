import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Wordmark } from "@/components/ui/wordmark";
import { CompareForm } from "@/components/versus/compare-form";
import { VersusShare } from "@/components/versus/versus-share";
import { WrappedLoading } from "@/components/wrapped/wrapped-loading";
import { normalizeUsername } from "@/lib/github/username";
import { versusPath, wrappedPath } from "@/lib/share/urls";
import { buildVersus } from "@/lib/versus/compare";
import { getWrapped } from "@/lib/wrapped/get-wrapped";
import type { WrappedData, WrappedResult } from "@/lib/wrapped/types";

/**
 * /<a>/vs/<b>: two people's public year side by side, with a score and how
 * alike they are. Both lookups go through the same cache as the stories.
 */
export default function VersusPage({ params }: PageProps<"/[username]/vs/[other]">) {
  return (
    <Suspense fallback={<WrappedLoading />}>
      {params.then(({ username, other }) => (
        <Versus a={username} b={other} />
      ))}
    </Suspense>
  );
}

function parse(a: string, b: string) {
  return [normalizeUsername(decodeURIComponent(a)), normalizeUsername(decodeURIComponent(b))] as const;
}

async function Versus({ a, b }: { a: string; b: string }) {
  const [loginA, loginB] = parse(a, b);
  if (!loginA || !loginB) notFound();
  if (loginA === loginB) redirect(wrappedPath(loginA));

  const [resultA, resultB] = await Promise.all([getWrapped(loginA), getWrapped(loginB)]);
  if (!resultA.ok || !resultB.ok) {
    return <VersusError results={[resultA, resultB]} logins={[loginA, loginB]} />;
  }
  return <VersusView a={resultA.data} b={resultB.data} />;
}

function VersusView({ a, b }: { a: WrappedData; b: WrappedData }) {
  const { rows, score, categories, match } = buildVersus(a, b);
  const leader = score.a === score.b ? null : score.a > score.b ? a : b;

  return (
    <main data-surface="ink" className="min-h-dvh px-5 pb-12 pt-5 sm:px-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex items-center justify-between">
          <Wordmark />
          <span className="text-sm font-semibold opacity-70">Head to head, {a.period.year}</span>
        </header>

        {/* Names get half the width each and truncate; "vs" sits between the avatars, not the names. */}
        <section className="relative grid grid-cols-2 gap-6">
          <Person data={a} align="left" />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2 -translate-x-1/2 font-black uppercase leading-none text-sun sm:top-4"
            style={{ fontStretch: "60%", fontSize: "min(12vw, 4.5rem)" }}
          >
            vs
          </span>
          <Person data={b} align="right" />
        </section>

        <section className="flex flex-col gap-2">
          <p
            className="font-black leading-[0.85] tracking-crush"
            style={{ fontStretch: "60%", fontSize: "min(22vw, 9rem)" }}
          >
            {score.a}–{score.b}
          </p>
          <p className="text-headline font-extrabold leading-none tracking-tight">
            {leader ? `@${leader.profile.login} takes it.` : "Dead even."}
          </p>
          <p className="text-lg">
            {categories} categories where more is better. The rest is about style.
          </p>
        </section>

        <section aria-label="Category by category">
          <dl className="flex flex-col">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-3 border-t-2 border-current/25 py-3"
              >
                <dd
                  className={`truncate text-2xl font-black sm:text-3xl ${row.winner === "a" ? "text-sun" : row.winner ? "opacity-60" : ""}`}
                  style={{ fontStretch: "70%" }}
                >
                  {row.a}
                </dd>
                <dt className="text-center text-sm font-bold uppercase tracking-wide opacity-80">{row.label}</dt>
                <dd
                  className={`truncate text-right text-2xl font-black sm:text-3xl ${row.winner === "b" ? "text-sun" : row.winner ? "opacity-60" : ""}`}
                  style={{ fontStretch: "70%" }}
                >
                  {row.b}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-3 border-t-[3px] border-current pt-6">
          <p className="text-xl font-extrabold">
            {match.similarity}% alike <span className="text-sm font-semibold opacity-70">(just for fun)</span>
          </p>
          {match.traits.length > 0 ? (
            <ul className="flex flex-col gap-1 text-base">
              {match.traits.map((trait) => (
                <li key={trait} className="flex items-center gap-2">
                  <span className="cell size-2.5" data-level={4} aria-hidden="true" />
                  {trait}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-base">Not much in common this year. Opposites.</p>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <VersusShare a={a.profile.login} b={b.profile.login} />
          <div className="flex flex-wrap gap-2">
            {[a, b].map((data) => (
              <Link
                key={data.profile.login}
                href={wrappedPath(data.profile.login)}
                className="border-2 border-current px-4 py-3 font-bold"
              >
                Watch @{data.profile.login}&apos;s story
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-base font-bold">Put @{a.profile.login} up against someone else</p>
            <CompareForm login={a.profile.login} from="versus" className="max-w-md" />
          </div>
        </section>
      </div>
    </main>
  );
}

function Person({ data, align }: { data: WrappedData; align: "left" | "right" }) {
  const right = align === "right";
  return (
    <div className={`flex min-w-0 flex-col gap-3 ${right ? "items-end text-right" : ""}`}>
      <Image
        src={data.profile.avatarUrl}
        alt=""
        width={96}
        height={96}
        className="size-16 object-cover sm:size-24"
      />
      <div className="w-full min-w-0">
        <p className="truncate text-xl font-extrabold sm:text-2xl">@{data.profile.login}</p>
        <p className="truncate text-sm font-semibold text-gum">{data.personality.title}</p>
      </div>
    </div>
  );
}

function VersusError({ results, logins }: { results: [WrappedResult, WrappedResult]; logins: [string, string] }) {
  const problems = results
    .map((result, i) => (result.ok ? null : { login: logins[i], message: result.error.message }))
    .filter((p): p is { login: string; message: string } => p !== null);

  return (
    <main data-surface="tangerine" className="flex min-h-dvh flex-col justify-center gap-6 px-5 sm:px-10">
      <h1
        className="font-black leading-[0.85] tracking-crush"
        style={{ fontStretch: "60%", fontSize: "min(20vw, 8rem)" }}
      >
        No match today
      </h1>
      <ul className="flex flex-col gap-2 text-lg font-semibold">
        {problems.map((p) => (
          <li key={p.login}>
            @{p.login}: {p.message}
          </li>
        ))}
      </ul>
      <Link href="/" className="self-start bg-ink px-6 py-4 text-lg font-extrabold text-tangerine">
        Try other usernames
      </Link>
    </main>
  );
}

export async function generateMetadata({ params }: PageProps<"/[username]/vs/[other]">): Promise<Metadata> {
  const { username, other } = await params;
  const [a, b] = parse(username, other);
  if (!a || !b) return { title: "Not a GitHub username" };
  const title = `@${a} vs @${b}`;
  return {
    title,
    description: `${a} and ${b} head to head on GitHub in 2026: contributions, streaks, reviews and more.`,
    alternates: { canonical: versusPath(a, b) },
    openGraph: { title, type: "website", url: versusPath(a, b) },
  };
}
