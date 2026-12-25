import type { GameOrder, GameState } from './types';
import { randomFromSeed } from './rng';

export function reduceGame(state: GameState, order: GameOrder): GameState {
  if (order.type === 'ADJUST_POLICY') {
    const key = order.policy === 'TRANSPARENCY' ? 'publicTrust' : 'treasury';
    const current = state[key];
    const next = Math.max(0, Math.min(1000, current + order.delta * (order.policy === 'TRADE' ? 5 : 2)));
    return { ...state, [key]: next };
  }
  const nextTick = state.tick + 1;
  const drift = randomFromSeed(state.seed, nextTick);
  const stability = Math.max(0, Math.min(100, state.stability + (drift > 0.55 ? 1 : drift < 0.2 ? -1 : 0)));
  const event = { id: `evt-${nextTick}`, tick: nextTick, title: `Day ${state.day + 1}`,
    description: 'The simulation advances. Independent actors and faction systems will be added in a later engine milestone.' };
  return { ...state, tick: nextTick, day: state.day + 1, stability, events: [...state.events, event] };
}

export function stateFingerprint(state: GameState): string {
  return [state.seed, state.tick, state.day, state.stability, state.treasury, state.publicTrust,
    state.events.map(e => `${e.id}:${e.title}:${e.description}`).join('|')].join('::');
}