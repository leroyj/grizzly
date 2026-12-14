export type TutorialStep = 'aim' | 'power' | 'launch' | 'hit';

export type TutorialInput = {
  aim: boolean;
  power: boolean;
  projectileInFlight: boolean;
  completed: boolean;
};

export const TUTORIAL_HINTS: Record<TutorialStep, string> = {
  aim: 'Aim with ▲ / ▼',
  power: 'Set power with ◀ / ▶',
  launch: 'Press SPACE or 🐟 to launch',
  hit: 'Hit the lemming!',
};

/**
 * Advance the guided tutorial as the player performs each action. The level
 * completion always ends the tutorial, even if the player skipped steps.
 */
export function nextTutorialStep(
  step: TutorialStep | null,
  input: TutorialInput,
): TutorialStep | null {
  if (step === null || input.completed) {
    return null;
  }
  switch (step) {
    case 'aim':
      return input.aim ? 'power' : step;
    case 'power':
      return input.power ? 'launch' : step;
    case 'launch':
      return input.projectileInFlight ? 'hit' : step;
    case 'hit':
      return step;
  }
}
