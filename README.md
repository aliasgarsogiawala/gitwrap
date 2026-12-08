# GitHub Wrapped 2026

Type a GitHub username and get its public 2026 played back as a full-screen story, with a soundtrack generated from the contribution graph, a Git twin among well-known developers, and a card you can share. No sign-in.

Inspired by [git-wrapped.com](https://git-wrapped.com). Credit to them for the idea; this is an independent take with its own design, a generated soundtrack and twin matching.

## Run it

```bash
cp .env.example .env.local   # then set GITHUB_TOKEN
npm install
npm run dev                  # http://localhost:3000
```

`GITHUB_TOKEN` is read only on the server (`src/lib/github/client.ts` imports `server-only`). Use a fine-grained token with **no repository access** ("Public repositories (read-only)"), ideally from a dedicated account. If the token belongs to the person being looked up, GitHub also returns their private totals: private repos are filtered out of every per-repo figure, but the calendar total still counts private work. The contributions slide says so on screen.

On Vercel, add `GITHUB_TOKEN` to the project's environment variables. `NEXT_PUBLIC_SITE_URL` is optional because share links fall back to the production domain.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Landing page with the username form (static). |
| `/<username>` | The Wrapped experience, which is also the share link. Static shell, data streams in. |
| `/<username>/opengraph-image` | Per-user 1200×630 link preview image. |
| `/api/card/<username>?surface=gum` | Portrait 1080×1920 story card (`gum`, `cobalt`, `sun`, `mint`, `ink`), the "Save image" download. |
| `/api/wrapped/<username>` | The same data as JSON, with proper status codes (400/404/429/502). |

## How the code is laid out

```
src/lib/github/      transport + GitHub-specific queries (server only)
  client.ts          auth, timeouts, retries, rate-limit and error mapping
  queries.ts         GraphQL documents + raw response types
  fetch-year.ts      one user's year: profile, calendar, repos (paginated), commit-time sample
  username.ts        username validation (safe on the client)
src/lib/wrapped/     everything GitHub-agnostic
  types.ts           the WrappedData contract, every stat is a Metric
  normalize.ts       raw GitHub data → WrappedData (the only file that knows both)
  stats.ts           pure functions: streaks, busiest day/month, languages, hours
  personality.ts     rule-based personality, highest score wins
  achievements.ts    rule-based achievements
  get-wrapped.ts     cached entry point used by the page, API and OG image
src/components/
  landing/           landing page
  wrapped/           player, loading/error screens, share actions
  wrapped/slides/    one file per slide + registry.ts (running order)
  ui/                CountUp, Rise, MetricNote, Wordmark
src/lib/twin/        Git twin: pool of well-known developers, similarity, cached lookup
src/lib/music/       soundtrack: presets per personality, composer, Web Audio engine
src/lib/motion/      easing, presets, hydration-safe reduced-motion hook
src/lib/share/       share URLs + static fonts for the OG renderer
src/lib/design/      pixel type for drawing text in contribution squares
```

## Honest numbers

Every statistic is a `Metric` with a status, and slides must respect it:

- `exact`: counted from GitHub data for the period (calendar, totals, streaks, repos created, merged public PRs).
- `estimate`: derived from repository-level data. Languages are the byte mix of the public repos the user committed to, weighted by their commits.
- `sample`: from a bounded sample. Commit hours come from up to 100 commits on the default branch of the 6 busiest public repos. GitHub's API returns those times in UTC, so the author's offset is read from one commit patch header (`Date: … +0530`) and applied.
- `unavailable`: not exposed, or not fetched yet (stars earned this year on older repos). Hide it or say why. Never fill it in.

`MetricNote` renders the tag. A slide with `isAvailable` returning false is skipped for that user.

The period is January 1, 2026 to now, or to December 31 once the year is over (`period.ts`).

## Caching and rate limits

`getWrapped` uses `"use cache: remote"`, so one shared copy per username serves every instance (on Vercel this uses the platform cache). Lifetimes: successful results `hours`, unknown users `minutes`, rate limits and outages 30–60 s. Errors are returned as values, never thrown, because thrown errors lose their class across the cache boundary. Invalidate one user with `revalidateTag(wrappedCacheTag(login))`.

A cold lookup is 2 GraphQL requests and 1 REST request for most users, plus one more GraphQL request per 100 public repos created this year (up to 5 pages).

## Design system

- **Type**: Anybody, one variable family. The width axis (`font-stretch`, 50–150%) is the expressive tool: condensed for loud numbers, expanded for contrast, and `CountUp` widens digits as they count.
- **Colour**: full-strength surfaces, one per slide: `cobalt`, `sun`, `ink`, `gum`, `tangerine`. Set `data-surface` and the background, text and five contribution-cell levels (`--cell-0` … `--cell-4`) follow. Tokens are in `src/app/globals.css`.
- **Motif**: the contribution square (`.cell` + `data-level`). The landing draws 2026 into a year of squares, re-seeded from the username as it is typed.
- **Layout**: slides are portrait compositions. Phones get them full screen. Wide screens get the same slide in a 9:16 frame, which is a size container, so slide type is sized in `cqw`.
- **Motion**: one orchestrated entrance per slide (type rising out of masks, cells sweeping in by week). `prefers-reduced-motion` keeps opacity changes, drops movement, and the final numbers are in the server HTML.

## Adding a slide

1. Create `src/components/wrapped/slides/<name>-slide.tsx` taking `SlideProps`.
2. Add it to `SLIDES` in `registry.ts` with a surface, a duration and `isAvailable` if its data can be missing.

Current running order (slides without data are skipped, so a quiet year gets a shorter story):

| # | Slide | Surface | Insight |
| --- | --- | --- | --- |
| 1 | intro | cobalt | Avatar, greeting, which year on GitHub this is |
| 2 | contributions | sun | Total, counting up, split into commits, PRs, issues, reviews, private |
| 3 | heatmap | ink | The year as a tower of squares, streak and busiest day outlined |
| 4 | streak | tangerine | Longest streak drawn one square per day, current streak, longest break |
| 5 | months | cobalt | Busiest month skyline, biggest week, quietest finished month |
| 6 | weekdays | mint | "You are a Tuesday person", weekday bars, weekend share |
| 7 | hours | lilac | Peak commit hour from the sample, late-night share |
| 8 | languages | sun | Ranked languages (estimate) |
| 9 | repos | ink | Top repos by commits, new repos and their stars |
| 10 | collaboration | tangerine | PRs opened, public PRs merged, issues, reviews, outside repos |
| 11 | achievements | cobalt | Unlocked achievements with generated pixel badges |
| 12 | personality | ink | The reveal, evidence, runner-up personalities, the soundtrack explained |
| 13 | anthem | tangerine | A Def Leppard anthem picked by personality, in Spotify's official player |
| 14 | twin | sun | Closest match among 20 well-known developers, match %, shared traits |
| 15 | summary | gum | The shareable card in 5 colours: personality, year graph, twin, six highlights |

Copy lines that react to the numbers live next to each slide (e.g. `streakLine`, `hourLine`, `weekendLine`). Charts are drawn with `CellBar`, so they are made of the same squares as the year.

## Git twin

`lib/twin/pool.ts` lists 20 well-known developers. Their 2026 data comes through the same cached `getWrapped`, refreshed daily (`getPoolProfiles`, `cacheLife("days")`). Each profile becomes about nine 0–1 features (volume, consistency, streak, peak hour, weekend share, PR and review share, outside repos, new repos), compared by weighted distance, with a bonus for the same top language. The closest one wins, and the traits that are closest become the "you both…" lines. The UI calls it a match "just for fun", not a ranking, and the only comparison claim is a real count ("you out-contributed 5 of the 20").

The first lookup of the day fetches the whole pool (about 50 s cold). The twin is not part of the page render: the story fetches it from `/api/twin/<username>` in the browser when it starts, so it loads while the story plays. Keep it that way. Doing the pool fetch inside the page held the response open and tripped the dev server's `use cache` hang detector ("A use cache function is awaiting a promise created outside it") whenever the pool was cold. A daily scheduled request to any `/<username>` page would keep it warm.

## Soundtrack

No audio files. `composer.ts` turns the calendar into a song: one bar per week, one note per active day on its weekday's sixteenth, pitched by contribution level, so quiet weeks are literally quiet. `presets.ts` gives each personality a genre (techno for the Commit Machine, lo-fi for the Midnight Developer, chiptune for the Repository Hoarder, and so on). `engine.ts` synthesises kick, snare, hats, bass, lead (with echo) and pads with the Web Audio API, scheduled ahead on the audio clock. Browsers only allow audio after a user gesture, so `lib/music/audio-context.ts` unlocks one shared AudioContext on the landing page's Play click: people arriving from the landing page hear the soundtrack as the story starts. Anyone opening a shared link hears it after their first tap or key press. Muting is remembered for the session, iOS is asked to play through the silent switch, and sound pauses while the tab is hidden.

Testing on a phone: open `http://<your Mac's IP>:3000` (see `ipconfig getifaddr en0`). `allowedDevOrigins` in `next.config.ts` lets home-network addresses use the dev server.

## Anthems

`lib/music/anthems.ts` maps each personality to one of Def Leppard's top tracks on Spotify (IDs taken from their official artist page and checked against Spotify's oEmbed). The anthem slide uses Spotify's own embed through the iFrame API: Spotify holds the licence, logged-out visitors hear a 30-second preview and logged-in visitors the full song. Pressing play stops the generated soundtrack and holds the story on that slide. Never bundle the recordings or recreate the songs in the synth: that would be unlicensed use. The card and summary name the anthem as text only.

## Next steps

- Head to head: `/<a>/vs/<b>` using the same similarity code.
- Pre-warm the twin pool with a daily Vercel Schedule.
- Stars earned this year on older repos (stargazer timelines, paginated, capped).
- Organisation accounts (`user(login)` does not resolve them today).
- Invalid usernames return 200 with the not-found UI because the page streams. A small `proxy.ts` check could return a real 404 before rendering.

The Anybody font files in `src/lib/share/fonts` are under the SIL Open Font License. This project is not affiliated with GitHub.
