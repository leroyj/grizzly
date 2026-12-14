import { GAME_HEIGHT, GAME_WIDTH, SPRITE_FRAME_COUNT } from './config';
import { formatScore } from './formatting';

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

/**
 * In-canvas game-over splash: the lemming rises from the bottom of the game
 * window, shouts Tabooodi, and the player can restart with Enter or a click.
 * It owns its own animation/input because the game loop is stopped.
 */
export class GameOverSplash {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private readonly onRestart: () => void;
  private readonly landscape = new Image();
  private readonly lemming = new Image();
  private animationId = 0;
  private startTime = 0;
  private visible = false;
  private score = 0;

  constructor(canvas: HTMLCanvasElement, onRestart: () => void) {
    this.canvas = canvas;
    this.context =
      canvas.getContext('2d') ??
      (() => {
        throw new Error('ERROR: No 2d context for the game-over splash');
      })();
    this.onRestart = onRestart;
    this.landscape.src = '/landscape.png';
    this.lemming.src = '/lemming.png';
    this.lemming.addEventListener('load', this.redraw);
    this.landscape.addEventListener('load', this.redraw);
  }

  show(score: number): void {
    this.score = score;
    this.visible = true;
    this.startTime = performance.now();
    this.canvas.dataset.gameover = 'true';
    window.addEventListener('keydown', this.onKeyDown, true);
    this.canvas.addEventListener('click', this.onCanvasClick);
    this.draw(0);
    this.animationId = requestAnimationFrame(this.animate);
  }

  hide(): void {
    this.visible = false;
    this.canvas.dataset.gameover = 'false';
    window.cancelAnimationFrame(this.animationId);
    window.removeEventListener('keydown', this.onKeyDown, true);
    this.canvas.removeEventListener('click', this.onCanvasClick);
  }

  private readonly redraw = () => {
    if (this.visible) {
      this.draw(1);
    }
  };

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (!this.visible || event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    this.restart();
  };

  private readonly onCanvasClick = () => {
    if (this.visible) {
      this.restart();
    }
  };

  private restart(): void {
    if (!this.visible) {
      return;
    }
    this.hide();
    this.onRestart();
  }

  private readonly animate = (time: DOMHighResTimeStamp) => {
    if (!this.visible) {
      return;
    }
    const progress = Math.min((time - this.startTime) / 700, 1);
    this.draw(progress);
    if (progress < 1) {
      this.animationId = requestAnimationFrame(this.animate);
    }
  };

  private draw(progress: number): void {
    const context = this.context;
    context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (this.landscape.complete && this.landscape.naturalWidth > 0) {
      const landscapeFrameWidth = this.landscape.width / SPRITE_FRAME_COUNT;
      context.drawImage(
        this.landscape,
        0,
        0,
        landscapeFrameWidth,
        this.landscape.height,
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT,
      );
      context.fillStyle = 'rgba(10, 12, 24, 0.72)';
      context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    } else {
      context.fillStyle = '#1a140c';
      context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    const ease = 1 - Math.pow(1 - progress, 3);

    if (this.lemming.complete && this.lemming.naturalWidth > 0) {
      const frameWidth = this.lemming.width / SPRITE_FRAME_COUNT;
      const frameHeight = this.lemming.height;
      const scale = 5.2;
      const width = frameWidth * scale;
      const height = frameHeight * scale;
      const x = GAME_WIDTH / 2 - width / 2;
      const startY = GAME_HEIGHT + 20;
      const endY = GAME_HEIGHT - height - 80;
      const y = startY + (endY - startY) * ease;
      context.imageSmoothingEnabled = false;
      context.drawImage(this.lemming, 0, 0, frameWidth, frameHeight, x, y, width, height);
      context.imageSmoothingEnabled = true;
    }

    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '44px Slackey';
    context.lineWidth = 6;
    context.strokeStyle = '#3c230f';
    context.fillStyle = '#ffd166';
    context.strokeText('Game Over', GAME_WIDTH / 2, 70);
    context.fillText('Game Over', GAME_WIDTH / 2, 70);

    if (progress > 0.3) {
      const alpha = Math.min((progress - 0.3) / 0.25, 1);
      context.globalAlpha = alpha;
      const bubbleX = 430;
      const bubbleY = 220;
      const bubbleWidth = 320;
      const bubbleHeight = 84;
      context.fillStyle = '#fff7e6';
      roundedRect(context, bubbleX, bubbleY, bubbleWidth, bubbleHeight, 16);
      context.fill();
      context.beginPath();
      context.moveTo(bubbleX + 20, bubbleY + bubbleHeight - 2);
      context.lineTo(bubbleX - 12, bubbleY + bubbleHeight + 30);
      context.lineTo(bubbleX + 60, bubbleY + bubbleHeight - 2);
      context.closePath();
      context.fill();
      context.fillStyle = '#5a2d0c';
      context.font = '34px Slackey';
      context.fillText('Tabooodi!!', bubbleX + bubbleWidth / 2, bubbleY + bubbleHeight / 2);
      context.globalAlpha = 1;
    }

    context.font = '24px Slackey';
    context.fillStyle = '#ffe0a3';
    context.fillText('Score ' + formatScore(this.score), GAME_WIDTH / 2, 545);
    context.font = '20px Slackey';
    context.fillStyle = '#f3e3c3';
    context.fillText('Press ENTER or click to play again', GAME_WIDTH / 2, 580);
    context.textAlign = 'start';
    context.textBaseline = 'alphabetic';
  }
}
