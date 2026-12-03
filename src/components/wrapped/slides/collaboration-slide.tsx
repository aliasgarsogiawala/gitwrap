"use client";

import { motion } from "motion/react";

import { CountUp } from "@/components/ui/count-up";
import { Rise } from "@/components/ui/rise";
import { plural } from "@/lib/format";
import { valueOf } from "@/lib/wrapped/metric";
import type { SlideProps } from "./types";

function collaborationLine(prs: number, merged: number, issues: number, reviews: number): string {
  if (reviews > prs && reviews >= 10) return "You review more than you ship. Teams love that.";
  if (issues > prs && issues >= 5) return "You notice what others miss, and write it down.";
  if (merged >= 20) return "Pull request, review, merge, repeat.";
  if (prs + issues + reviews < 5) return "A solo year, mostly. That counts too.";
  return "Not just commits.";
}

/** Pull requests, merges, issues and reviews as four big numbers. */
export function CollaborationSlide({ data }: SlideProps) {
  const prs = valueOf(data.contributions.pullRequests) ?? 0;
  const merged = valueOf(data.pullRequests.merged) ?? 0;
  const issues = valueOf(data.contributions.issues) ?? 0;
  const reviews = valueOf(data.contributions.reviews) ?? 0;
  const external = valueOf(data.repositories.externalReposContributedTo) ?? 0;

  const figures = [
    { value: prs, label: plural(prs, "pull request") + " opened" },
    { value: merged, label: `public ${plural(merged, "PR")} merged` },
    { value: issues, label: plural(issues, "issue") + " opened" },
    { value: reviews, label: plural(reviews, "review") + " given" },
  ];

  return (
    <div className="flex h-full flex-col justify-center gap-7 px-5">
      <h2 className="text-headline font-extrabold tracking-tight">
        <Rise delay={0.1}>Beyond</Rise>
        <Rise delay={0.18}>the commits</Rise>
      </h2>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-6">
        {figures.map((figure, i) => (
          <div key={figure.label} className="flex flex-col-reverse border-t-[3px] border-current pt-2">
            <dt className="text-sm font-bold">{figure.label}</dt>
            <dd>
              <CountUp
                value={figure.value}
                delay={0.3 + i * 0.12}
                duration={1.1}
                className="block font-black leading-[0.9] tracking-crush"
                style={{ fontStretch: "60%", fontSize: "min(24cqw, 8rem)" }}
              />
            </dd>
          </div>
        ))}
      </dl>

      <motion.div
        className="flex flex-col gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
      >
        <p className="text-lg font-bold">{collaborationLine(prs, merged, issues, reviews)}</p>
        {external > 0 && (
          <p className="text-base">
            You also pushed commits to {external} public {plural(external, "repo")} owned by someone else.
          </p>
        )}
      </motion.div>
    </div>
  );
}
