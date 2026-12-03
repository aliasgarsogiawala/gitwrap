import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WrappedError } from "@/components/wrapped/wrapped-error";
import { WrappedLoading } from "@/components/wrapped/wrapped-loading";
import { WrappedPlayer } from "@/components/wrapped/wrapped-player";
import { normalizeUsername } from "@/lib/github/username";
import { wrappedPath } from "@/lib/share/urls";
import { getWrapped } from "@/lib/wrapped/get-wrapped";

/**
 * /<username> is both the experience and the share link. The shell renders
 * instantly; GitHub data streams in behind the loading screen.
 */
export default function WrappedPage({ params }: PageProps<"/[username]">) {
  return (
    <Suspense fallback={<WrappedLoading />}>
      {params.then(({ username }) => (
        <Wrapped username={username} />
      ))}
    </Suspense>
  );
}

async function Wrapped({ username }: { username: string }) {
  const login = normalizeUsername(decodeURIComponent(username));
  if (!login) notFound();

  const result = await getWrapped(login);
  if (!result.ok) return <WrappedError error={result.error} username={login} />;
  return <WrappedPlayer data={result.data} />;
}

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  const { username } = await params;
  const login = normalizeUsername(decodeURIComponent(username));
  if (!login) return { title: "Not a GitHub username" };

  const title = `${login}'s 2026 on GitHub`;
  return {
    title,
    description: `Replay ${login}'s public 2026 on GitHub: contributions, streaks, languages and developer personality.`,
    alternates: { canonical: wrappedPath(login) },
    // Setting openGraph replaces the root one, so restate it. The image comes
    // from opengraph-image.tsx in this segment.
    openGraph: { title, type: "profile", url: wrappedPath(login) },
  };
}
