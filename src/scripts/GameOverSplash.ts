import { formatScore } from './formatting';

/**
 * HTML splash shown when the player runs out of lives. It owns its own
 * Enter/Play again handling because the canvas game loop is stopped.
 */
export class GameOverSplash {
  private readonly element: HTMLElement;
  private readonly scoreElement: HTMLElement;
  private readonly button: HTMLButtonElement;
  private onRestart: (() => void) | null = null;
  private visible = false;

  constructor() {
    const element = document.getElementById('game-over-splash');
    const scoreElement = document.getElementById('final-score');
    const button = document.getElementById('play-again');
    if (!element || !scoreElement || !(button instanceof HTMLButtonElement)) {
      throw new Error('ERROR: Game over splash elements are missing from the HTML page');
    }
    this.element = element;
    this.scoreElement = scoreElement;
    this.button = button;
    this.button.addEventListener('click', this.restart);
    window.addEventListener('keydown', this.onKeyDown, true);
  }

  show(score: number, onRestart: () => void): void {
    this.onRestart = onRestart;
    this.scoreElement.textContent = formatScore(score);
    this.element.classList.remove('hidden');
    this.visible = true;
    this.button.focus();
  }

  hide(): void {
    this.element.classList.add('hidden');
    this.visible = false;
    this.onRestart = null;
  }

  destroy(): void {
    this.button.removeEventListener('click', this.restart);
    window.removeEventListener('keydown', this.onKeyDown, true);
    this.hide();
  }

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (!this.visible || event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    this.restart();
  };

  private readonly restart = () => {
    if (!this.visible) {
      return;
    }
    const onRestart = this.onRestart;
    this.hide();
    onRestart?.();
  };
}
