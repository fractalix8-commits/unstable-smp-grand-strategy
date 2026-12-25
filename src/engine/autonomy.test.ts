import { describe, expect, it } from 'vitest';
import { chooseAutonomousAction, runAutonomyTick, type AutonomousActor, type AutonomyContext } from './autonomy';

const ambitiousActor: AutonomousActor = {
  id: 'actor-alpha',
  displayName: 'Actor Alpha',
  factionId: 'faction-a',
  personality: { ambition: 100, caution: 0, sociability: 0, pragmatism: 0, opportunism: 100 },
  goals: ['increase-influence'],
  active: true
};

const context: AutonomyContext = {
  worldStability: 80,
  factionResourcesTP: 1000,
  tradeOpportunity: 0,
  relationships: {},
  possiblePartners: []
};

describe('autonomous actor decision system', () => {
  it('is deterministic for the same actor, world conditions, seed and tick', () => {
    const first = chooseAutonomousAction(ambitiousActor, context, 123, 4);
    const second = chooseAutonomousAction(ambitiousActor, context, 123, 4);
    expect(first).toEqual(second);
  });

  it('keeps inactive characters from taking actions', () => {
    const inactive = { ...ambitiousActor, active: false };
    expect(chooseAutonomousAction(inactive, context, 123, 4).action).toBe('WAIT');
  });

  it('uses stable actor ordering so insertion order does not change the result', () => {
    const actors = [ambitiousActor, { ...ambitiousActor, id: 'actor-beta' }];
    const reversed = [...actors].reverse();
    const contexts = { 'actor-alpha': context, 'actor-beta': context };
    expect(runAutonomyTick(actors, contexts, 7, 9)).toEqual(runAutonomyTick(reversed, contexts, 7, 9));
  });

  it('targets the strongest available diplomatic relationship when it chooses an alliance', () => {
    const sociable = { ...ambitiousActor, personality: { ...ambitiousActor.personality, ambition: 0, sociability: 100, opportunism: 0 } };
    const diplomaticContext = { ...context, relationships: { 'actor-beta': 20, 'actor-gamma': 90 }, possiblePartners: ['actor-beta', 'actor-gamma'] };
    // Search a small deterministic seed range until the weighted choice selects diplomacy.
    const decision = Array.from({ length: 200 }, (_, seed) => chooseAutonomousAction(sociable, diplomaticContext, seed, 1))
      .find(result => result.action === 'SEEK_ALLIANCE');
    expect(decision?.targetId).toBe('actor-gamma');
  });
});
