import { logger } from './logger';
import { GameEnvironment } from './gameEnvironment';
import { ScoreBoard } from './ScoreBoard';
import { Keyboarder } from './Keyboarder';
import level1 from '../levels/level1.json';
import level2 from '../levels/level2.json';
import level3 from '../levels/level3.json';
import level4 from '../levels/level4.json';
import { JsonLevel } from './JsonLevelType';
import { validateLevel } from './LevelSchema';

const levelArray: JsonLevel[] = [level1, level2, level3, level4].map((raw, index) =>
  validateLevel(raw, `level${index + 1}`),
);

let level = 0;
const gameElement: Element =
  document.getElementById('game') ??
  (() => {
    throw new Error('ERROR: No game Element in HTML page');
  })();
const musicWrapperElement: Element =
  document.getElementById('music-player') ??
  (() => {
    throw new Error('ERROR: No music-wrapper Element in HTML page');
  })();

let currentScore = 0;
let score: ScoreBoard = new ScoreBoard(currentScore);
const keyboarder: Keyboarder = new Keyboarder();

window.addEventListener('load', function () {
  new GameEnvironment(levelArray[level], score, keyboarder, level);
});

gameElement.addEventListener(
  'nextLevel',
  function (event: Event) {
    const levelIndex = (<CustomEvent<number>>event).detail;
    if (levelIndex !== level) {
      // Stale event from an environment that is no longer current.
      logger.warn(`[APP] Ignoring nextLevel event for level ${levelIndex} while on level ${level}`);
      return;
    }
    event.stopImmediatePropagation();
    level += 1;
    if (level >= levelArray.length) {
      score.displayGameOver();
      return;
    }
    currentScore = score.getScore();
    gameElement.replaceChildren();
    musicWrapperElement.replaceChildren();
    keyboarder.reinitialize();
    score = new ScoreBoard(currentScore);
    new GameEnvironment(levelArray[level], score, keyboarder, level);
  },
  false,
);
