import { describe, expect, it } from 'vitest';
import { createInitialState } from './initialState';
import { reduceGame, stateFingerprint } from './reducer';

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
  });
  it('clamps public trust to valid bounds', () => {
    const start = { ...createInitialState(), publicTrust: 100 };
    expect(reduceGame(start, { type: 'ADJUST_POLICY', policy: 'TRANSPARENCY', delta: 1 }).publicTrust).toBe(100);
  });
});