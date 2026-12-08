/**
 * Canonical URLs for sharing. A Wrapped lives at /<username>, so the share
 * link is the experience itself, and its Open Graph image is generated per
 * username by app/[username]/opengraph-image.tsx.
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export const wrappedPath = (login: string) => `/${login.toLowerCase()}`;

/** Portrait 1080×1920 story card, in one of the card colours. */
export const cardImagePath = (login: string, surface: string) =>
  `/api/card/${login.toLowerCase()}?surface=${surface}`;

export const ogImagePath = (login: string) => `${wrappedPath(login)}/opengraph-image`;

/** Head-to-head between two people. */
export const versusPath = (a: string, b: string) => `/${a.toLowerCase()}/vs/${b.toLowerCase()}`;

/** A person's year as a song, with the graph lighting up in time. */
export const songPath = (login: string) => `${wrappedPath(login)}/song`;
