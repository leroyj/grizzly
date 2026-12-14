export const SCORE_DIGITS = 5;

/** Format the score as a zero-padded HUD value. */
export function formatScore(score: number): string {
  return score.toString().padStart(SCORE_DIGITS, '0');
}
