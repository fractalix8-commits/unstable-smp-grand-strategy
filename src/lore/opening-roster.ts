import type { EvidenceClass } from '../engine/types';

export interface CanonCharacterSeed {
  id: string;
  displayName: string;
  evidence: EvidenceClass;
  sourceRecordId: string;
  sourceNote: string;
  disclosedAtEpisode: number;
}

export const openingCharacterSeeds: readonly CanonCharacterSeed[] = [
  {
    id: 'spoke',
    displayName: 'Spoke',
    evidence: 'COMMUNITY_REPORT',
    sourceRecordId: 'exploit-arc.e001-pov',
    sourceNote: 'Listed as the Episode 1 POV in a fan-maintained recap; primary scene verification pending.',
    disclosedAtEpisode: 1
  },
  {
    id: 'jamatop',
    displayName: 'JamatoP',
    evidence: 'COMMUNITY_REPORT',
    sourceRecordId: 'exploit-arc.e001-plot',
    sourceNote: 'Reported as collaborating with Spoke in the opening episode; primary scene verification pending.',
    disclosedAtEpisode: 1
  },
  {
    id: 'wemmbu',
    displayName: 'Wemmbu',
    evidence: 'COMMUNITY_REPORT',
    sourceRecordId: 'exploit-arc.e001-plot',
    sourceNote: 'Reported as an observer suspicious of the opening events; primary scene verification pending.',
    disclosedAtEpisode: 1
  },
  {
    id: 'jumperwho',
    displayName: 'JumperWho',
    evidence: 'COMMUNITY_REPORT',
    sourceRecordId: 'community-character-index',
    sourceNote: 'Listed with an Episode 1 debut in the community character index; primary verification pending.',
    disclosedAtEpisode: 1
  },
  {
    id: 'roshambogames',
    displayName: 'Roshambogames',
    evidence: 'COMMUNITY_REPORT',
    sourceRecordId: 'community-character-index',
    sourceNote: 'Listed with an Episode 1 debut in the community character index; primary verification pending.',
    disclosedAtEpisode: 1
  }
];

export const futureCharacterSeeds: readonly CanonCharacterSeed[] = [
  {
    id: 'ashswag',
    displayName: 'Ashswag',
    evidence: 'COMMUNITY_REPORT',
    sourceRecordId: 'exploit-arc.e011-ashswag',
    sourceNote: 'A later faction role is reported by community recaps; do not reveal it at campaign start.',
    disclosedAtEpisode: 11
  }
];
