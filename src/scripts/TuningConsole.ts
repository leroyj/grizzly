import { GameSession } from './GameSession';
import { readTuning, Tuning } from './tuning';

/**
 * Live parameter panel shown beside the play screen. Adjusting a value applies
 * it to the running level and keeps the level data in sync so it can be
 * downloaded.
 */
export class TuningConsole {
  private readonly session: GameSession;
  private readonly levelLabel: HTMLElement;
  private readonly windInput: HTMLInputElement;
  private readonly windOutput: HTMLOutputElement;
  private readonly angleInput: HTMLInputElement;
  private readonly angleOutput: HTMLOutputElement;
  private readonly powerInput: HTMLInputElement;
  private readonly powerOutput: HTMLOutputElement;
  private readonly ammoInput: HTMLInputElement;
  private readonly downloadButton: HTMLButtonElement;

  constructor(session: GameSession, container: HTMLElement) {
    this.session = session;
    container.innerHTML = `
      <h2>Level tuning</h2>
      <p class="tuning-level"></p>
      <label>Wind <input id="tune-wind" type="range" min="-1" max="1" step="0.05" /><output for="tune-wind"></output></label>
      <label>Angle <input id="tune-angle" type="range" min="10" max="120" step="1" /><output for="tune-angle"></output></label>
      <label>Power <input id="tune-power" type="range" min="15" max="30" step="0.5" /><output for="tune-power"></output></label>
      <label>Ammo <input id="tune-ammo" type="number" min="0" max="30" step="1" /></label>
      <button id="tune-download" type="button">Download level</button>
    `;

    this.levelLabel = this.require<HTMLElement>(container, '.tuning-level');
    this.windInput = this.require<HTMLInputElement>(container, '#tune-wind');
    this.windOutput = this.require<HTMLOutputElement>(container, 'output[for="tune-wind"]');
    this.angleInput = this.require<HTMLInputElement>(container, '#tune-angle');
    this.angleOutput = this.require<HTMLOutputElement>(container, 'output[for="tune-angle"]');
    this.powerInput = this.require<HTMLInputElement>(container, '#tune-power');
    this.powerOutput = this.require<HTMLOutputElement>(container, 'output[for="tune-power"]');
    this.ammoInput = this.require<HTMLInputElement>(container, '#tune-ammo');
    this.downloadButton = this.require<HTMLButtonElement>(container, '#tune-download');

    for (const input of [this.windInput, this.angleInput, this.powerInput, this.ammoInput]) {
      input.addEventListener('input', this.apply);
    }
    this.downloadButton.addEventListener('click', this.download);
    document.getElementById('game')?.addEventListener('levelStarted', this.refresh);
    this.refresh();
  }

  private require<T extends Element>(container: HTMLElement, selector: string): T {
    const element = container.querySelector<T>(selector);
    if (!element) {
      throw new Error(`ERROR: Tuning console is missing ${selector}`);
    }
    return element;
  }

  private readInputs(): Tuning {
    return {
      wind: Number.parseFloat(this.windInput.value),
      angle: Number.parseFloat(this.angleInput.value),
      power: Number.parseFloat(this.powerInput.value),
      ammunition: Number.parseInt(this.ammoInput.value, 10),
    };
  }

  private readonly apply = () => {
    const tuning = this.readInputs();
    this.session.applyTuning(tuning);
    this.render(tuning);
  };

  private readonly refresh = () => {
    const tuning = readTuning(this.session.getCurrentLevel());
    this.windInput.value = String(tuning.wind);
    this.angleInput.value = String(tuning.angle);
    this.powerInput.value = String(tuning.power);
    this.ammoInput.value = String(tuning.ammunition);
    this.levelLabel.textContent = this.session.getCurrentLevel().levelName;
    this.render(tuning);
  };

  private render(tuning: Tuning) {
    this.windOutput.textContent = tuning.wind.toFixed(2);
    this.angleOutput.textContent = String(tuning.angle);
    this.powerOutput.textContent = tuning.power.toFixed(1);
  }

  private readonly download = () => {
    const level = this.session.getCurrentLevel();
    const blob = new Blob([JSON.stringify(level, null, 4) + '\n'], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `level${this.session.getLevelIndex() + 1}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
}
