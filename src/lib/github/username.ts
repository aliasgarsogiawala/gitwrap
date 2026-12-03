/**
 * GitHub login rules: 1–39 characters, alphanumerics or single hyphens,
 * no leading or trailing hyphen. Safe to import on the client.
 */
const GITHUB_LOGIN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/**
 * Accepts "octocat", "@octocat" or a pasted profile URL and returns the
 * lower-cased login, or null when it cannot be a GitHub username.
 * Lower-casing keeps cache keys and share URLs canonical.
 */
export function normalizeUsername(input: string): string | null {
  const candidate = input
    .trim()
    .replace(/^@/, "")
    .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "")
    .split(/[/?#\s]/)[0];

  return GITHUB_LOGIN.test(candidate) ? candidate.toLowerCase() : null;
}
