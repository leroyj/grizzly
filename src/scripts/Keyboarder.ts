export type KeyState = {
  DOWN: boolean;
  UP: boolean;
  LEFT: boolean;
  RIGHT: boolean;
  SPACE: boolean;
  ESCAPE: boolean;
  ENTER: boolean;
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function emptyKeyState(): KeyState {
  return {
    DOWN: false,
    UP: false,
    LEFT: false,
    RIGHT: false,
    SPACE: false,
    ESCAPE: false,
    ENTER: false,
  };
}

export class Keyboarder {
  keyState: KeyState = emptyKeyState();

  // Store the bound handlers so they can be removed in destructor().
  private readonly onKeyDown = (event: KeyboardEvent) => this.keyDownHandle(event);
  private readonly onKeyUp = (event: KeyboardEvent) => this.keyUpHandle(event);

  constructor() {
    window.addEventListener('keydown', this.onKeyDown, true);
    window.addEventListener('keyup', this.onKeyUp, true);
  }

  reinitialize() {
    this.keyState = emptyKeyState();
  }

  destructor() {
    window.removeEventListener('keydown', this.onKeyDown, true);
    window.removeEventListener('keyup', this.onKeyUp, true);
  }

  keyDownHandle(event: KeyboardEvent) {
    if (isTypingTarget(event.target)) {
      return; // Never hijack keys typed in a form field.
    }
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
        break;
      case 'Up': // IE/Edge specific value
      case 'ArrowUp':
        this.keyState.UP = true;
        break;
      case 'Left': // IE/Edge specific value
      case 'ArrowLeft':
        this.keyState.LEFT = true;
        break;
      case 'Right': // IE/Edge specific value
      case 'ArrowRight':
        this.keyState.RIGHT = true;
        break;
      case ' ':
        this.keyState.SPACE = true;
        break;
      case 'Esc': // IE/Edge specific value
      case 'Escape':
        this.keyState.ESCAPE = true;
        break;
      case 'Enter':
        this.keyState.ENTER = true;
        break;
      default:
        return; // Quit when this doesn't handle the key event.
    }
    // Cancel the default action to avoid it being handled twice
    event.preventDefault();
  }

  keyUpHandle(event: KeyboardEvent) {
    if (isTypingTarget(event.target)) {
      return; // Never hijack keys typed in a form field.
    }
    if (event.defaultPrevented) {
      return; // Do nothing if the event was already processed
    }
    switch (event.key) {
      case 'Down': // IE/Edge specific value
      case 'ArrowDown':
        this.keyState.DOWN = false;
        break;
      case 'Up': // IE/Edge specific value
      case 'ArrowUp':
        this.keyState.UP = false;
        break;
      case 'Left': // IE/Edge specific value
      case 'ArrowLeft':
        this.keyState.LEFT = false;
        break;
      case 'Right': // IE/Edge specific value
      case 'ArrowRight':
        this.keyState.RIGHT = false;
        break;
      case ' ':
        // Space is latched until ThrowBalistics consumes it, so a quick tap
        // is never lost between two animation frames.
        break;
      case 'Esc': // IE/Edge specific value
      case 'Escape':
        // Latched until the loop consumes it for a confirmed reset.
        break;
      case 'Enter':
        // Enter is latched until the start screen consumes it.
        break;
      default:
        return; // Quit when this doesn't handle the key event.
    }
    // Cancel the default action to avoid it being handled twice
    event.preventDefault();
  }
}
