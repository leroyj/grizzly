import level1 from '../levels/level1.json';
import level2 from '../levels/level2.json';
import level3 from '../levels/level3.json';
import level4 from '../levels/level4.json';
import level5 from '../levels/level5.json';
import level6 from '../levels/level6.json';
import level7 from '../levels/level7.json';
import { GameSession } from './GameSession';
import { JsonLevel } from './JsonLevelType';
import { bindTouchControls } from './TouchControls';
import { validateLevel } from './LevelSchema';

const levels: JsonLevel[] = [level1, level2, level3, level4, level5, level6, level7].map(
  (raw, index) => validateLevel(raw, `level${index + 1}`),
);

window.addEventListener('load', function () {
  // In dev, ?level=N (0-based) previews a specific level.
  const requestedLevel = import.meta.env.DEV
    ? Number(new URLSearchParams(window.location.search).get('level') ?? '0')
    : 0;
  const startIndex =
    Number.isInteger(requestedLevel) && requestedLevel >= 0 && requestedLevel < levels.length
      ? requestedLevel
      : 0;
  new GameSession(levels).start(startIndex);
  const touchControls = document.getElementById('touch-controls');
  if (touchControls) {
    bindTouchControls(touchControls);
  }
});
