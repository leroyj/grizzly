import { GAME_WIDTH, GROUND_Y, SPRITE_FRAME_COUNT } from './config';
import { GameObject } from './GameObject';

const lemmingImage = new Image();
lemmingImage.src = '/lemming.png';

/** A lemming flung out of an exploding crate; bounces around for a moment. */
export class LemmingBurst extends GameObject {
  readonly kind = 'particle' as const;
  private velocityX: number;
  private velocityY: number;
  private life: number;
  private frame: number;

  constructor(x: number, y: number) {
    super();
    this.name = 'lemming-burst';
    this.zIndex = '30';
    this.positionX = x;
    this.positionY = y;
    this.velocityX = (Math.random() - 0.5) * 7;
    this.velocityY = -Math.random() * 6 - 1;
    this.life = 70;
    this.frame = Math.random() * SPRITE_FRAME_COUNT;
  }

  update(): void {
    this.velocityY += 0.5;
    this.positionX += this.velocityX;
    this.positionY += this.velocityY;
    if (this.positionY > GROUND_Y - 48) {
      this.positionY = GROUND_Y - 48;
      this.velocityY = -Math.abs(this.velocityY) * 0.6;
    }
    if (this.positionX < 0 || this.positionX > GAME_WIDTH - 32) {
      this.velocityX = -this.velocityX;
      this.positionX = Math.max(0, Math.min(GAME_WIDTH - 32, this.positionX));
    }
    this.life -= 1;
    this.frame = (this.frame + 1) % SPRITE_FRAME_COUNT;
    if (this.life <= 0) {
      this.outOfGame = true;
    }
  }

  draw(context: CanvasRenderingContext2D): void {
    if (lemmingImage.complete && lemmingImage.naturalWidth > 0) {
      context.imageSmoothingEnabled = false;
      context.drawImage(
        lemmingImage,
        Math.floor(this.frame) * 32,
        0,
        32,
        48,
        this.positionX,
        this.positionY,
        32,
        48,
      );
      context.imageSmoothingEnabled = true;
    }
  }
}

/** The chicken's present, falling onto the bear. */
export class Dropping extends GameObject {
  readonly kind = 'particle' as const;
  private velocityY = 0;
  private readonly targetY: number;
  private readonly onLand?: () => void;

  constructor(x: number, y: number, targetY: number, onLand?: () => void) {
    super();
    this.name = 'dropping';
    this.zIndex = '40';
    this.positionX = x;
    this.positionY = y;
    this.targetY = targetY;
    this.onLand = onLand;
  }

  update(): void {
    this.velocityY += 0.4;
    this.positionY += this.velocityY;
    if (this.positionY >= this.targetY) {
      this.onLand?.();
      this.outOfGame = true;
    }
  }

  draw(context: CanvasRenderingContext2D): void {
    context.font = '28px serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('💩', this.positionX, this.positionY);
    context.textAlign = 'start';
    context.textBaseline = 'alphabetic';
  }
}
