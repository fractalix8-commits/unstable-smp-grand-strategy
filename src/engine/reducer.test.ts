import { describe, expect, it } from 'vitest';
import { createInitialState } from './initialState';
import { getItemPriceChange, getPublicTrustLabel, reduceGame, stateFingerprint } from './reducer';

describe('deterministic simulation', () => {
  it('replays the same inputs to the same state', () => {
    const start = createInitialState(42);
    const a = reduceGame(reduceGame(start, { type: 'ADVANCE_TICK' }), { type: 'ADVANCE_TICK' });
    const b = reduceGame(reduceGame(start, { type: 'ADVANCE_TICK' }), { type: 'ADVANCE_TICK' });
    expect(stateFingerprint(a)).toBe(stateFingerprint(b));
  });

  it('does not mutate the previous state', () => {
    const start = createInitialState();
    const next = reduceGame(start, { type: 'ADVANCE_TICK' });
    expect(start.tick).toBe(0);
    expect(next.tick).toBe(1);
    expect(start.itemMarketPrices.diamond).toBe(34);
  });

  it('keeps public trust inside its signed internal range', () => {
    const high = { ...createInitialState(), publicTrust: 100 };
    const low = { ...createInitialState(), publicTrust: -100 };
    expect(reduceGame(high, { type: 'ADJUST_POLICY', policy: 'TRANSPARENCY', delta: 1 }).publicTrust).toBe(100);
    expect(reduceGame(low, { type: 'ADJUST_POLICY', policy: 'TRANSPARENCY', delta: -1 }).publicTrust).toBe(-100);
  });

  it('treats every negative public-trust value as hostile', () => {
    expect(getPublicTrustLabel(-1)).toBe('Hostile');
    expect(getPublicTrustLabel(-60)).toBe('Deep hostility');
    expect(getPublicTrustLabel(0)).toBe('Neutral');
    expect(getPublicTrustLabel(1)).toBe('Cautiously normal');
  });

  it('reprices goods without changing goods or currency holdings', () => {
    const start = createInitialState(42);
    const next = reduceGame(start, { type: 'ADVANCE_TICK' });
    expect(next.goodsInventory).toEqual(start.goodsInventory);
    expect(next.currencyPurse).toEqual(start.currencyPurse);
    expect(next.itemMarketPrices.diamond).toBe(28);
    expect(getItemPriceChange(next, 'diamond')).toBe(-6);
  });
});
