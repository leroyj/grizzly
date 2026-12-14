import {
  GAME_HEIGHT,
  GAME_WIDTH,
  LEVEL_TRANSITION_DELAY_MS,
  SPRITE_FRAME_COUNT,
  TARGET_FPS,
} from './config';
import { logger } from './logger';
import { AudioManager } from './AudioManager';
import { boxesOverlap, spriteBox } from './collision';
import { JsonLevel } from './JsonLevelType';
import { Character } from './Characters';
import { ScoreBoard } from './ScoreBoard';
import { Keyboarder } from './Keyboarder';
import { GameEnv, GameObject } from './GameObject';

function getGameElement(): Element {
  return (
    document.getElementById('game') ??
    (() => {
      throw new Error('ERROR: No game Element in HTML page');
    })()
  );
}

export class GameEnvironment implements GameEnv {
  gameObjectList: GameObject[] = [];
  keyboarder: Keyboarder;
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D;
  private reqId: number = 0;
  private scoreBoard: ScoreBoard;
  private levelCompleted: boolean;
  private levelEndSound: string;
  private remainingAmmunitions: number;
  private levelIndex: number;
  private readonly audioManager: AudioManager;

  constructor(
    level: JsonLevel,
    score: ScoreBoard,
    keyboarder: Keyboarder,
    audioManager: AudioManager,
    levelIndex: number,
  ) {
    this.levelCompleted = false;
    this.keyboarder = keyboarder;
    this.remainingAmmunitions = 99;
    this.scoreBoard = score;
    this.levelIndex = levelIndex;
    this.audioManager = audioManager;

    this.canvas = document.createElement('canvas');
    this.canvas.id = 'game-canvas';
    this.canvas.width = GAME_WIDTH;
    this.canvas.height = GAME_HEIGHT;
    this.canvas.style.position = 'absolute';
    this.canvas.dataset.level = String(levelIndex);
    getGameElement().appendChild(this.canvas);
    this.context =
      this.canvas.getContext('2d') ??
      (() => {
        throw new Error('ERROR: No 2d context available');
      })();

    score.setlevelName(level.levelName);
    score.setRemainingAmmunition(this.remainingAmmunitions);
    this.loadCharacters(level);
    this.loadCharactersImages();
    this.audioManager.playLoop(level.levelSound);
    this.levelEndSound = level.levelEndSound;
  }

  private loadCharacters(level: JsonLevel) {
    logger.debug('[loadCharacters] start to load Characters...');
    level.characterList.forEach((character) => {
      logger.debug('[loadCharacters] current Character: ' + character.name);
      const newCharacter: Character = new Character(character, this);
      this.gameObjectList.push(newCharacter);
    });
    logger.debug('[loadCharacters] Loaded ' + this.gameObjectList.length + ' Characters!');
  }

  private loadCharactersImages() {
    Promise.all<void>(
      this.gameObjectList.map(
        (currentCharacter) =>
          new Promise((resolve, reject) => {
            currentCharacter.image.onload = () => resolve();
            currentCharacter.image.onerror = reject;
          }),
      ),
    )
      .then(this.waitForUserToStart.bind(this))
      .catch((error) => {
        logger.error(error);
      });
  }

  private waitForUserToStart() {
    this.scoreBoard.displayReadyToStart();
    this.draw();
    this.canvas.dataset.ready = 'true';

    const waitForEnter = () => {
      if (!this.canvas.isConnected) {
        return;
      }
      if (this.keyboarder.keyState.ENTER) {
        this.canvas.dataset.ready = 'false';
        this.keyboarder.reinitialize();
        this.scoreBoard.resetMessageDisplayed();
        this.initialize();
        return;
      }
      requestAnimationFrame(waitForEnter);
    };
    requestAnimationFrame(waitForEnter);
  }

  private initialize() {
    const fps: number = TARGET_FPS;
    const fpsInterval: number = 1000 / fps;
    const startTime = window.performance.now();
    let then = startTime;

    const animate = (timestamp: DOMHighResTimeStamp) => {
      const elapsedTime = timestamp - then;
      if (this.keyboarder.keyState.ESCAPE || this.levelCompleted) {
        window.cancelAnimationFrame(this.reqId);
        this.scoreBoard.displayLevelCompleted();
        this.audioManager.stopLoop();
        this.audioManager.playOnce(this.levelEndSound);
        // Show the completion banner before moving on.
        this.draw();
        window.setTimeout(() => {
          const event = new CustomEvent('nextLevel', { detail: this.levelIndex });
          getGameElement().dispatchEvent(event);
          // On the last level the canvas is still mounted: draw "Game Over".
          if (this.canvas.isConnected) {
            this.draw();
          }
        }, LEVEL_TRANSITION_DELAY_MS);
        return;
      }

      const currentTime = timestamp - startTime;
      this.reqId = requestAnimationFrame(animate);
      if (elapsedTime > fpsInterval) {
        then = timestamp - (elapsedTime % fpsInterval);
        this.update(currentTime);
        this.draw();
      }
    };

    this.reqId = requestAnimationFrame(animate);
  }

  private update(currentTime: DOMHighResTimeStamp) {
    const projectileList: GameObject[] = [];
    const characterList: Character[] = [];
    this.gameObjectList.forEach((currentObject) => {
      currentObject.update(currentTime);
      if (currentObject.kind === 'projectile') {
        projectileList.push(currentObject);
      } else {
        characterList.push(currentObject as Character);
      }
    });

    projectileList.forEach((currentProjectile) => {
      characterList.forEach((currentCharacter) => {
        if (this.isColliding(currentProjectile, currentCharacter)) {
          this.scoreBoard.addPoints(currentCharacter.pointsToScore);
          currentProjectile.outOfGame = true;
          currentCharacter.outOfGame = true;
          this.cleanUpObjectList();
        }
      });
    });
  }

  private draw() {
    this.context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    [...this.gameObjectList]
      .sort((a, b) => (Number(a.zIndex) || 0) - (Number(b.zIndex) || 0))
      .forEach((currentObject) => currentObject.draw(this.context));
    this.scoreBoard.draw(this.context);
  }

  addGameObjectToList(gameObject: GameObject) {
    this.gameObjectList.push(gameObject);
  }

  private cleanUpObjectList() {
    this.gameObjectList = this.gameObjectList.filter(
      (currentObject) => currentObject.outOfGame === false,
    );
  }

  getKeyboarder(): Keyboarder {
    return this.keyboarder;
  }

  getAudioManager(): AudioManager {
    return this.audioManager;
  }

  levelcompleted(): void {
    this.levelCompleted = true;
  }

  setremainingAmmunitions(remainingAmmunitions: number): void {
    this.remainingAmmunitions = remainingAmmunitions;
    this.scoreBoard.setRemainingAmmunition(remainingAmmunitions);
  }

  isColliding(gameObject1: GameObject, gameObject2: GameObject) {
    if (!gameObject2.collisionDetection) {
      return false;
    }
    const first = spriteBox(
      gameObject1.positionX,
      gameObject1.positionY,
      gameObject1.image.width,
      gameObject1.image.height,
      SPRITE_FRAME_COUNT,
    );
    const second = spriteBox(
      gameObject2.positionX,
      gameObject2.positionY,
      gameObject2.image.width,
      gameObject2.image.height,
      SPRITE_FRAME_COUNT,
    );
    return boxesOverlap(first, second);
  }
}
