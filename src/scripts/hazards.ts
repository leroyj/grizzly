export type HazardKind = 'explode' | 'runToWindow' | 'dropOnBear';

export const HAZARDS: readonly HazardKind[] = ['explode', 'runToWindow', 'dropOnBear'];

export function isHazard(value: unknown): value is HazardKind {
  return typeof value === 'string' && (HAZARDS as readonly string[]).includes(value);
}
