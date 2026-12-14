export type HitSound = 'lemming' | 'chicken' | 'zenithal' | 'caribou';

export const HIT_SOUNDS: readonly HitSound[] = ['lemming', 'chicken', 'zenithal', 'caribou'];

export function isHitSound(value: unknown): value is HitSound {
  return typeof value === 'string' && (HIT_SOUNDS as readonly string[]).includes(value);
}
