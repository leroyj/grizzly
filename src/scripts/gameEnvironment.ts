import { SPRITE_FRAME_COUNT, TARGET_FPS } from './config';
import { logger } from './logger';
import { JsonLevel } from './JsonLevelType';
import { Character } from './Characters';
import { ScoreBoard } from './ScoreBoard';
import { Keyboarder } from './Keyboarder';
import { GameEnv, GameObject } from './GameObject';

export class GameEnvironment implements GameEnv {
  gameObjectList: GameObject[] = [];
  keyboarder: Keyboarder;
  private reqId: number = 0;
  private scoreBoard: ScoreBoard;
  private levelCompleted: boolean;
  private levelEndSound: string;
  private remainingAmmunitions: number;
  private levelIndex: number;

  constructor(level: JsonLevel, score: ScoreBoard, keyboarder: Keyboarder, levelIndex: number) {
    this.levelCompleted = false;
    this.keyboarder =
      keyboarder ??
      (() => {
        throw new Error('ERROR: No keyboarder available');
      })();
    this.remainingAmmunitions = 99;
    this.scoreBoard =
      score ??
      (() => {
        throw new Error('ERROR: No score available');
      })();
    this.levelIndex = levelIndex;
    score.setlevelName(level.levelName);
    score.setRemainingAmmunition(this.remainingAmmunitions);
    this.loadCharacters(level);
    this.loadCharactersImages();
    this.loadSound(level.levelSound);
    this.levelEndSound = level.levelEndSound;
  }

  private loadCharacters(level: JsonLevel) {
    logger.debug('[loadCharacters] start to load Characters...');
    level.characterList.forEach((character) => {
      logger.debug('[loadCharacters] current Character: ' + character.name);
      const newCharacter: Character = new Character(character, this);
      logger.debug('[loadCharacters] DEBUG GameEnvironment:');
      logger.debug(this);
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
            logger.debug('image.src:' + currentCharacter.image.src);
          }),
      ),
    )
      .then(this.waitForUserToStart.bind(this))
      .catch((error) => {
        logger.error(error);
      }); //initialize as soon as all the images are loaded (asynchronous tasl)
  }

  private loadSound(levelSoundsrc: string) {
    //play sound
    const sound = document.createElement('audio');
    sound.id = 'audio-player';
    sound.controls = true;
    sound.autoplay = true;
    sound.loop = true;
    sound.volume = 0.5;
    sound.src = levelSoundsrc;
    const musicPlayerElement = document.getElementById('music-player');
    if (!musicPlayerElement) {
      throw new Error('ERROR: No music-player Element in HTML page');
    }
    musicPlayerElement.appendChild(sound);
  }

  private stopSound() {
    const sound = document.getElementById('audio-player');
    if (sound instanceof HTMLAudioElement) {
      sound.pause();
    }
  }

  private loadEndSound() {
    const audio = new Audio(this.levelEndSound);
    audio.play();
  }

  private waitForUserToStart() {
    logger.debug('[waitForUserToStart]');
    logger.debug(this);
    this.scoreBoard.displayReadyToStart();
    this.draw();
    window.onkeypress = (event) => {
      if (event.key == 'Enter') {
        this.scoreBoard.resetMessageDisplayed();
        this.initialize();
        window.onkeypress = null;
      }
    };
  }

  private initialize() {
    //draw character image
    logger.debug('[initialize] Initialize animation loop');
    const animate = (timestamp: DOMHighResTimeStamp) => {
      const elapsedTime = timestamp - then;
      if (!this.keyboarder.keyState.ESCAPE && !this.levelCompleted) {
        const currentTime = timestamp - startTime;
        // Queue up the next call to tick with the browser.
        this.reqId = requestAnimationFrame(animate);
        if (elapsedTime > fpsInterval) {
          then = timestamp - (elapsedTime % fpsInterval);
          // Update game state.
          this.update(currentTime);
          // Draw game bodies.
          this.draw();
        } else {
          //logger.debug("ElapsedTime: "+elapsedTime +" and fpsInterval"+fpsInterval)
        }
      } else {
        logger.debug(this.keyboarder.keyState);
        logger.debug(
          '[RAF] Cancelled animation loop by ESCAPE: ' + this.keyboarder.keyState.ESCAPE,
        );
        logger.debug('[RAF] Cancelled animation loop by levelCompleted: ' + this.levelCompleted);
        logger.debug('[RAF] ReqId (inside the RAF): ' + this.reqId);
        window.cancelAnimationFrame(this.reqId);
        this.scoreBoard.displayLevelCompleted();
        this.stopSound();
        this.loadEndSound();
        const event = new CustomEvent('nextLevel', { detail: this.levelIndex });
        const gameElement: Element =
          document.getElementById('game') ??
          (() => {
            throw new Error('ERROR: No game Element in HTML page');
          })();
        gameElement.dispatchEvent(event);
      }
    };
    const fps: number = TARGET_FPS;
    const fpsInterval: number = 1000 / fps;
    const startTime = window.performance.now();
    let then = startTime;
    logger.debug('startTime: ' + startTime + ' fps:' + fps + ' fpsinterval: ' + fpsInterval);

    this.reqId = requestAnimationFrame(animate);
  }

  private update(currentTime: DOMHighResTimeStamp) {
    const projectileList: GameObject[] = [];
    const characterList: Character[] = [];
    this.gameObjectList.forEach((currentObject) => {
      currentObject.update(currentTime);
      //logger.debug("CURRENTOBJECTNAME: "+currentObject.name)
      if (currentObject.name.includes('projectile-')) {
        projectileList.push(currentObject);
        //logger.debug ("PROJECTILE: "+currentObject.name);
      } else {
        characterList.push(currentObject as Character);
      }
    });
    if (projectileList.length) {
      logger.debug('BEFORE DETECTION');
      projectileList.forEach((currentProjectile) => {
        characterList.forEach((currentCharacter) => {
          if (this.isColliding(currentProjectile, currentCharacter)) {
            logger.debug('[COLLISION DETECTION]');
            logger.debug(currentProjectile);
            logger.debug(currentCharacter);
            this.scoreBoard.addPoints(currentCharacter.pointsToScore);
            currentProjectile.outOfGame = true;
            currentProjectile.wipeCanvas();
            currentCharacter.outOfGame = true;
            currentCharacter.wipeCanvas();
            this.cleanUpObjectList();
            logger.debug(this.gameObjectList);
          }
        });
      });
    }
  }

  private draw() {
    this.gameObjectList.forEach((currentObject) => {
      currentObject.draw();
    });
    this.scoreBoard.draw();
  }

  addGameObjectToList(gameObject: GameObject) {
    this.gameObjectList.push(gameObject);
  }

  private cleanUpObjectList() {
    const lengthBeforeCleanUp: number = this.gameObjectList.length;
    this.gameObjectList = this.gameObjectList.filter(
      (currentObject) => currentObject.outOfGame === false,
    );
    const lengthAfterCleanUp: number = this.gameObjectList.length;
    logger.debug(
      '[cleanUpObjectList] ObjectList length after cleaning: ' +
        lengthAfterCleanUp +
        '(' +
        (lengthBeforeCleanUp - lengthAfterCleanUp) +
        ' deleted)',
    );
  }

  getKeyboarder(): Keyboarder {
    return this.keyboarder;
  }

  levelcompleted(): void {
    logger.debug('End Of Level!');
    this.levelCompleted = true;
    logger.debug('ReqId: ' + this.reqId);
  }

  setremainingAmmunitions(remainingAmmunitions: number): void {
    this.remainingAmmunitions = remainingAmmunitions;
    this.scoreBoard.setRemainingAmmunition(remainingAmmunitions);
  }

  isColliding(gameObject1: GameObject, gameObject2: GameObject) {
    return (
      gameObject2.collisionDetection &&
      gameObject1.positionX <
        gameObject2.positionX + gameObject2.image.width / SPRITE_FRAME_COUNT &&
      gameObject1.positionX + gameObject1.image.width / SPRITE_FRAME_COUNT >
        gameObject2.positionX &&
      gameObject1.positionY < gameObject2.positionY + gameObject2.image.height &&
      gameObject1.image.height + gameObject1.positionY > gameObject2.positionY
    );
  }
}
