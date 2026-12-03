import Link from "next/link";

import { Wordmark } from "@/components/ui/wordmark";
import type { WrappedError as WrappedErrorData } from "@/lib/wrapped/types";

const COPY: Record<WrappedErrorData["code"], (login: string) => { title: string; body: string }> = {
  invalid_username: () => ({
    title: "That is not a username",
    body: "GitHub usernames use letters, numbers and single hyphens, up to 39 characters.",
  }),
  not_found: (login) => ({
    title: `No one called ${login}`,
    body: "GitHub has no user with that name. Check the spelling. Organisations are not supported yet, only people.",
  }),
  rate_limited: () => ({
    title: "Too many people at once",
    body: "This site has used its GitHub allowance for the moment. Try again in a few minutes.",
  }),
  missing_token: () => ({
    title: "The server has no GitHub token",
    body: "Set GITHUB_TOKEN in the environment (see .env.example) and restart.",
  }),
  unauthorized: () => ({
    title: "GitHub rejected the server token",
    body: "The GITHUB_TOKEN in the environment is invalid or expired. Replace it and redeploy.",
  }),
  upstream: () => ({
    title: "GitHub did not answer properly",
    body: "Something went wrong between this site and GitHub. Try again in a moment.",
  }),
};

export function WrappedError({ error, username }: { error: WrappedErrorData; username: string }) {
  const { title, body } = COPY[error.code](username);
  const retryTime =
    error.retryAt &&
    new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(error.retryAt));

  return (
    <main data-surface="tangerine" className="flex min-h-dvh flex-col px-5 py-5 sm:px-10 sm:py-8">
      <Wordmark />
      <div className="flex flex-1 flex-col justify-center gap-6 py-12">
        <h1
          className="max-w-[16ch] break-words text-headline font-black tracking-tight"
          style={{ fontStretch: "84%" }}
        >
          {title}
        </h1>
        <p className="max-w-[44ch] text-lg sm:text-xl">
          {body}
          {retryTime && ` GitHub resets the limit at about ${retryTime}.`}
        </p>
        <Link href="/" className="self-start bg-ink px-6 py-4 text-lg font-extrabold text-tangerine">
          Try another username
        </Link>
      </div>
    </main>
  );
}
