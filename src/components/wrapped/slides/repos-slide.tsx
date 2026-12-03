"use client";

import { Star } from "lucide-react";
import { motion } from "motion/react";

import { CellBar } from "@/components/ui/cell-bar";
import { Rise } from "@/components/ui/rise";
import { formatNumber, plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { SlideProps } from "./types";

/** Where the commits went, then what was started from scratch. */
export function ReposSlide({ data }: SlideProps) {
  const top = (valueOf(data.repositories.topContributed) ?? []).slice(0, 5);
  const created = valueOf(data.repositories.createdThisYear) ?? [];
  const newStars = valueOf(data.repositories.starsOnNewRepos) ?? 0;
  const favourite = [...created].sort((a, b) => b.stars - a.stars)[0];
  const max = top[0]?.commits ?? 0;

  return (
    <div className="flex h-full flex-col justify-center gap-6 px-5">
      <h2 className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>Where your</Rise>
        <Rise delay={0.18}>commits went</Rise>
      </h2>

      {top.length > 0 && (
        <ol className="flex flex-col gap-4">
          {top.map((repo, i) => {
            const [owner, name] = repo.nameWithOwner.split("/");
            return (
              <motion.li
                key={repo.nameWithOwner}
                className="flex flex-col gap-1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate">
                    {!repo.isOwn && <span className="text-sm opacity-60">{owner}/</span>}
                    <span className="text-xl font-extrabold" style={{ fontStretch: "85%" }}>
                      {name}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-sm font-bold tabular-nums">
                    {repo.stars > 0 && (
                      <span className="flex items-center gap-0.5 opacity-70">
                        <Star className="size-3.5" aria-label="stars" />
                        {formatNumber(repo.stars)}
                      </span>
                    )}
                    {formatNumber(repo.commits)} {plural(repo.commits, "commit")}
                  </span>
                </span>
                <CellBar
                  value={repo.commits}
                  max={max}
                  cells={24}
                  level={i === 0 ? 4 : 2}
                  delay={10 + i * 3}
                />
              </motion.li>
            );
          })}
        </ol>
      )}

      {created.length > 0 && (
        <motion.div
          className="flex flex-col gap-1 border-t-2 border-current pt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <p className="text-lg font-bold">
            You started {formatNumber(created.length)} new public {plural(created.length, "repo")}
            {newStars > 0
              ? `, and they picked up ${formatNumber(newStars)} ${plural(newStars, "star")}.`
              : "."}
          </p>
          {favourite && favourite.stars > 0 && (
            <p className="text-base opacity-80">
              The favourite: {favourite.nameWithOwner.split("/")[1]}, with {formatNumber(favourite.stars)}{" "}
              {plural(favourite.stars, "star")}.
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}
