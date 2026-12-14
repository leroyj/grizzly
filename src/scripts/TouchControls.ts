const MIN_PRESS_MS = 120;

function dispatchKey(type: 'keydown' | 'keyup', key: string): void {
  window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
}

/**
 * Wire the on-screen controls to the same keyboard state the game already
 * listens to. A short minimum press keeps quick taps visible to the 40 fps
 * loop; Space and Enter are latched by Keyboarder until consumed.
 */
export function bindTouchControls(container: HTMLElement): void {
  const buttons = container.querySelectorAll<HTMLButtonElement>('button[data-key]');
  buttons.forEach((button) => {
    const key = button.dataset.key;
    if (!key) {
      return;
    }
    let releaseTimer: number | undefined;

    const press = (event: PointerEvent) => {
      event.preventDefault();
      if (releaseTimer !== undefined) {
        window.clearTimeout(releaseTimer);
        releaseTimer = undefined;
      }
      dispatchKey('keydown', key);
      button.setPointerCapture(event.pointerId);
    };

    const release = (event: PointerEvent) => {
      event.preventDefault();
      if (releaseTimer !== undefined) {
        window.clearTimeout(releaseTimer);
      }
      releaseTimer = window.setTimeout(() => {
        dispatchKey('keyup', key);
        releaseTimer = undefined;
      }, MIN_PRESS_MS);
    };

    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('pointerleave', release);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  });
}
