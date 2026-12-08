import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SongPlayer } from "@/components/song/song-player";
import { WrappedError } from "@/components/wrapped/wrapped-error";
import { WrappedLoading } from "@/components/wrapped/wrapped-loading";
import { normalizeUsername } from "@/lib/github/username";
import { ogImagePath, songPath } from "@/lib/share/urls";
import { getWrapped } from "@/lib/wrapped/get-wrapped";

/** /<username>/song: the year's generated soundtrack, with the graph as the score. */
export default function SongPage({ params }: PageProps<"/[username]/song">) {
  return (
    <Suspense fallback={<WrappedLoading />}>
      {params.then(({ username }) => (
        <Song username={username} />
      ))}
    </Suspense>
  );
}

async function Song({ username }: { username: string }) {
  const login = normalizeUsername(decodeURIComponent(username));
  if (!login) notFound();

  const result = await getWrapped(login);
  if (!result.ok) return <WrappedError error={result.error} username={login} />;
  return <SongPlayer data={result.data} />;
}

export async function generateMetadata({ params }: PageProps<"/[username]/song">): Promise<Metadata> {
  const { username } = await params;
  const login = normalizeUsername(decodeURIComponent(username));
  if (!login) return { title: "Not a GitHub username" };

  const title = `${login}'s 2026, as a song`;
  return {
    title,
    description: `${login}'s public 2026 on GitHub, turned into music: one bar per week, one note per active day.`,
    alternates: { canonical: songPath(login) },
    openGraph: { title, type: "music.song", url: songPath(login), images: [ogImagePath(login)] },
  };
}
