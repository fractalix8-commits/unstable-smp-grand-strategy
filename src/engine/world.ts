import type { EvidenceClass } from './types';
import { openingCharacterSeeds } from '../lore/opening-roster';
import { runAutonomyTick, type AutonomousActor, type AutonomousDecision, type SimulatedPersonality } from './autonomy';

export interface WorldCharacter extends AutonomousActor {
  evidence: EvidenceClass;
  sourceRecordId: string;
  sourceNote: string;
  personalityConfidence: 'PROVISIONAL_BASELINE' | 'RESEARCHED';
  influence: number;
  personalStability: number;
  wealthTP: number;
}

export interface WorldFaction {
  id: string;
  displayName: string;
  leaderCharacterId: string;
  memberCharacterIds: string[];
  objectives: string[];
  influence: number;
  stability: number;
  status: 'active' | 'dissolved';
}

export interface DiplomaticProposal {
  id: string;
  kind: 'alliance' | 'trade';
  fromCharacterId: string;
  toCharacterId: string;
  createdTick: number;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
}

export interface WorldState {
  seed: number;
  tick: number;
  stability: number;
  characters: Record<string, WorldCharacter>;
  factions: Record<string, WorldFaction>;
  relationships: Record<string, number>;
  proposals: DiplomaticProposal[];
  decisions: AutonomousDecision[];
  events: Array<{ id: string; tick: number; title: string; description: string }>;
}

const neutralPersonality: SimulatedPersonality = {
  ambition: 50,
  caution: 50,
  sociability: 50,
  pragmatism: 50,
  opportunism: 50
};

export function createOpeningWorld(seed = 20240421): WorldState {
  const characters = Object.fromEntries(openingCharacterSeeds.map(record => [record.id, {
    id: record.id,
    displayName: record.displayName,
    factionId: null,
    personality: { ...neutralPersonality },
    personalityConfidence: 'PROVISIONAL_BASELINE' as const,
    goals: [],
    active: true,
    evidence: record.evidence,
    sourceRecordId: record.sourceRecordId,
    sourceNote: record.sourceNote,
    influence: 0,
    personalStability: 50,
    wealthTP: 0
  }]));
  return {
    seed,
    tick: 0,
    stability: 62,
    characters,
    factions: {},
    relationships: {},
    proposals: [],
    decisions: [],
    events: [{
      id: 'world-start',
      tick: 0,
      title: 'Exploit Arc opening',
      description: 'The campaign begins. Opening character records are provisional community-reported references, not verified canon.'
    }]
  };
}

function relationshipKey(fromId: string, toId: string): string {
  return `${fromId}:${toId}`;
}

export function setRelationship(
  world: WorldState,
  fromId: string,
  toId: string,
  affinity: number
): WorldState {
  if (!world.characters[fromId] || !world.characters[toId] || fromId === toId) {
    throw new Error('Both distinct characters must exist to set a relationship');
  }
  return {
    ...world,
    relationships: {
      ...world.relationships,
      [relationshipKey(fromId, toId)]: Math.max(-100, Math.min(100, Math.round(affinity)))
    }
  };
}

export function createWorldFaction(
  world: WorldState,
  faction: Omit<WorldFaction, 'memberCharacterIds' | 'status'> & { memberCharacterIds?: string[] }
): WorldState {
  if (world.factions[faction.id]) throw new Error('Faction ID already exists');
  const members = [...new Set([faction.leaderCharacterId, ...(faction.memberCharacterIds ?? [])])];
  if (members.some(id => !world.characters[id])) throw new Error('Faction members must exist in the world');
  const created: WorldFaction = { ...faction, memberCharacterIds: members, status: 'active' };
  const characters = { ...world.characters };
  members.forEach(id => { characters[id] = { ...characters[id], factionId: faction.id }; });
  return { ...world, characters, factions: { ...world.factions, [faction.id]: created } };
}

export function advanceWorldAutonomy(world: WorldState): WorldState {
  const actors = Object.values(world.characters);
  const contexts = Object.fromEntries(actors.map(actor => {
    const relationships = Object.fromEntries(actors
      .filter(other => other.id !== actor.id)
      .map(other => [other.id, world.relationships[relationshipKey(actor.id, other.id)] ?? 0]));
    return [actor.id, {
      worldStability: world.stability,
      factionResourcesTP: actor.wealthTP,
      tradeOpportunity: 0,
      relationships,
      possiblePartners: actors.filter(other => other.id !== actor.id && other.active).map(other => other.id)
    }];
  }));
  const tick = world.tick + 1;
  const decisions = runAutonomyTick(actors, contexts, world.seed, tick);
  const proposals = [...world.proposals];
  const events = [...world.events];
  const characters = { ...world.characters };
  const factions = { ...world.factions };

  for (const decision of decisions) {
    if (decision.action === 'CONSOLIDATE') {
      const actor = characters[decision.actorId];
      if (actor.factionId && factions[actor.factionId]) {
        const faction = factions[actor.factionId];
        factions[faction.id] = { ...faction, stability: Math.min(100, faction.stability + 1) };
      } else {
        characters[actor.id] = { ...actor, personalStability: Math.min(100, actor.personalStability + 1) };
      }
    }
    if (decision.action === 'EXPAND_INFLUENCE') {
      const actor = characters[decision.actorId];
      if (actor.factionId && factions[actor.factionId]) {
        const faction = factions[actor.factionId];
        factions[faction.id] = { ...faction, influence: faction.influence + 1 };
      } else {
        characters[actor.id] = { ...actor, influence: actor.influence + 1 };
      }
    }
    if (decision.action === 'SEEK_ALLIANCE' && decision.targetId) {
      const exists = proposals.some(proposal =>
        proposal.kind === 'alliance' &&
        proposal.fromCharacterId === decision.actorId &&
        proposal.toCharacterId === decision.targetId &&
        proposal.status === 'pending'
      );
      if (!exists) proposals.push({
        id: `proposal-${tick}-${decision.actorId}-${decision.targetId}`,
        kind: 'alliance',
        fromCharacterId: decision.actorId,
        toCharacterId: decision.targetId,
        createdTick: tick,
        status: 'pending'
      });
    }
    events.push({
      id: `autonomy-${tick}-${decision.actorId}`,
      tick,
      title: `${characters[decision.actorId].displayName}: ${decision.action.toLowerCase().replaceAll('_', ' ')}`,
      description: decision.reason
    });
  }

  return { ...world, tick, characters, factions, proposals, decisions, events };
}

export function respondToDiplomaticProposal(
  world: WorldState,
  proposalId: string,
  accepted: boolean
): WorldState {
  const proposal = world.proposals.find(item => item.id === proposalId);
  if (!proposal || proposal.status !== 'pending') throw new Error('Pending diplomatic proposal not found');
  const status = accepted ? 'accepted' : 'rejected';
  const relationshipDelta = accepted ? 20 : -12;
  const fromKey = relationshipKey(proposal.fromCharacterId, proposal.toCharacterId);
  const toKey = relationshipKey(proposal.toCharacterId, proposal.fromCharacterId);
  const nextAffinity = (world.relationships[fromKey] ?? 0) + relationshipDelta;
  const reverseAffinity = (world.relationships[toKey] ?? 0) + relationshipDelta;
  return {
    ...world,
    relationships: {
      ...world.relationships,
      [fromKey]: Math.max(-100, Math.min(100, nextAffinity)),
      [toKey]: Math.max(-100, Math.min(100, reverseAffinity))
    },
    proposals: world.proposals.map(item => item.id === proposalId ? { ...item, status } : item),
    events: [...world.events, {
      id: `diplomacy-${proposalId}`,
      tick: world.tick,
      title: accepted ? 'Alliance proposal accepted' : 'Alliance proposal rejected',
      description: accepted
        ? 'The characters agree to a diplomatic relationship. The agreement can still change as the world develops.'
        : 'The proposal is rejected, worsening the relationship between the parties.'
    }]
  };
}
