/** Shared rendering, physics and timing constants. */
export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;
export const TARGET_FPS = 40;
export const SPRITE_FRAME_COUNT = 8;
export const LEVEL_TRANSITION_DELAY_MS = 1500;
/** Let the failure effect (explosion, rush, drop) play before the splash. */
export const FAILURE_EFFECT_DELAY_MS = 2000;

/** World bounds and physics. */
export const GROUND_Y = 550;
export const TOP_Y = -100;
export const GRAVITY = 1;
export const PROJECTILE_TIME_SCALE = 40;
export const PROJECTILE_MAX_DT = 2;
export const PROJECTILE_RESTITUTION = 0.6;
export const PROJECTILE_MAX_BOUNCES = 2;

/**
 * The fish is drawn at 2/8 of its 128px frame. Collisions use that visual
 * size (with a small inset) instead of the full sprite sheet frame, which was
 * making hits feel far too wide.
 */
export const PROJECTILE_DRAW_SCALE = 0.25;
export const PROJECTILE_COLLISION_SCALE = 0.7;
export const CHARACTER_COLLISION_SCALE = 0.7;

/** Player progression. */
export const STARTING_LIVES = 3;

/** Y at which a descending hazard is considered to have landed. */
export const LANDING_Y = 500;

/** Collision particles. */
export const PARTICLE_COUNT = 10;
export const PARTICLE_LIFETIME_FRAMES = 28;
