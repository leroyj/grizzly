import level1 from '../levels/level1.json';
import level2 from '../levels/level2.json';
import level3 from '../levels/level3.json';
import level4 from '../levels/level4.json';
import level5 from '../levels/level5.json';
import level6 from '../levels/level6.json';
import level7 from '../levels/level7.json';
import { GameSession } from './GameSession';
import { JsonLevel } from './JsonLevelType';
import { consoleEnabledFromSearch, levelIndexFromSearch } from './levelParam';
import { TuningConsole } from './TuningConsole';
import { bindTouchControls } from './TouchControls';
import { validateLevel } from './LevelSchema';

const levels: JsonLevel[] = [level1, level2, level3, level4, level5, level6, level7].map(
  (raw, index) => validateLevel(raw, `level${index + 1}`),
);

window.addEventListener('load', function () {
  // ?level=N (1-based) opens a specific level, e.g. ?level=3 for Level 3.
  const startIndex = levelIndexFromSearch(window.location.search, levels.length);
  const session = new GameSession(levels);
  const tuningContainer = document.getElementById('tuning-console');
  if (tuningContainer && consoleEnabledFromSearch(window.location.search)) {
    new TuningConsole(session, tuningContainer);
  }
  session.start(startIndex);
  const touchControls = document.getElementById('touch-controls');
  if (touchControls) {
    bindTouchControls(touchControls);
  }
});
