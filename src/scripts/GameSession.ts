import { AudioManager } from './AudioManager';
import { GameEnvironment } from './gameEnvironment';
import { Keyboarder } from './Keyboarder';
import { JsonLevel } from './JsonLevelType';
import { logger } from './logger';
import { ScoreBoard } from './ScoreBoard';

function getGameElement(): Element {
  return (
    document.getElementById('game') ??
    (() => {
      throw new Error('ERROR: No game Element in HTML page');
    })()
  );
}

/**
 * Owns level progression. Keeping this out of the module-level state in
 * Apps.ts makes the session explicit and gives it a proper lifetime.
 */
export class GameSession {
  private levelIndex = 0;
  private currentScore = 0;
  private score: ScoreBoard;
  private readonly keyboarder = new Keyboarder();
  private readonly audioManager = new AudioManager();
  private readonly levels: JsonLevel[];
  private readonly gameElement: Element;
  private started = false;

  constructor(levels: JsonLevel[]) {
    if (levels.length === 0) {
      throw new Error('GameSession requires at least one level');
    }
    this.levels = levels;
    this.score = new ScoreBoard(this.currentScore);
    this.gameElement = getGameElement();
    this.gameElement.addEventListener('nextLevel', this.onNextLevel);
  }

  start(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.startLevel(0);
  }

  destroy(): void {
    this.gameElement.removeEventListener('nextLevel', this.onNextLevel);
    this.keyboarder.destructor();
    this.audioManager.stopLoop();
  }

  private startLevel(index: number): void {
    this.levelIndex = index;
    new GameEnvironment(this.levels[index], this.score, this.keyboarder, this.audioManager, index);
  }

  private readonly onNextLevel = (event: Event) => {
    const levelIndex = (<CustomEvent<number>>event).detail;
    if (levelIndex !== this.levelIndex) {
      // Stale event from an environment that is no longer current.
      logger.warn(
        `[GameSession] Ignoring nextLevel event for level ${levelIndex} while on level ${this.levelIndex}`,
      );
      return;
    }
    event.stopImmediatePropagation();
    this.advance();
  };

  private advance(): void {
    const nextIndex = this.levelIndex + 1;
    if (nextIndex >= this.levels.length) {
      this.score.displayGameOver();
      return;
    }

    this.currentScore = this.score.getScore();
    this.gameElement.replaceChildren();
    this.audioManager.stopLoop();
    this.keyboarder.reinitialize();
    this.score = new ScoreBoard(this.currentScore);
    this.startLevel(nextIndex);
  }
}
