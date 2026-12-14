import { logger } from './logger';

/**
 * Owns all audio playback so level transitions and one-shot sounds have a
 * single lifecycle. Also swallows autoplay-policy rejections instead of
 * leaving unhandled promise rejections in the console.
 */
export class AudioManager {
  private loopedAudio: HTMLAudioElement | null = null;
  private readonly oneShotAudios = new Set<HTMLAudioElement>();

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

  private safePlay(audio: HTMLAudioElement): Promise<void> | undefined {
    try {
      return audio.play();
    } catch (error) {
      logger.debug('[AudioManager] play() failed: ' + error);
      return undefined;
    }
  }
}
