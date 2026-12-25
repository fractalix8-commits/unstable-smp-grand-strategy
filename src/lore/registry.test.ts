import { describe, expect, it } from 'vitest';
import { characterRegistry, factionRegistry, getCharactersAvailableByEpisode, getFactionsAvailableByEpisode } from './registry';

describe('source-labelled canon index', () => {
  it('keeps the community character index at 57 records', () => {
    expect(characterRegistry).toHaveLength(57);
  });

  it('does not disclose later characters before their indexed first appearance', () => {
    expect(getCharactersAvailableByEpisode(10).some(record => record.displayName === 'Ashswag')).toBe(false);
    expect(getCharactersAvailableByEpisode(11).some(record => record.displayName === 'Ashswag')).toBe(true);
  });

  it('does not activate season-spanning factions at the Exploit Arc opening', () => {
    expect(factionRegistry).toHaveLength(18);
    expect(getFactionsAvailableByEpisode(1)).toEqual([]);
    expect(getFactionsAvailableByEpisode(10).some(record => record.displayName === 'The Invisible Mafia')).toBe(false);
    expect(getFactionsAvailableByEpisode(11).some(record => record.displayName === 'The Invisible Mafia')).toBe(true);
  });

  it('keeps unknown first appearances hidden instead of guessing', () => {
    expect(getCharactersAvailableByEpisode(161).some(record => record.firstSeenEpisode === null)).toBe(false);
  });
});
