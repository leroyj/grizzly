import {
  CHARACTER_COLLISION_SCALE,
  GAME_WIDTH,
  GRAVITY,
  GROUND_Y,
  PROJECTILE_COLLISION_SCALE,
  PROJECTILE_DRAW_SCALE,
  PROJECTILE_MAX_BOUNCES,
  PROJECTILE_MAX_DT,
  PROJECTILE_RESTITUTION,
  PROJECTILE_TIME_SCALE,
  SPRITE_FRAME_COUNT,
  TOP_Y,
} from './config';
import { stepProjectile } from './ballistics';
import { spriteBox } from './collision';
import type { Box } from './collision';
import { logger } from './logger';
import { JsonCharacter } from './JsonLevelType';
import { GameEnv, GameObject } from './GameObject';
import { createMoveBehavior, MoveBehavior } from './MoveBehavior';
import { createThrowBehavior, ThrowBehavior } from './ThrowBehavior';
import type { HitSound } from './hitSounds';
import type { HazardKind } from './hazards';

/**
 * Character Class (grizzly, lemmings...)
 */
export class Character extends GameObject {
  readonly kind = 'character' as const;
  name: string;
  zIndex: string;
  imagePath: string;
  positionX: number;
  positionY: number;
  image: HTMLImageElement;
  moveBehavior: MoveBehavior;
  throwBehavior: ThrowBehavior;
  gameEnv: GameEnv;
  offsetOfSprite: number;
  collisionDetection: boolean;
  pointsToScore: number;
  hitSound: HitSound;
  spin: boolean;
  rotation: number;
  hazard?: HazardKind;
  runToWindow: boolean;
  scale: number;
  hitFlash: number;

  constructor(character: JsonCharacter, gameEnv: GameEnv) {
    super();
    this.name = character.name;
    this.zIndex = character.zIndex;
    this.imagePath = character.imagePath;
    this.positionX = character.positionX;
    this.positionY = character.positionY;
    this.gameEnv = gameEnv;
    this.offsetOfSprite = 0;
    this.collisionDetection = character.collisionDetection;
    this.pointsToScore = character.pointsToScore;
    this.hitSound = character.hitSound ?? 'lemming';
    this.spin = character.spin ?? false;
    this.rotation = 0;
    this.hazard = character.hazard;
    this.runToWindow = false;
    this.scale = 1;
    this.hitFlash = 0;

    this.moveBehavior = createMoveBehavior(character.moveBehavior);
    this.throwBehavior = createThrowBehavior(character.throwBehavior, {
      positionX: this.positionX,
      positionY: this.positionY + 100,
      angle: character.throwAngle,
      power: character.throwPower,
      thrownObjectImagePath: character.thrownObjectImagePath,
      throwAmmunition: character.throwAmmunition,
      gameEnv,
    });

    this.image = new Image();
    this.image.src = character.imagePath; // with character images
  }

  update(currentTime: DOMHighResTimeStamp) {
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - 0.05);
    }
    if (this.runToWindow) {
      // The lemming rushes at the window until it fills the canvas.
      this.scale += 0.15;
      return;
    }
    [this.positionX, this.positionY] = this.moveBehavior.move!(this.positionX, this.positionY);
    this.throwBehavior.update(currentTime);
    this.offsetOfSprite += 1;
    if (this.offsetOfSprite >= SPRITE_FRAME_COUNT) this.offsetOfSprite -= SPRITE_FRAME_COUNT;
    if (this.spin) this.rotation = (this.rotation + 0.18) % (Math.PI * 2);
  }

  draw(context: CanvasRenderingContext2D) {
    const frameWidth = this.image.width / SPRITE_FRAME_COUNT;
    const centerX = this.positionX + frameWidth / 2;
    const centerY = this.positionY + this.image.height / 2;
    const transformed = this.spin || this.scale !== 1 || this.hitFlash > 0;
    if (transformed) {
      context.save();
      context.translate(centerX, centerY);
      if (this.spin) {
        context.rotate(this.rotation);
      }
      context.scale(this.scale, this.scale);
      context.translate(-centerX, -centerY);
      if (this.hitFlash > 0) {
        context.filter = `brightness(${1 + this.hitFlash * 2})`;
      }
    }
    this.drawSprite(
      context,
      this.image,
      this.positionX,
      this.positionY,
      SPRITE_FRAME_COUNT,
      Math.floor(this.offsetOfSprite),
    );
    if (transformed) {
      context.restore();
    }
    this.throwBehavior.draw(context);
  }

  private drawSprite(
    context: CanvasRenderingContext2D,
    sprite: HTMLImageElement,
    positionX: number,
    positionY: number,
    numberOfSingleImage: number,
    offsiteOfSprite: number,
  ) {
    const imageDisplayedScale = numberOfSingleImage / SPRITE_FRAME_COUNT;
    const singleImageWidth = sprite.width / SPRITE_FRAME_COUNT;
    context.drawImage(
      sprite,
      singleImageWidth * offsiteOfSprite,
      0,
      singleImageWidth,
      sprite.height,
      positionX,
      positionY,
      singleImageWidth * imageDisplayedScale,
      sprite.height * imageDisplayedScale,
    );
  }

  collisionBox(): Box {
    return spriteBox(
      this.positionX,
      this.positionY,
      this.image.width,
      this.image.height,
      SPRITE_FRAME_COUNT,
      CHARACTER_COLLISION_SCALE,
    );
  }
}

/**
 * Projectile Class that deals with ballistic motion and bounces.
 */
export class Projectile extends GameObject {
  readonly kind = 'projectile' as const;
  velocityX: number;
  velocityY: number;
  bouncesLeft: number = PROJECTILE_MAX_BOUNCES;
  step: number = 0;
  ready: boolean = false;
  collisionDetection: boolean = true;
  private lastUpdate = -1;
  private readonly wind: number;

  constructor(
    positionX: number,
    positionY: number,
    velocityX: number,
    velocityY: number,
    thrownObjectImagePath: string,
    wind: number,
  ) {
    super();
    this.name = 'projectile-' + Date.now().toString();
    this.zIndex = '20';
    this.positionX = positionX;
    this.positionY = positionY;
    this.velocityX = velocityX;
    // The launch speed is given as an upward value; screen Y grows downwards.
    this.velocityY = -velocityY;
    this.wind = wind;
    this.initialize(thrownObjectImagePath);
  }

  initialize(thrownObjectImagePath: string) {
    this.image = new Image();
    this.image.onload = () => {
      this.ready = true;
      logger.debug('INFO: fish image onload done');
    };
    this.image.src = thrownObjectImagePath;
  }

  update(timeStamp: DOMHighResTimeStamp) {
    if (!this.ready) {
      return;
    }
    if (this.lastUpdate === -1) {
      this.lastUpdate = timeStamp;
      return;
    }
    const dt = Math.min(
      Math.max((timeStamp - this.lastUpdate) / PROJECTILE_TIME_SCALE, 0),
      PROJECTILE_MAX_DT,
    );
    this.lastUpdate = timeStamp;

    const next = stepProjectile(
      {
        x: this.positionX,
        y: this.positionY,
        velocityX: this.velocityX,
        velocityY: this.velocityY,
      },
      dt,
      GRAVITY,
      this.wind,
    );
    this.positionX = next.x;
    this.positionY = next.y;
    this.velocityX = next.velocityX;
    this.velocityY = next.velocityY;

    this.bounceOffBounds();
    this.step += 1;
    if (this.step >= SPRITE_FRAME_COUNT) this.step -= SPRITE_FRAME_COUNT;
  }

  /** Reflect off a target. Returns false when the projectile is spent. */
  bounce(): boolean {
    if (this.outOfGame) {
      return false;
    }
    this.velocityX = -this.velocityX * PROJECTILE_RESTITUTION;
    this.velocityY = -Math.abs(this.velocityY) * PROJECTILE_RESTITUTION;
    return this.consumeBounce();
  }

  private bounceOffBounds() {
    if (this.positionX < 0) {
      this.positionX = 0;
      this.velocityX = Math.abs(this.velocityX) * PROJECTILE_RESTITUTION;
      this.consumeBounce();
    } else if (this.positionX > GAME_WIDTH) {
      this.positionX = GAME_WIDTH;
      this.velocityX = -Math.abs(this.velocityX) * PROJECTILE_RESTITUTION;
      this.consumeBounce();
    }

    if (this.positionY > GROUND_Y) {
      this.positionY = GROUND_Y;
      this.velocityY = -Math.abs(this.velocityY) * PROJECTILE_RESTITUTION;
      this.consumeBounce();
    } else if (this.positionY < TOP_Y) {
      this.outOfGame = true;
    }
  }

  private consumeBounce(): boolean {
    this.bouncesLeft -= 1;
    if (this.bouncesLeft < 0) {
      this.outOfGame = true;
      return false;
    }
    return true;
  }

  draw(context: CanvasRenderingContext2D) {
    if (this.ready) {
      this.drawSprite(context, this.positionX, this.positionY, 2, Math.floor(this.step));
    }
  }

  private drawSprite(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    step: number,
  ) {
    const s = r / SPRITE_FRAME_COUNT;
    context.drawImage(
      this.image,
      128 * step,
      0,
      128,
      128,
      x - 64 * s,
      y - 64 * s,
      128 * s,
      128 * s,
    );
  }

  collisionBox(): Box {
    const width =
      (this.image.width / SPRITE_FRAME_COUNT) * PROJECTILE_DRAW_SCALE * PROJECTILE_COLLISION_SCALE;
    const height = this.image.height * PROJECTILE_DRAW_SCALE * PROJECTILE_COLLISION_SCALE;
    return {
      x: this.positionX - width / 2,
      y: this.positionY - height / 2,
      width,
      height,
    };
  }
}
