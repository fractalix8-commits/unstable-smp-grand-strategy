import type { CurrencyPurse, ItemInventory, ItemMarket } from '../economy/catalog';

export type EvidenceClass = 'OFFICIAL' | 'VERIFIED_COMMUNITY' | 'COMMUNITY_REPORT' | 'UNCONFIRMED';

export interface GameEvent {
  id: string;
  tick: number;
  title: string;
  description: string;
}

export interface GameState {
  seed: number;
  tick: number;
  day: number;
  stability: number;
  /** Internal sentiment index. The UI presents qualitative bands, not a numeric meter. */
  publicTrust: number;
  /** Tradable goods, valued at current item market quotes. */
  goodsInventory: ItemInventory;
  /** Physical money, valued at fixed face denominations. */
  currencyPurse: CurrencyPurse;
  itemMarketPrices: ItemMarket;
  previousItemMarketPrices: ItemMarket;
  events: GameEvent[];
}

export type GameOrder =
  | { type: 'ADVANCE_TICK' }
  | { type: 'ADJUST_POLICY'; policy: 'TRANSPARENCY'; delta: -1 | 1 };
