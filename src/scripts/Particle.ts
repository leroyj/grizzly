import { PARTICLE_LIFETIME_FRAMES } from './config';
import { GameObject } from './GameObject';

/** Short-lived visual burst spawned when a projectile hits a target. */
export class Particle extends GameObject {
  readonly kind = 'particle' as const;
  private readonly velocityX: number;
  private velocityY: number;
  private readonly size: number;
  private life: number;

  constructor(x: number, y: number) {
    super();
    this.name = 'particle';
    this.zIndex = '30';
    this.positionX = x;
    this.positionY = y;
    this.velocityX = (Math.random() - 0.5) * 6;
    this.velocityY = (Math.random() - 1) * 5;
    this.size = 2 + Math.random() * 4;
    this.life = PARTICLE_LIFETIME_FRAMES;
  }

  update(): void {
    this.positionX += this.velocityX;
    this.positionY += this.velocityY;
    this.velocityY += 0.4;
    this.life -= 1;
    if (this.life <= 0) {
      this.outOfGame = true;
    }
  }

  draw(context: CanvasRenderingContext2D): void {
    const alpha = Math.max(this.life / PARTICLE_LIFETIME_FRAMES, 0);
    context.globalAlpha = alpha;
    context.fillStyle = this.life % 2 === 0 ? '#ffd166' : '#f77f00';
    context.beginPath();
    context.arc(this.positionX, this.positionY, this.size, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  }
}
