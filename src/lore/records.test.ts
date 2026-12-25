import { describe, expect, it } from 'vitest';
import { getDisclosedLore, loreRecords } from './records';
import { futureCharacterSeeds, openingCharacterSeeds } from './opening-roster';

describe('source-linked canon registry', () => {
  it('requires every lore record to retain a valid source URL', () => {
    expect(loreRecords.length).toBeGreaterThan(0);
    for (const record of loreRecords) {
      expect(record.sourceUrl).toMatch(/^https:\/\//);
      expect(record.sourceLabel.length).toBeGreaterThan(0);
    }
  });

  it('keeps community reports visibly distinct from official evidence', () => {
    const communityRecords = loreRecords.filter(record => record.evidence === 'COMMUNITY_REPORT');
    expect(communityRecords.length).toBeGreaterThan(0);
    expect(communityRecords.every(record => record.confidence !== 'HIGH')).toBe(true);
  });

  it('requires every character seed to reference an existing canon record', () => {
    const recordIds = new Set(loreRecords.map(record => record.id));
    for (const character of [...openingCharacterSeeds, ...futureCharacterSeeds]) {
      expect(recordIds.has(character.sourceRecordId), character.id).toBe(true);
    }
  });

  it('does not disclose the E011 Ashswag report in an E001 campaign', () => {
    const openingLore = getDisclosedLore(1);
    expect(openingLore.some(record => record.id === 'exploit-arc.e011-ashswag')).toBe(false);
    expect(futureCharacterSeeds.find(character => character.id === 'ashswag')?.disclosedAtEpisode).toBe(11);
  });

  it('does not retain the unsupported private-series claim', () => {
    expect(loreRecords.some(record => record.id === 'universe.private-series')).toBe(false);
  });

  it('discloses the provisional E011 report only from episode 11 onward', () => {
    expect(getDisclosedLore(10).some(record => record.id === 'exploit-arc.e011-ashswag')).toBe(false);
    expect(getDisclosedLore(11).some(record => record.id === 'exploit-arc.e011-ashswag')).toBe(true);
  });
});
