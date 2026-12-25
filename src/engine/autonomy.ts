import { randomFromSeed } from './rng';

export type AutonomousActionType =
  | 'CONSOLIDATE'
  | 'SEEK_ALLIANCE'
  | 'EXPAND_INFLUENCE'
  | 'PROPOSE_TRADE'
  | 'WAIT';

export interface SimulatedPersonality {
  ambition: number;
  caution: number;
  sociability: number;
  pragmatism: number;
  opportunism: number;
}

export interface AutonomousActor {
  id: string;
  displayName: string;
  factionId: string | null;
  personality: SimulatedPersonality;
  goals: string[];
  active: boolean;
}

export interface AutonomyContext {
  worldStability: number;
  factionResourcesTP: number;
  tradeOpportunity: number;
  relationships: Record<string, number>;
  possiblePartners: string[];
}

export interface AutonomousDecision {
  actorId: string;
  action: AutonomousActionType;
  targetId?: string;
  reason: string;
  tick: number;
}

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

function stableIdHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function weightedChoice<T extends string>(
  candidates: Array<{ value: T; weight: number }>,
  roll: number
): T {
  const valid = candidates.map(candidate => ({ ...candidate, weight: Math.max(0, candidate.weight) }));
  const total = valid.reduce((sum, candidate) => sum + candidate.weight, 0);
  if (total <= 0) return valid[valid.length - 1].value;
  let cursor = roll * total;
  for (const candidate of valid) {
    cursor -= candidate.weight;
    if (cursor <= 0) return candidate.value;
  }
  return valid[valid.length - 1].value;
}

/** Chooses a political/economic action from simulated traits and current conditions. */
export function chooseAutonomousAction(
  actor: AutonomousActor,
  context: AutonomyContext,
  seed: number,
  tick: number
): AutonomousDecision {
  if (!actor.active) {
    return { actorId: actor.id, action: 'WAIT', reason: 'The actor is inactive.', tick };
  }

  const traits = actor.personality;
  const relationships = Object.entries(context.relationships)
    .filter(([id]) => context.possiblePartners.includes(id));
  const bestPartner = relationships.sort((a, b) => b[1] - a[1])[0];
  const stabilityPressure = 100 - clamp(context.worldStability);
  const resourceFactor = clamp(context.factionResourcesTP / 100);
  const opportunity = clamp(context.tradeOpportunity);

  const candidates: Array<{ value: AutonomousActionType; weight: number }> = [
    { value: 'CONSOLIDATE', weight: traits.caution * stabilityPressure / 100 + (stabilityPressure > 60 ? 20 : 0) },
    { value: 'SEEK_ALLIANCE', weight: traits.sociability * (bestPartner ? Math.max(0, bestPartner[1] + 100) / 100 : 0) },
    { value: 'EXPAND_INFLUENCE', weight: traits.ambition * resourceFactor },
    { value: 'PROPOSE_TRADE', weight: traits.pragmatism * opportunity / 100 },
    { value: 'WAIT', weight: Math.max(1, 100 - traits.opportunism) / 4 }
  ];

  const roll = randomFromSeed(seed ^ stableIdHash(actor.id), tick);
  const action = weightedChoice(candidates, roll);
  const targetId = action === 'SEEK_ALLIANCE' && bestPartner ? bestPartner[0] : undefined;
  const reasons: Record<AutonomousActionType, string> = {
    CONSOLIDATE: 'The actor prioritises internal stability under current conditions.',
    SEEK_ALLIANCE: targetId ? 'The actor sees diplomatic value in a favourable relationship.' : 'The actor is seeking diplomatic options.',
    EXPAND_INFLUENCE: 'The actor sees an opportunity to increase political influence.',
    PROPOSE_TRADE: 'The actor sees a mutually useful economic opportunity.',
    WAIT: 'The actor chooses to preserve its position and observe events.'
  };

  return { actorId: actor.id, action, ...(targetId ? { targetId } : {}), reason: reasons[action], tick };
}

/** Runs one deterministic autonomy pass in stable actor order. */
export function runAutonomyTick(
  actors: AutonomousActor[],
  contexts: Record<string, AutonomyContext>,
  seed: number,
  tick: number
): AutonomousDecision[] {
  return [...actors]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(actor => chooseAutonomousAction(
      actor,
      contexts[actor.id] ?? {
        worldStability: 50,
        factionResourcesTP: 0,
        tradeOpportunity: 0,
        relationships: {},
        possiblePartners: []
      },
      seed,
      tick
    ));
}
