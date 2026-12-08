/** Public developers shown on the landing page. The first one plays in the preview. */
export const EXAMPLES = ["torvalds", "yyx990803", "sindresorhus", "karpathy"];

/** What the landing gallery shows for each example. */
export interface ExampleSummary {
  login: string;
  name: string | null;
  avatarUrl: string;
  personality: string;
  anthem: string;
  total: number;
  longestStreak: number;
}
