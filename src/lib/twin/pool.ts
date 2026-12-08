/**
 * Well-known developers a Wrapped can be matched against. Each is matched on
 * their real public 2026 activity, fetched and cached like anyone else's.
 * Blurbs are stable public facts; keep them that way (no job titles that
 * change). Personal accounts only: organisations do not resolve.
 */
export interface PoolMember {
  login: string;
  blurb: string;
}

export const TWIN_POOL: PoolMember[] = [
  { login: "torvalds", blurb: "Creator of Linux and Git" },
  { login: "gaearon", blurb: "Co-author of Redux, React core alumnus" },
  { login: "sindresorhus", blurb: "Maintainer of a thousand npm packages" },
  { login: "yyx990803", blurb: "Creator of Vue.js and Vite" },
  { login: "antfu", blurb: "Vite, Vitest and Nuxt core team" },
  { login: "kentcdodds", blurb: "Creator of Testing Library" },
  { login: "addyosmani", blurb: "Web performance, Chrome engineering" },
  { login: "rauchg", blurb: "Creator of Socket.IO and Next.js co-creator" },
  { login: "shadcn", blurb: "Creator of shadcn/ui" },
  { login: "leerob", blurb: "Teacher of Next.js and React to millions" },
  { login: "mitchellh", blurb: "Co-founder of HashiCorp, creator of Ghostty" },
  { login: "karpathy", blurb: "AI researcher, nanoGPT and llm.c" },
  { login: "ThePrimeagen", blurb: "Streamer, Vim evangelist" },
  { login: "dhh", blurb: "Creator of Ruby on Rails" },
  { login: "taylorotwell", blurb: "Creator of Laravel" },
  { login: "levelsio", blurb: "Maker of Nomad List and Photo AI" },
  { login: "simonw", blurb: "Creator of Datasette, Django co-creator" },
  { login: "Rich-Harris", blurb: "Creator of Svelte and Rollup" },
  { login: "t3dotgg", blurb: "Creator of create-t3-app, streamer" },
  { login: "wesbos", blurb: "Teacher of JavaScript to a lot of people" },
];
