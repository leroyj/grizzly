import { AudioManager } from './AudioManager';
import { STARTING_LIVES } from './config';
import { GameEnvironment } from './gameEnvironment';
import { GameOverSplash } from './GameOverSplash';
import { Keyboarder } from './Keyboarder';
import { JsonLevel } from './JsonLevelType';
import { logger } from './logger';
import { ScoreBoard } from './ScoreBoard';
import { applyTuningToLevel, Tuning } from './tuning';

function getGameElement(): Element {
  return (
    document.getElementById('game') ??
    (() => {
      throw new Error('ERROR: No game Element in HTML page');
    })()
  );
}

/**
 * Owns level progression. Keeping this out of module-level state in Apps.ts
 * makes the session explicit and gives it a proper lifetime.
 */
export class GameSession {
  private levelIndex = 0;
  private lives = STARTING_LIVES;
  private levelStartScore = 0;
  private score: ScoreBoard;
  private readonly keyboarder = new Keyboarder();
  private readonly audioManager = new AudioManager();
  private gameOverSplash: GameOverSplash | null = null;
  private environment: GameEnvironment | null = null;
  private readonly levels: JsonLevel[];
  private readonly gameElement: Element;
  private started = false;

  constructor(levels: JsonLevel[]) {
    if (levels.length === 0) {
      throw new Error('GameSession requires at least one level');
    }
    this.levels = levels;
    this.score = new ScoreBoard(this.levelStartScore);
    this.gameElement = getGameElement();
    this.gameElement.addEventListener('nextLevel', this.onNextLevel);
    this.gameElement.addEventListener('levelFailed', this.onLevelFailed);
    this.gameElement.addEventListener('resetGame', this.onResetGame);
  }

  start(startIndex = 0): void {
    if (this.started) {
      return;
    }
    this.started = true;
    const requested = Number.isFinite(startIndex) ? Math.trunc(startIndex) : 0;
    const clamped = Math.min(Math.max(requested, 0), this.levels.length - 1);
    this.startLevel(clamped);
  }

  destroy(): void {
    this.gameElement.removeEventListener('nextLevel', this.onNextLevel);
    this.gameElement.removeEventListener('levelFailed', this.onLevelFailed);
    this.gameElement.removeEventListener('resetGame', this.onResetGame);
    this.keyboarder.destructor();
    this.audioManager.stopAll();
    this.gameOverSplash?.hide();
    this.gameOverSplash = null;
  }

  private startLevel(index: number): void {
    this.levelIndex = index;
    this.score.setLives(this.lives);
    this.levelStartScore = this.score.getScore();
    this.environment = new GameEnvironment(
      this.levels[index],
      this.score,
      this.keyboarder,
      this.audioManager,
      index,
    );
    this.gameElement.dispatchEvent(new CustomEvent('levelStarted', { detail: index }));
  }

  getLevelIndex(): number {
    return this.levelIndex;
  }

  getCurrentLevel(): JsonLevel {
    return this.levels[this.levelIndex];
  }

  /** Apply live tuning to the running level and keep the level data in sync. */
  applyTuning(tuning: Tuning): void {
    this.levels[this.levelIndex] = applyTuningToLevel(this.levels[this.levelIndex], tuning);
    this.environment?.applyTuning(tuning);
  }

  private readonly onNextLevel = (event: Event) => {
    const levelIndex = (<CustomEvent<number>>event).detail;
    if (levelIndex !== this.levelIndex) {
      logger.warn(
        `[GameSession] Ignoring nextLevel event for level ${levelIndex} while on level ${this.levelIndex}`,
      );
      return;
    }
    event.stopImmediatePropagation();
    this.advance();
  };

  private readonly onLevelFailed = (event: Event) => {
    const levelIndex = (<CustomEvent<number>>event).detail;
    if (levelIndex !== this.levelIndex) {
      logger.warn(
        `[GameSession] Ignoring levelFailed event for level ${levelIndex} while on level ${this.levelIndex}`,
      );
      return;
    }
    event.stopImmediatePropagation();
    this.failLevel();
  };

  private readonly onResetGame = (event: Event) => {
    event.stopImmediatePropagation();
    this.reset();
  };

  private advance(): void {
    const nextIndex = this.levelIndex + 1;
    if (nextIndex >= this.levels.length) {
      this.score.displayGameOver();
      return;
    }

    const nextScore = this.score.getScore();
    this.gameElement.replaceChildren();
    this.audioManager.stopLoop();
    this.keyboarder.reinitialize();
    this.score = new ScoreBoard(nextScore);
    this.startLevel(nextIndex);
  }

  private failLevel(): void {
    this.lives -= 1;
    if (this.lives <= 0) {
      this.score.setLives(0);
      this.score.displayGameOver();
      this.audioManager.stopLoop();
      this.audioManager.playSequence(['/tabodi.mp3', '/grizzly-game-over-theme.mp4'], 0.85);
      this.showGameOverSplash();
      return;
    }
    this.restartLevel();
  }

  private showGameOverSplash(): void {
    const canvas = document.getElementById('game-canvas');
    if (!(canvas instanceof HTMLCanvasElement)) {
      return;
    }
    this.gameOverSplash?.hide();
    this.gameOverSplash = new GameOverSplash(canvas, () => {
      this.gameOverSplash = null;
      this.reset();
    });
    this.gameOverSplash.show(this.score.getScore());
  }

  private restartLevel(): void {
    this.gameElement.replaceChildren();
    this.audioManager.stopLoop();
    this.keyboarder.reinitialize();
    this.score = new ScoreBoard(this.levelStartScore);
    this.startLevel(this.levelIndex);
  }

  private reset(): void {
    this.gameOverSplash?.hide();
    this.gameOverSplash = null;
    this.audioManager.stopAll();
    this.lives = STARTING_LIVES;
    this.gameElement.replaceChildren();
    this.audioManager.stopLoop();
    this.keyboarder.reinitialize();
    this.score = new ScoreBoard(0);
    this.startLevel(0);
  }
}
