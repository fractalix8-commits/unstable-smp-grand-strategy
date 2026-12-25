import { describe, expect, it } from 'vitest';
import { advanceCampaign, campaignFingerprint, createInitialCampaign } from './campaign';

describe('persistent campaign state', () => {
  it('creates both the economic simulation and autonomous world in one save state', () => {
    const campaign = createInitialCampaign(77);
    expect(campaign.game.seed).toBe(77);
    expect(campaign.world.seed).toBe(77);
    expect(Object.keys(campaign.world.characters)).toContain('spoke');
  });

  it('advances game time and autonomous world time together', () => {
    const next = advanceCampaign(createInitialCampaign(77));
    expect(next.game.tick).toBe(1);
    expect(next.world.tick).toBe(1);
  });

  it('produces a stable campaign fingerprint for identical state', () => {
    const campaign = createInitialCampaign(12);
    expect(campaignFingerprint(campaign)).toBe(campaignFingerprint(campaign));
  });
});
