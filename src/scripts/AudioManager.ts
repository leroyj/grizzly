import { logger } from './logger';
import type { HitSound } from './hitSounds';

/**
 * Owns all audio playback so level transitions and one-shot sounds have a
 * single lifecycle. Also swallows autoplay-policy rejections instead of
 * leaving unhandled promise rejections in the console.
 */
export class AudioManager {
  private loopedAudio: HTMLAudioElement | null = null;
  private readonly oneShotAudios = new Set<HTMLAudioElement>();
  private audioContext: AudioContext | null = null;

  playLoop(src: string, volume = 0.7): void {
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

  playOnce(src: string, volume = 0.75): void {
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
  playSequence(sources: string[], volume = 0.85): void {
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

  /** Synthesized impact sound, distinct per target type. */
  playHit(kind: HitSound): void {
    switch (kind) {
      case 'lemming':
        this.playTone(900, 1500, 0.09, 'triangle', 0.3);
        this.playTone(1500, 700, 0.1, 'triangle', 0.22, 0.08);
        break;
      case 'chicken':
        this.playTone(320, 420, 0.06, 'square', 0.28);
        this.playTone(420, 300, 0.06, 'square', 0.24, 0.07);
        break;
      case 'zenithal':
        this.playTone(1300, 1900, 0.18, 'sine', 0.32);
        this.playTone(1900, 1300, 0.2, 'sine', 0.2, 0.05);
        break;
      case 'caribou':
        this.playTone(150, 80, 0.22, 'sawtooth', 0.28);
        break;
    }
  }

  private playTone(
    frequency: number,
    endFrequency: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const context = this.getAudioContext();
    if (!context) {
      return;
    }
    if (context.state === 'suspended') {
      void context.resume();
    }
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFrequency, 1), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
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
