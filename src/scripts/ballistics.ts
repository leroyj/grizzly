export type Velocity = {
  x: number;
  y: number;
  normalizedX: number;
  normalizedY: number;
};

export type ProjectileMotion = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
};

/** Convert an angle from degrees to radians. */
export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Project a launch angle and power onto the X/Y axes.
 * X is the ballistic speed component, normalized* are the unit vector used to
 * draw the aiming arrow.
 */
export function computeVelocity(angleDegrees: number, power: number): Velocity {
  const angleRad = degToRad(angleDegrees);
  return {
    x: power * Math.cos(angleRad),
    y: power * Math.sin(angleRad),
    normalizedX: Math.cos(angleRad),
    normalizedY: Math.sin(angleRad),
  };
}

/**
 * Advance a projectile by `dt` under constant gravity and an optional
 * horizontal wind acceleration, using the exact position update for uniform
 * acceleration:
 *   x += vx * dt + 0.5 * wind * dt^2
 *   y += vy * dt + 0.5 * gravity * dt^2
 * Screen coordinates grow downwards, so the caller passes an upward initial
 * speed as a negative velocityY.
 */
export function stepProjectile(
  state: ProjectileMotion,
  dt: number,
  gravity: number,
  wind = 0,
): ProjectileMotion {
  return {
    x: state.x + state.velocityX * dt + 0.5 * wind * dt * dt,
    y: state.y + state.velocityY * dt + 0.5 * gravity * dt * dt,
    velocityX: state.velocityX + wind * dt,
    velocityY: state.velocityY + gravity * dt,
  };
}
