import type { CurrencyPurse, ItemInventory } from '../economy/catalog';
import { createInitialItemMarket } from '../economy/market';
import type { GameState } from './types';

const startingGoods: ItemInventory = {
  copper_ingot: 24,
  iron_ingot: 32,
  gold_ingot: 12,
  lapis_lazuli: 16,
  redstone: 20,
  emerald: 5,
  ancient_debris: 0,
  oak_log: 48,
  stone: 128,
  bread: 24,
  ender_pearl: 8
};

const startingCurrency: CurrencyPurse = {
  coal: 64,
  diamond: 3
};

export function createInitialState(seed = 20240421): GameState {
  const market = createInitialItemMarket();
  return {
    seed,
    tick: 0,
    day: 1,
    stability: 62,
    publicTrust: 12,
    goodsInventory: { ...startingGoods },
    currencyPurse: { ...startingCurrency },
    itemMarketPrices: market,
    previousItemMarketPrices: { ...market },
    events: [{
      id: 'evt-start',
      tick: 0,
      title: 'A strange beginning',
      description: 'The world enters an unstable new chapter. The player starts at the opening of the Exploit Arc.'
    }]
  };
}
