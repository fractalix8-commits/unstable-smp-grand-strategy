import type { GameState, MineralInventory, MineralMarket } from './types';

const startingMinerals: MineralInventory = {
  coal: 64,
  copper: 24,
  iron: 32,
  gold: 12,
  lapis: 16,
  redstone: 20,
  diamond: 3,
  emerald: 5,
  ancientDebris: 0
};

// Values are market quotes in trade points per item, not a spendable currency balance.
const startingMarket: MineralMarket = {
  coal: 1,
  copper: 3,
  iron: 8,
  gold: 16,
  lapis: 5,
  redstone: 4,
  diamond: 34,
  emerald: 22,
  ancientDebris: 55
};

export function createInitialState(seed = 20240421): GameState {
  return {
    seed,
    tick: 0,
    day: 1,
    stability: 62,
    publicTrust: 12,
    minerals: { ...startingMinerals },
    marketPrices: { ...startingMarket },
    previousMarketPrices: { ...startingMarket },
    events: [{
      id: 'evt-start',
      tick: 0,
      title: 'A strange beginning',
      description: 'The world enters an unstable new chapter. The player starts at the opening of the Exploit Arc.'
    }]
  };
}
