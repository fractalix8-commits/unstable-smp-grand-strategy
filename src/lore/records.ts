import type { EvidenceClass } from '../engine/types';

export type LoreConfidence = 'HIGH' | 'MEDIUM' | 'LOW';

export interface LoreRecord {
  id: string;
  claim: string;
  evidence: EvidenceClass;
  confidence: LoreConfidence;
  sourceLabel: string;
  sourceUrl: string;
  disclosedAtEpisode: number;
}

/**
 * This is a deliberately small, source-linked opening dataset.
 * Community recaps remain visibly provisional until reviewed against creator videos.
 */
export const loreRecords: LoreRecord[] = [
  {
    id: 'exploit-arc.e001-metadata',
    claim: "The opening creator video is titled 'How to Destroy the Unstable SMP', is presented by Spoke, and was published on 21 April 2024.",
    evidence: 'OFFICIAL',
    confidence: 'HIGH',
    sourceLabel: 'Spoke — original E001 video and creator description',
    sourceUrl: 'https://www.youtube.com/watch?v=wG9dbWNsems',
    disclosedAtEpisode: 1
  },
  {
    id: 'exploit-arc.e001-pov',
    claim: 'The community episode index identifies Spoke as the point-of-view creator for E001.',
    evidence: 'COMMUNITY_REPORT',
    confidence: 'MEDIUM',
    sourceLabel: 'Unstable Universe Notes — E001 recap (POV index)',
    sourceUrl: 'https://that1guy005.github.io/Unstable-Wiki/episodes/season-1/001-how-to-destroy-the-unstable-smp/',
    disclosedAtEpisode: 1
  },
  {
    id: 'exploit-arc.e001-classification',
    claim: 'The community episode index classifies E001 as the opening episode of the Exploit Arc.',
    evidence: 'COMMUNITY_REPORT',
    confidence: 'MEDIUM',
    sourceLabel: 'Unstable Universe Notes — Exploit Arc index',
    sourceUrl: 'https://that1guy005.github.io/Unstable-Wiki/arcs/exploit-arc/',
    disclosedAtEpisode: 1
  },
  {
    id: 'exploit-arc.e001-plot',
    claim: "The community recap reports an early Spoke and JamatoP collaboration, Wemmbu becoming suspicious, and the destruction of The Wonders. Scene-level primary verification remains pending.",
    evidence: 'COMMUNITY_REPORT',
    confidence: 'LOW',
    sourceLabel: 'Unstable Universe Notes — E001 recap (provisional)',
    sourceUrl: 'https://that1guy005.github.io/Unstable-Wiki/episodes/season-1/001-how-to-destroy-the-unstable-smp/',
    disclosedAtEpisode: 1
  },
  {
    id: 'community-character-index',
    claim: 'The community character index lists JumperWho and Roshambogames with an Episode 1 first appearance; creator-video verification is pending.',
    evidence: 'COMMUNITY_REPORT',
    confidence: 'MEDIUM',
    sourceLabel: 'Unstable Universe Notes — character index',
    sourceUrl: 'https://that1guy005.github.io/Unstable-Wiki/characters/',
    disclosedAtEpisode: 1
  },
  {
    id: 'exploit-arc.e011-ashswag',
    claim: "The E011 community recap reports Ashswag's important role and the first visible emergence of the Invisible Mafia in that episode. Primary review is pending.",
    evidence: 'COMMUNITY_REPORT',
    confidence: 'LOW',
    sourceLabel: 'Unstable Universe Notes — E011 recap (spoiler-gated, provisional)',
    sourceUrl: 'https://that1guy005.github.io/Unstable-Wiki/episodes/season-1/011-i-bankrupted-minecrafts-richest-civilization/',
    disclosedAtEpisode: 11
  }
];

export function getDisclosedLore(episode: number): LoreRecord[] {
  return loreRecords.filter(record => record.disclosedAtEpisode <= episode);
}
