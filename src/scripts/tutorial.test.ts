import { describe, expect, it } from 'vitest';
import { nextTutorialStep, TUTORIAL_HINTS, TutorialStep } from './tutorial';

const input = (overrides: Partial<Parameters<typeof nextTutorialStep>[1]> = {}) => ({
  aim: false,
  power: false,
  projectileInFlight: false,
  completed: false,
  ...overrides,
});

describe('nextTutorialStep', () => {
  it('stays on the current step without input', () => {
    expect(nextTutorialStep('aim', input())).toBe('aim');
    expect(nextTutorialStep('power', input())).toBe('power');
    expect(nextTutorialStep('launch', input())).toBe('launch');
    expect(nextTutorialStep('hit', input())).toBe('hit');
  });

  it('advances aim -> power -> launch -> hit', () => {
    expect(nextTutorialStep('aim', input({ aim: true }))).toBe('power');
    expect(nextTutorialStep('power', input({ power: true }))).toBe('launch');
    expect(nextTutorialStep('launch', input({ projectileInFlight: true }))).toBe('hit');
  });

  it('ends when the level is completed, even from an early step', () => {
    expect(nextTutorialStep('aim', input({ completed: true }))).toBeNull();
    expect(nextTutorialStep('hit', input({ completed: true }))).toBeNull();
    expect(nextTutorialStep(null, input())).toBeNull();
  });

  it('has a hint for every step', () => {
    const steps: TutorialStep[] = ['aim', 'power', 'launch', 'hit'];
    for (const step of steps) {
      expect(TUTORIAL_HINTS[step]).toBeTruthy();
    }
  });
});
