import type { EvidenceClass } from '../engine/types';

export interface CharacterIndexRecord {
  id: string;
  displayName: string;
  firstSeenEpisode: number | null;
  evidence: EvidenceClass;
  sourceUrl: string;
}

export interface FactionIndexRecord {
  id: string;
  displayName: string;
  firstSeenEpisode: number;
  evidence: EvidenceClass;
  sourceUrl: string;
}

const characterSource = 'https://that1guy005.github.io/Unstable-Wiki/characters/';
const factionSource = 'https://that1guy005.github.io/Unstable-Wiki/factions/';

/**
 * Community index only. Null first-seen values are deliberately UNKNOWN.
 * Roles, motivations, relationships and status are not inferred from this index.
 */
export const characterRegistry: readonly CharacterIndexRecord[] = [
  ['4CVIT',7],['Antaggg',144],['Arachn1d',116],['Ashswag',11],['Boosfer',10],
  ['ClownPierce',7],['Commander',143],['Deanthebean9',16],['Deputy Ace',92],
  ['Derapchu',null],['Eggchan',null],['Falconu',null],['Fantst',null],['FerreMC',null],
  ['FlameFrags',null],['Fymada',null],['Horace Altman',null],['ItzRealMe',null],
  ['Jaden_MAN',null],['JamatoP',1],['JumperWho',1],['Kenadian',7],['Leow0ok',4],
  ['LettuceK',8],['Lomedy',46],['Loppezz',6],['LuigiToan',5],['ManePear',4],
  ['Mapicc',4],['MinuteTech',19],['MrCube6',31],['NotSkrilley',127],['Nufuli',29],
  ['Pangi',8],['ParrotX2',3],['PlanetLord',4],['PrinceZam',5],['Reddoons',18],
  ['ReinaDrop',125],['Rejoicin',8],['Rekrap2',7],['Roshambogames',1],['Saparata',132],
  ['SargeLAW',114],['Sharpness',49],['ShoeBilly_',122],['SpokeIsHere',1],['Spongs',8],
  ['TheG0dofWar',null],['TheobaldTheBird',null],['TheRealSquiddo',null],['TruOriginal',null],
  ['Wato1876',null],['Wemmbu',1],['Wifies',5],['WyLL',null],['Yungyx',6]
].map(([displayName, firstSeenEpisode]) => ({
  id: String(displayName).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  displayName: String(displayName),
  firstSeenEpisode: firstSeenEpisode === null ? null : Number(firstSeenEpisode),
  evidence: 'COMMUNITY_REPORT' as const,
  sourceUrl: characterSource
}));

export const factionRegistry: readonly FactionIndexRecord[] = [
  ['Bounty Assassin Team',9],['Capitol City Police Force',122],['Cindercrest',129],
  ['District 13',25],["JumperWho's Spies",34],['Kingdom of the Caves',116],
  ['LAW',52],['Nether Kingdom',76],['NULL',119],['Pirates',30],
  ['Soul Keepers',75],['Spoke Galactic Empire',56],['The Avengers',54],
  ['The Invisible Mafia',11],['The Warriors',144],['Treasure Hunters',10],
  ['Vanguard',122],['Wraiths',121]
].map(([displayName, firstSeenEpisode]) => ({
  id: String(displayName).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  displayName: String(displayName),
  firstSeenEpisode: Number(firstSeenEpisode),
  evidence: 'COMMUNITY_REPORT' as const,
  sourceUrl: factionSource
}));

export function getCharactersAvailableByEpisode(episode: number): CharacterIndexRecord[] {
  return characterRegistry.filter(({ firstSeenEpisode }) =>
    firstSeenEpisode !== null && firstSeenEpisode <= episode
  );
}

export function getFactionsAvailableByEpisode(episode: number): FactionIndexRecord[] {
  return factionRegistry.filter(({ firstSeenEpisode }) => firstSeenEpisode <= episode);
}
