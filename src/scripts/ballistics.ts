export type Velocity = {
  x: number;
  y: number;
  normalizedX: number;
  normalizedY: number;
};

export type ProjectileState = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  time: number;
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
 * Next projectile position for the game's parabola:
 * x = vx * t + x0
 * y = 5 * t^2 - vy * t + y0
 * Positions are rounded to whole pixels.
 */
export function nextProjectilePosition(state: ProjectileState): { x: number; y: number } {
  return {
    x: Math.round(state.velocityX * state.time + state.x),
    y: Math.round(5 * state.time * state.time - state.velocityY * state.time + state.y),
  };
}
