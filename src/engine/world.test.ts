import { describe, expect, it } from 'vitest';
import { advanceWorldAutonomy, createOpeningWorld, createWorldFaction, respondToDiplomaticProposal, setRelationship } from './world';

describe('alternate-history world state', () => {
  it('starts with provisional real-character references and no invented canon factions', () => {
    const world = createOpeningWorld();
    expect(Object.keys(world.characters)).toEqual(['spoke', 'jamatop', 'wemmbu', 'jumperwho', 'roshambogames']);
    expect(world.factions).toEqual({});
    expect(world.characters.spoke.evidence).toBe('COMMUNITY_REPORT');
    expect(world.characters.spoke.personalityConfidence).toBe('PROVISIONAL_BASELINE');
  });

  it('advances autonomous actors deterministically', () => {
    const world = createOpeningWorld(77);
    expect(advanceWorldAutonomy(world)).toEqual(advanceWorldAutonomy(world));
  });

  it('turns consolidation decisions into a real stability change', () => {
    const start = createOpeningWorld(8);
    const actor = start.characters.spoke;
    const pressured = {
      ...start,
      stability: 5,
      characters: {
        ...start.characters,
        spoke: { ...actor, personality: { ambition: 0, caution: 100, sociability: 0, pragmatism: 0, opportunism: 100 } }
      }
    };
    const next = advanceWorldAutonomy(pressured);
    expect(next.decisions.find(decision => decision.actorId === 'spoke')?.action).toBe('CONSOLIDATE');
    expect(next.characters.spoke.personalStability).toBe(51);
  });

  it('creates diplomatic proposals without forcing acceptance', () => {
    let world = createOpeningWorld(2024);
    world = setRelationship(world, 'spoke', 'jamatop', 80);
    const next = advanceWorldAutonomy(world);
    expect(next.proposals.every(proposal => proposal.status === 'pending')).toBe(true);
    expect(next.tick).toBe(1);
  });

  it('records player acceptance or rejection of pending diplomacy', () => {
    let world = createOpeningWorld(2024);
    const spoke = world.characters.spoke;
    world = {
      ...world,
      characters: {
        ...world.characters,
        spoke: { ...spoke, personality: { ambition: 0, caution: 0, sociability: 100, pragmatism: 0, opportunism: 100 } }
      }
    };
    world = setRelationship(world, 'spoke', 'jamatop', 80);
    const withProposal = advanceWorldAutonomy(world);
    const proposal = withProposal.proposals.find(item => item.fromCharacterId === 'spoke');
    expect(proposal).toBeDefined();
    if (!proposal) throw new Error('Expected deterministic diplomatic proposal');
    const accepted = respondToDiplomaticProposal(withProposal, proposal.id, true);
    expect(accepted.proposals.find(item => item.id === proposal.id)?.status).toBe('accepted');
    expect(accepted.relationships[`${proposal.fromCharacterId}:${proposal.toCharacterId}`]).toBeGreaterThan(withProposal.relationships[`${proposal.fromCharacterId}:${proposal.toCharacterId}`] ?? 0);
  });

  it('creates factions only from characters that exist in the current simulation', () => {
    const world = createOpeningWorld();
    const next = createWorldFaction(world, {
      id: 'player-created-group',
      displayName: 'Player-created group',
      leaderCharacterId: 'spoke',
      objectives: ['cooperate'],
      influence: 1,
      stability: 50
    });
    expect(next.characters.spoke.factionId).toBe('player-created-group');
    expect(() => createWorldFaction(world, {
      id: 'invalid',
      displayName: 'Invalid',
      leaderCharacterId: 'unknown',
      objectives: [],
      influence: 0,
      stability: 50
    })).toThrow('Faction members must exist');
  });
});
