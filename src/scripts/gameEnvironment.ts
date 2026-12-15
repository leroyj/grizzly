import {
  FAILURE_EFFECT_DELAY_MS,
  GAME_HEIGHT,
  GAME_WIDTH,
  LANDING_Y,
  LEVEL_TRANSITION_DELAY_MS,
  PARTICLE_COUNT,
  SPRITE_FRAME_COUNT,
  TARGET_FPS,
} from './config';
import { logger } from './logger';
import { AudioManager } from './AudioManager';
import { boxesOverlap } from './collision';
import { JsonLevel } from './JsonLevelType';
import { Character, Projectile } from './Characters';
import { Dropping, LemmingBurst } from './Effects';
import { Particle } from './Particle';
import { ScoreBoard } from './ScoreBoard';
import { Keyboarder } from './Keyboarder';
import { GameEnv, GameObject } from './GameObject';
import { nextTutorialStep, TUTORIAL_HINTS, TutorialStep } from './tutorial';
import type { Tuning } from './tuning';

type EndReason = 'completed' | 'failed';

const OVERFLOW_LEMMINGS = 24;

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
  private levelEndSound: string;
  private readonly levelSound: string;
  private remainingAmmunitions: number;
  private levelIndex: number;
  private readonly audioManager: AudioManager;
  private wind: number;
  private remainingTargets = 0;
  private pendingFailure = false;
  private endReason: EndReason | null = null;
  private failureMessage = '';
  private ending = false;
  private endTime = 0;
  private effectUntil = 0;
  private messageShown = false;
  private tutorialStep: TutorialStep | null = null;

  constructor(
    level: JsonLevel,
    score: ScoreBoard,
    keyboarder: Keyboarder,
    audioManager: AudioManager,
    levelIndex: number,
  ) {
    this.keyboarder = keyboarder;
    this.remainingAmmunitions = 99;
    this.scoreBoard = score;
    this.levelIndex = levelIndex;
    this.audioManager = audioManager;
    this.wind = level.wind ?? 0;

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
    score.setWind(this.wind);
    score.setRemainingAmmunition(this.remainingAmmunitions);
    this.loadCharacters(level);
    this.loadCharactersImages();
    this.levelSound = level.levelSound;
    this.levelEndSound = level.levelEndSound;
    if (level.tutorial) {
      this.tutorialStep = 'aim';
      this.scoreBoard.setHint(TUTORIAL_HINTS.aim);
    }
  }

  private loadCharacters(level: JsonLevel) {
    logger.debug('[loadCharacters] start to load Characters...');
    level.characterList.forEach((character) => {
      logger.debug('[loadCharacters] current Character: ' + character.name);
      const newCharacter: Character = new Character(character, this);
      this.gameObjectList.push(newCharacter);
      if (newCharacter.collisionDetection && newCharacter.pointsToScore > 0) {
        this.remainingTargets += 1;
      }
    });
    logger.debug(
      '[loadCharacters] Loaded ' +
        this.gameObjectList.length +
        ' Characters (' +
        this.remainingTargets +
        ' targets)!',
    );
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
        // Start music from the user gesture so autoplay policy allows it.
        this.audioManager.playLoop(this.levelSound);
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
      if (!this.ending && this.keyboarder.keyState.ESCAPE) {
        this.keyboarder.reinitialize();
        if (window.confirm('Reset the game? Current progress will be lost.')) {
          window.cancelAnimationFrame(this.reqId);
          this.audioManager.stopLoop();
          getGameElement().dispatchEvent(new CustomEvent('resetGame'));
          return;
        }
      }

      const currentTime = timestamp - startTime;

      if (this.endReason && !this.ending) {
        this.ending = true;
        this.canvas.dataset.ending = this.endReason;
        this.audioManager.stopLoop();
        this.scoreBoard.setHint('');
        if (this.endReason === 'completed') {
          this.scoreBoard.displayLevelCompleted();
          this.audioManager.playOnce(this.levelEndSound);
          this.canvas.dataset.message = '';
          this.messageShown = true;
          this.endTime = timestamp + LEVEL_TRANSITION_DELAY_MS;
        } else {
          // Let the failure effect (explosion, rush, dropping) play before
          // the failure splash appears.
          this.canvas.dataset.message = '';
          this.messageShown = false;
          this.effectUntil = timestamp + FAILURE_EFFECT_DELAY_MS;
          this.endTime = this.effectUntil + LEVEL_TRANSITION_DELAY_MS;
        }
        this.draw();
      }

      this.reqId = requestAnimationFrame(animate);

      if (this.ending) {
        if (this.endReason === 'failed' && !this.messageShown && timestamp >= this.effectUntil) {
          const message = this.failureMessage || 'Out of fish!';
          this.scoreBoard.displayLevelFailed(message);
          this.canvas.dataset.message = message;
          this.messageShown = true;
        }
        if (timestamp >= this.endTime) {
          window.cancelAnimationFrame(this.reqId);
          const eventName = this.endReason === 'completed' ? 'nextLevel' : 'levelFailed';
          getGameElement().dispatchEvent(new CustomEvent(eventName, { detail: this.levelIndex }));
          if (this.canvas.isConnected) {
            this.draw();
          }
          return;
        }
        this.update(currentTime);
        this.draw();
        return;
      }

      const elapsedTime = timestamp - then;
      if (elapsedTime > fpsInterval) {
        then = timestamp - (elapsedTime % fpsInterval);
        this.update(currentTime);
        this.draw();
      }
    };

    this.reqId = requestAnimationFrame(animate);
  }

  private update(currentTime: DOMHighResTimeStamp) {
    const projectileList: Projectile[] = [];
    const characterList: Character[] = [];
    this.gameObjectList.forEach((currentObject) => {
      currentObject.update(currentTime);
      if (currentObject.kind === 'projectile') {
        projectileList.push(currentObject as Projectile);
      } else if (currentObject.kind === 'character') {
        characterList.push(currentObject as Character);
      }
    });

    projectileList.forEach((currentProjectile) => {
      characterList.forEach((currentCharacter) => {
        if (currentProjectile.outOfGame || currentCharacter.outOfGame) {
          return;
        }
        if (!this.isColliding(currentProjectile, currentCharacter)) {
          return;
        }

        this.scoreBoard.addPoints(currentCharacter.pointsToScore);
        currentCharacter.outOfGame = true;
        if (currentCharacter.pointsToScore > 0) {
          this.remainingTargets -= 1;
          this.spawnCollisionParticles(currentCharacter);
          this.audioManager.playHit(currentCharacter.hitSound);
          if (this.remainingTargets <= 0) {
            this.levelcompleted();
          }
        }
        currentProjectile.bounce();
      });
    });

    if (!this.ending) {
      this.checkHazards(characterList);
      if (this.pendingFailure && !this.hasActiveProjectiles()) {
        this.triggerFailure('Out of fish!');
      }
      this.advanceTutorial();
    }

    this.cleanUpObjectList();
  }

  private checkHazards(characterList: Character[]) {
    if (this.endReason) {
      return;
    }
    const bear = characterList.find((character) => character.name === 'Grizzly');
    for (const character of characterList) {
      if (!character.hazard || character.outOfGame) {
        continue;
      }
      if (character.hazard === 'dropOnBear') {
        if (bear && Math.abs(character.positionX - bear.positionX) <= 24) {
          this.spawnDropping(character, bear);
          this.triggerFailure('Hard life!');
        }
        continue;
      }
      if (character.positionY >= LANDING_Y) {
        if (character.hazard === 'explode') {
          this.spawnLemmingOverflow(character);
          character.outOfGame = true;
          this.triggerFailure('Lemmings overflow!');
        } else {
          character.runToWindow = true;
          this.triggerFailure("Lemmings are comin'!");
        }
      }
    }
  }

  private spawnLemmingOverflow(character: Character) {
    const centerX = character.positionX + character.image.width / SPRITE_FRAME_COUNT / 2;
    const centerY = character.positionY + character.image.height / 2;
    for (let index = 0; index < OVERFLOW_LEMMINGS; index += 1) {
      this.gameObjectList.push(new LemmingBurst(centerX, centerY));
    }
  }

  private spawnDropping(character: Character, bear: Character) {
    this.gameObjectList.push(
      new Dropping(
        character.positionX + character.image.width / SPRITE_FRAME_COUNT / 2,
        character.positionY + character.image.height,
        bear.positionY + 20,
        () => {
          bear.hitFlash = 1;
        },
      ),
    );
  }

  private advanceTutorial() {
    if (!this.tutorialStep) {
      return;
    }
    const next = nextTutorialStep(this.tutorialStep, {
      aim: this.keyboarder.keyState.UP || this.keyboarder.keyState.DOWN,
      power: this.keyboarder.keyState.LEFT || this.keyboarder.keyState.RIGHT,
      projectileInFlight: this.hasActiveProjectiles(),
      completed: this.endReason === 'completed',
    });
    if (next === this.tutorialStep) {
      return;
    }
    this.tutorialStep = next;
    this.scoreBoard.setHint(next ? TUTORIAL_HINTS[next] : '');
  }

  private hasActiveProjectiles(): boolean {
    return this.gameObjectList.some((gameObject) => gameObject.kind === 'projectile');
  }

  private spawnCollisionParticles(character: Character) {
    const centerX = character.positionX + character.image.width / SPRITE_FRAME_COUNT / 2;
    const centerY = character.positionY + character.image.height / 2;
    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      this.gameObjectList.push(new Particle(centerX, centerY));
    }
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

  getWind(): number {
    return this.wind;
  }

  /** Live tuning from the console: wind, aim and ammunition. */
  applyTuning(tuning: Tuning): void {
    this.wind = tuning.wind;
    this.scoreBoard.setWind(tuning.wind);
    const bear = this.gameObjectList.find((gameObject) => gameObject.name === 'Grizzly') as
      Character | undefined;
    bear?.throwBehavior.setAim?.(tuning.angle, tuning.power);
    bear?.throwBehavior.setAmmunition?.(tuning.ammunition);
  }

  levelcompleted(): void {
    if (this.endReason) {
      return;
    }
    this.pendingFailure = false;
    this.endReason = 'completed';
  }

  outOfAmmunition(): void {
    if (this.endReason) {
      return;
    }
    if (this.hasActiveProjectiles()) {
      // Let the fish already in flight resolve first: they may still win.
      this.pendingFailure = true;
      return;
    }
    this.triggerFailure('Out of fish!');
  }

  private triggerFailure(message: string) {
    if (this.endReason) {
      return;
    }
    this.failureMessage = message;
    this.endReason = 'failed';
  }

  setremainingAmmunitions(remainingAmmunitions: number): void {
    this.remainingAmmunitions = remainingAmmunitions;
    this.scoreBoard.setRemainingAmmunition(remainingAmmunitions);
  }

  isColliding(gameObject1: GameObject, gameObject2: GameObject) {
    if (!gameObject2.collisionDetection) {
      return false;
    }
    return boxesOverlap(gameObject1.collisionBox(), gameObject2.collisionBox());
  }
}
