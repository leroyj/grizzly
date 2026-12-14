import { logger } from './logger';
export type KeyState = {
  DOWN: boolean;
  UP: boolean;
  LEFT: boolean;
  RIGHT: boolean;
  SPACE: boolean;
  ESCAPE: boolean;
};
export class Keyboarder {
  keyState: KeyState = {
    DOWN: false,
    UP: false,
    LEFT: false,
    RIGHT: false,
    SPACE: false,
    ESCAPE: false,
  };

  constructor() {
    window.addEventListener('keydown', this.keyDownHandle.bind(this), true);
    /* key up*/
    window.addEventListener('keyup', this.keyUpHandle.bind(this), true);
  }

  reinitialize() {
    this.keyState = {
      DOWN: false,
      UP: false,
      LEFT: false,
      RIGHT: false,
      SPACE: false,
      ESCAPE: false,
    };
  }

  destructor() {
    window.removeEventListener('keydown', this.keyDownHandle, true);
    /* key up*/
    window.removeEventListener('keyup', this.keyUpHandle, true);
  }

  keyDownHandle(event: KeyboardEvent) {
    if (event.defaultPrevented) {
      return; // Do nothing if the event was already processed
    }
    if (event.repeat) {
      return; // Do nothing if the event was already processed
    }
    switch (event.key) {
      case 'Down': // IE/Edge specific value
      case 'ArrowDown':
        this.keyState.DOWN = true;
        //grizzlyArm.lower();
        logger.debug('ArrowDown: lower');
        break;
      case 'Up': // IE/Edge specific value
      case 'ArrowUp':
        this.keyState.UP = true;
        //grizzlyArm.higher();
        logger.debug('ArrowUp: lift');
        break;
      case 'Left': // IE/Edge specific value
      case 'ArrowLeft':
        this.keyState.LEFT = true;
        //grizzlyArm.powerDown();
        logger.debug('ArrowLeft: speedDown');
        break;
      case 'Right': // IE/Edge specific value
      case 'ArrowRight':
        this.keyState.RIGHT = true;
        //grizzlyArm.powerUp();
        logger.debug('ArrowRight: speedDown');
        break;
      case ' ':
        this.keyState.SPACE = true;
        //grizzlyArm.throwProjectile();
        logger.debug(' : launch');
        break;
      case 'Esc': // IE/Edge specific value
      case 'Escape':
        this.keyState.ESCAPE = true;
        //reinitialize();
        logger.debug('Escape: reinitialize');
        break;
      default:
        return; // Quit when this doesn't handle the key event.
    }
    // Cancel the default action to avoid it being handled twice
    event.preventDefault();
  }

  keyUpHandle(event: KeyboardEvent) {
    if (event.defaultPrevented) {
      return; // Do nothing if the event was already processed
    }
    switch (event.key) {
      case 'Down': // IE/Edge specific value
      case 'ArrowDown':
        this.keyState.DOWN = false;
        logger.debug('ArrowDown released');
        break;
      case 'Up': // IE/Edge specific value
      case 'ArrowUp':
        this.keyState.UP = false;
        logger.debug('ArrowUp released');
        break;
      case 'Left': // IE/Edge specific value
      case 'ArrowLeft':
        this.keyState.LEFT = false;
        logger.debug('ArrowLeft released');
        break;
      case 'Right': // IE/Edge specific value
      case 'ArrowRight':
        this.keyState.RIGHT = false;
        logger.debug('ArrowRight released');
        break;
      case ' ':
        this.keyState.SPACE = false;
        logger.debug(' released');
        break;
      case 'Esc': // IE/Edge specific value
      case 'Escape':
        this.keyState.ESCAPE = false;
        logger.debug('Escape released');
        break;
      default:
        return; // Quit when this doesn't handle the key event.
    }
    // Cancel the default action to avoid it being handled twice
    event.preventDefault();
  }
}
