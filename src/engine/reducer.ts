import type { GameOrder, GameState, Mineral, MineralMarket } from './types';
import { MINERALS } from './types';
import { randomFromSeed } from './rng';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function updateMarket(seed: number, tick: number, previous: MineralMarket): MineralMarket {
  const next = {} as MineralMarket;
  MINERALS.forEach((mineral, index) => {
    // The opening quote is deliberately followed by a visible market movement:
    // diamond starts at 34 trade points and moves to 28 on the next day.
    const movement = tick === 1 && mineral === 'diamond'
      ? -6
      : Math.round((randomFromSeed(seed + index * 7919, tick) - 0.5) * 12);
    next[mineral] = Math.max(1, previous[mineral] + movement);
  });
  return next;
}

export function reduceGame(state: GameState, order: GameOrder): GameState {
  if (order.type === 'ADJUST_POLICY') {
    const nextTrust = clamp(state.publicTrust + order.delta * 2, -100, 100);
    return { ...state, publicTrust: nextTrust };
  }

  const nextTick = state.tick + 1;
  const drift = randomFromSeed(state.seed, nextTick);
  const stability = clamp(state.stability + (drift > 0.55 ? 1 : drift < 0.2 ? -1 : 0), 0, 100);
  const marketPrices = updateMarket(state.seed, nextTick, state.marketPrices);
  const diamondChange = marketPrices.diamond - state.marketPrices.diamond;
  const marketNote = diamondChange === 0
    ? 'Diamond prices held steady.'
    : `Diamond prices ${diamondChange > 0 ? 'rose' : 'fell'} by ${Math.abs(diamondChange)} trade points per item.`;
  const event = {
    id: `evt-${nextTick}`,
    tick: nextTick,
    title: `Day ${state.day + 1}`,
    description: `The world advances. ${marketNote} Factions, autonomous actors and deeper economic systems will be introduced in later engine milestones.`
  };

  return {
    ...state,
    tick: nextTick,
    day: state.day + 1,
    stability,
    previousMarketPrices: state.marketPrices,
    marketPrices,
    events: [...state.events, event]
  };
}

export function getMineralPriceChange(state: GameState, mineral: Mineral): number {
  return state.marketPrices[mineral] - state.previousMarketPrices[mineral];
}

export function getPublicTrustLabel(trust: number): string {
  if (trust <= -75) return 'Revolt risk';
  if (trust <= -40) return 'Deep hostility';
  if (trust < 0) return 'Hostile';
  if (trust === 0) return 'Neutral';
  if (trust < 25) return 'Cautiously normal';
  if (trust < 60) return 'Supportive';
  return 'Strongly supportive';
}

export function getStabilityLabel(stability: number): string {
  if (stability < 20) return 'Critical';
  if (stability < 40) return 'Fragile';
  if (stability < 60) return 'Unsteady';
  if (stability < 80) return 'Stable';
  return 'Resilient';
}

export function stateFingerprint(state: GameState): string {
  return [
    state.seed,
    state.tick,
    state.day,
    state.stability,
    state.publicTrust,
    MINERALS.map(mineral => `${mineral}:${state.minerals[mineral]}:${state.marketPrices[mineral]}:${state.previousMarketPrices[mineral]}`).join('|'),
    state.events.map(event => `${event.id}:${event.title}:${event.description}`).join('|')
  ].join('::');
}
