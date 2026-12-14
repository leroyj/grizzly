import level1 from '../levels/level1.json';
import level2 from '../levels/level2.json';
import level3 from '../levels/level3.json';
import level4 from '../levels/level4.json';
import { GameSession } from './GameSession';
import { JsonLevel } from './JsonLevelType';
import { bindTouchControls } from './TouchControls';
import { validateLevel } from './LevelSchema';

const levels: JsonLevel[] = [level1, level2, level3, level4].map((raw, index) =>
  validateLevel(raw, `level${index + 1}`),
);

window.addEventListener('load', function () {
  new GameSession(levels).start();
  const touchControls = document.getElementById('touch-controls');
  if (touchControls) {
    bindTouchControls(touchControls);
  }
});
