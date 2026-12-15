/**
 * Resolve the start level from the URL query string. `?level=N` is 1-based to
 * match the level names (`?level=3` opens Level 3). Anything missing, invalid
 * or out of range falls back to the first level.
 */
export function levelIndexFromSearch(search: string, levelCount: number): number {
  if (levelCount <= 0) {
    return 0;
  }
  const raw = new URLSearchParams(search).get('level');
  if (raw === null) {
    return 0;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isInteger(parsed)) {
    return 0;
  }
  const index = parsed - 1;
  if (index < 0 || index >= levelCount) {
    return 0;
  }
  return index;
}

/**
 * The tuning console is opt-in: `?console=true` (or `?console`, `?console=1`,
 * `yes`, `on`) enables it. Anything else keeps it hidden.
 */
export function consoleEnabledFromSearch(search: string): boolean {
  const value = new URLSearchParams(search).get('console');
  if (value === null) {
    return false;
  }
  return ['', '1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}
