export type EvidenceClass = 'OFFICIAL' | 'VERIFIED_COMMUNITY' | 'COMMUNITY_REPORT' | 'UNCONFIRMED';
export interface GameEvent { id: string; tick: number; title: string; description: string; }
export interface GameState {
  seed: number; tick: number; day: number; stability: number;
  treasury: number; publicTrust: number; events: GameEvent[];
}
export type GameOrder =
  | { type: 'ADVANCE_TICK' }
  | { type: 'ADJUST_POLICY'; policy: 'TRANSPARENCY' | 'TRADE'; delta: -1 | 1 };