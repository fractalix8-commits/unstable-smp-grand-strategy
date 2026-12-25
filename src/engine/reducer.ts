import type { ItemId } from '../economy/catalog';
import { ITEM_CATALOG } from '../economy/catalog';
import { updateItemMarket } from '../economy/market';
import type { GameOrder, GameState } from './types';
import { randomFromSeed } from './rng';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function reduceGame(state: GameState, order: GameOrder): GameState {
  if (order.type === 'ADJUST_POLICY') {
    const nextTrust = clamp(state.publicTrust + order.delta * 2, -100, 100);
    return { ...state, publicTrust: nextTrust };
  }

  const nextTick = state.tick + 1;
  const drift = randomFromSeed(state.seed, nextTick);
  const stability = clamp(state.stability + (drift > 0.55 ? 1 : drift < 0.2 ? -1 : 0), 0, 100);
  const itemMarketPrices = updateItemMarket(state.seed, nextTick, state.itemMarketPrices);
  const diamondChange = itemMarketPrices.diamond - state.itemMarketPrices.diamond;
  const marketNote = diamondChange === 0
    ? 'The diamond commodity quote held steady.'
    : `The diamond commodity quote ${diamondChange > 0 ? 'rose' : 'fell'} by ${Math.abs(diamondChange)} TP per item.`;
  const event = {
    id: `evt-${nextTick}`,
    tick: nextTick,
    title: `Day ${state.day + 1}`,
    description: `The world advances. ${marketNote} Currency face values remain fixed; goods are valued at current market quotes.`
  };

  return {
    ...state,
    tick: nextTick,
    day: state.day + 1,
    stability,
    previousItemMarketPrices: state.itemMarketPrices,
    itemMarketPrices,
    events: [...state.events, event]
  };
}

export function getItemPriceChange(state: GameState, item: ItemId): number {
  return state.itemMarketPrices[item] - state.previousItemMarketPrices[item];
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
  const goods = Object.entries(state.goodsInventory).sort(([a], [b]) => a.localeCompare(b)).map(([id, quantity]) => `${id}:${quantity}`).join('|');
  const purse = Object.entries(state.currencyPurse).sort(([a], [b]) => a.localeCompare(b)).map(([id, quantity]) => `${id}:${quantity}`).join('|');
  const prices = ITEM_CATALOG.map(item => `${item.id}:${state.itemMarketPrices[item.id]}:${state.previousItemMarketPrices[item.id]}`).join('|');
  return [
    state.seed, state.tick, state.day, state.stability, state.publicTrust,
    goods, purse, prices,
    state.events.map(event => `${event.id}:${event.title}:${event.description}`).join('|')
  ].join('::');
}
