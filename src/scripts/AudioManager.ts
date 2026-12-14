import { logger } from './logger';

/**
 * Owns all audio playback so level transitions and one-shot sounds have a
 * single lifecycle. Also swallows autoplay-policy rejections instead of
 * leaving unhandled promise rejections in the console.
 */
export class AudioManager {
  private loopedAudio: HTMLAudioElement | null = null;
  private readonly oneShotAudios = new Set<HTMLAudioElement>();
  private audioContext: AudioContext | null = null;

  playLoop(src: string, volume = 0.5): void {
    this.stopLoop();
    const audio = new Audio(src);
    audio.id = 'audio-player';
    audio.loop = true;
    audio.controls = true;
    audio.autoplay = true;
    audio.volume = volume;
    this.loopedAudio = audio;

    const container = document.getElementById('music-player');
    if (container) {
      container.replaceChildren(audio);
    }
    this.safePlay(audio);
  }

  stopLoop(): void {
    if (!this.loopedAudio) {
      return;
    }
    this.loopedAudio.pause();
    this.loopedAudio.remove();
    this.loopedAudio = null;
  }

  /** Stop the loop and every one-shot currently playing (e.g. on reset). */
  stopAll(): void {
    this.stopLoop();
    for (const audio of this.oneShotAudios) {
      audio.pause();
    }
    this.oneShotAudios.clear();
  }

  playOnce(src: string, volume = 0.5): void {
    const audio = new Audio(src);
    audio.volume = volume;
    this.oneShotAudios.add(audio);
    audio.addEventListener('ended', () => {
      this.oneShotAudios.delete(audio);
    });
    const result = this.safePlay(audio);
    if (result) {
      result.catch(() => {
        this.oneShotAudios.delete(audio);
      });
    }
  }

  /** Play sources one after another (e.g. tabodi then the game-over theme). */
  playSequence(sources: string[], volume = 0.6): void {
    const playAt = (index: number) => {
      const src = sources[index];
      if (!src) {
        return;
      }
      const audio = new Audio(src);
      audio.volume = volume;
      this.oneShotAudios.add(audio);
      const cleanup = () => this.oneShotAudios.delete(audio);
      audio.addEventListener('ended', () => {
        cleanup();
        playAt(index + 1);
      });
      audio.addEventListener('error', cleanup);
      const result = this.safePlay(audio);
      if (result) {
        result.catch(cleanup);
      }
    };
    playAt(0);
  }

  /** Short synthesized pop for a collision (no audio asset needed). */
  playCollision(): void {
    const context = this.getAudioContext();
    if (!context) {
      return;
    }
    if (context.state === 'suspended') {
      void context.resume();
    }
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(620, now);
    oscillator.frequency.exponentialRampToValueAtTime(180, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.17);
  }

  private getAudioContext(): AudioContext | null {
    if (typeof AudioContext === 'undefined') {
      return null;
    }
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  private safePlay(audio: HTMLAudioElement): Promise<void> | undefined {
    try {
      return audio.play();
    } catch (error) {
      logger.debug('[AudioManager] play() failed: ' + error);
      return undefined;
    }
  }
}
