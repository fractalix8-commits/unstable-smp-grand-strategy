import type { GameState } from './types';
export function createInitialState(seed = 20240421): GameState {
  return {
    seed, tick: 0, day: 1, stability: 62, treasury: 100, publicTrust: 50,
    events: [{ id: 'evt-start', tick: 0, title: 'A strange beginning',
      description: 'The world enters an unstable new chapter. The player starts at the opening of the Exploit Arc.' }]
  };
}