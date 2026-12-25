import type { EvidenceClass } from '../engine/types';
export interface LoreRecord {
  id: string; claim: string; evidence: EvidenceClass; sourceLabel: string; disclosedAtEpisode: number;
}
export const loreRecords: LoreRecord[] = [
  { id: 'universe.private-series', claim: 'The Unstable Universe is a creator-led series distinct from the public Unstable SMP server.',
    evidence: 'OFFICIAL', sourceLabel: 'Official Unstable SMP FAQ', disclosedAtEpisode: 1 },
  { id: 'exploit-arc.e001', claim: 'Episode 1 is the proposed opening point of the Exploit Arc.',
    evidence: 'COMMUNITY_REPORT', sourceLabel: 'Fan-maintained episode recap/index; primary verification pending', disclosedAtEpisode: 1 },
  { id: 'exploit-arc.ashswag-role', claim: 'Ashswag has a later-revealed faction role.',
    evidence: 'COMMUNITY_REPORT', sourceLabel: 'Fan-maintained episode recap; primary verification pending', disclosedAtEpisode: 11 }
];
export function getDisclosedLore(episode: number) {
  return loreRecords.filter(record => record.disclosedAtEpisode <= episode);
}