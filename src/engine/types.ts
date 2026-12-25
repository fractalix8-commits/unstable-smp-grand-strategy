export type EvidenceClass = 'OFFICIAL' | 'VERIFIED_COMMUNITY' | 'COMMUNITY_REPORT' | 'UNCONFIRMED';

export type Mineral =
  | 'coal'
  | 'copper'
  | 'iron'
  | 'gold'
  | 'lapis'
  | 'redstone'
  | 'diamond'
  | 'emerald'
  | 'ancientDebris';

export const MINERALS: Mineral[] = [
  'coal', 'copper', 'iron', 'gold', 'lapis', 'redstone', 'diamond', 'emerald', 'ancientDebris'
];

export type MineralInventory = Record<Mineral, number>;
export type MineralMarket = Record<Mineral, number>;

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
  minerals: MineralInventory;
  marketPrices: MineralMarket;
  previousMarketPrices: MineralMarket;
  events: GameEvent[];
}

export type GameOrder =
  | { type: 'ADVANCE_TICK' }
  | { type: 'ADJUST_POLICY'; policy: 'TRANSPARENCY'; delta: -1 | 1 };
