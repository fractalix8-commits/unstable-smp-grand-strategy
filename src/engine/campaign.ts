import { createInitialState } from './initialState';
import { reduceGame, stateFingerprint } from './reducer';
import { advanceWorldAutonomy, createOpeningWorld, type WorldState } from './world';
import type { GameOrder, GameState } from './types';

export interface CampaignState {
  game: GameState;
  world: WorldState;
}

export function createInitialCampaign(seed = 20240421): CampaignState {
  return {
    game: createInitialState(seed),
    world: createOpeningWorld(seed)
  };
}

export function advanceCampaign(campaign: CampaignState, order: GameOrder = { type: 'ADVANCE_TICK' }): CampaignState {
  if (order.type !== 'ADVANCE_TICK') {
    return { ...campaign, game: reduceGame(campaign.game, order) };
  }
  return {
    game: reduceGame(campaign.game, order),
    world: advanceWorldAutonomy(campaign.world)
  };
}

export function campaignFingerprint(campaign: CampaignState): string {
  const characters = Object.values(campaign.world.characters).sort((a, b) => a.id.localeCompare(b.id))
    .map(actor => [
      actor.id, actor.factionId ?? '', actor.active, actor.influence, actor.personalStability,
      actor.personality.ambition, actor.personality.caution, actor.personality.sociability,
      actor.personality.pragmatism, actor.personality.opportunism, actor.goals.join(','),
      actor.personalStability, actor.wealthTP, actor.evidence, actor.sourceRecordId,
      actor.personalityConfidence
    ].join(':')).join('|');
  const factions = Object.values(campaign.world.factions).sort((a, b) => a.id.localeCompare(b.id))
    .map(faction => [
      faction.id, faction.leaderCharacterId, faction.memberCharacterIds.join(','),
      faction.influence, faction.stability, faction.status, faction.objectives.join(',')
    ].join(':')).join('|');
  const relationships = Object.entries(campaign.world.relationships).sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}:${value}`).join('|');
  const proposals = campaign.world.proposals.map(proposal =>
    [proposal.id, proposal.kind, proposal.fromCharacterId, proposal.toCharacterId, proposal.createdTick, proposal.status].join(':')
  ).join('|');
  const decisions = campaign.world.decisions.map(decision =>
    [decision.actorId, decision.action, decision.targetId ?? '', decision.reason, decision.tick].join(':')
  ).join('|');
  return [
    stateFingerprint(campaign.game),
    campaign.world.seed,
    campaign.world.tick,
    campaign.world.stability,
    characters,
    factions,
    relationships,
    proposals,
    decisions,
    campaign.world.events.map(event => `${event.id}:${event.title}:${event.description}`).join('|')
  ].join('::');
}
