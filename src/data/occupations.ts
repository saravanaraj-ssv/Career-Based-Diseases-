import { OccupationEntry } from '../types';
import { techAndDeskOccupations } from './sectors/techAndDesk';
import { healthcareOccupations } from './sectors/healthcare';
import { constructionAndTradesOccupations } from './sectors/constructionAndTrades';
import { transportAndDeliveryOccupations } from './sectors/transportAndDelivery';
import { agricultureAndFishingOccupations } from './sectors/agricultureAndFishing';
import { manufacturingAndMiningOccupations } from './sectors/manufacturingAndMining';
import { retailAndServiceOccupations } from './sectors/retailAndService';
import { educationAndMediaOccupations } from './sectors/educationAndMedia';
import { culinaryAndHospitalityOccupations } from './sectors/culinaryAndHospitality';
import { craftsTailoringAndBeautyOccupations } from './sectors/craftsTailoringAndBeauty';
import { cleaningAndSanitationOccupations } from './sectors/cleaningAndSanitation';
import { emergencyAndFieldOccupations } from './sectors/emergencyAndField';

export const ALL_OCCUPATIONS: OccupationEntry[] = [
  ...techAndDeskOccupations,
  ...healthcareOccupations,
  ...constructionAndTradesOccupations,
  ...transportAndDeliveryOccupations,
  ...agricultureAndFishingOccupations,
  ...manufacturingAndMiningOccupations,
  ...retailAndServiceOccupations,
  ...educationAndMediaOccupations,
  ...culinaryAndHospitalityOccupations,
  ...craftsTailoringAndBeautyOccupations,
  ...cleaningAndSanitationOccupations,
  ...emergencyAndFieldOccupations,
];

export const OCCUPATION_MAP: Record<string, OccupationEntry> = Object.fromEntries(
  ALL_OCCUPATIONS.map((o) => [o.id, o])
);

export const FEATURED_QUICK_PICKS = [
  'software-engineer',
  'auto-rickshaw-driver',
  'registered-nurse',
  'paddy-rice-farmer',
  'master-tailor',
  'tandoor-line-chef',
  'primary-school-teacher',
  'arc-welder',
  'brick-mason',
  'dentist',
];

export const POPULAR_GUIDES: { id: string; highlight: string }[] = [
  { id: 'software-engineer', highlight: 'L3–L4 / C4–C5 Spine & Wrist Care' },
  { id: 'brick-mason', highlight: 'Silica Lung & Knee Protection' },
  { id: 'primary-school-teacher', highlight: 'Vocal Nodules & Varicose Veins' },
  { id: 'long-haul-truck-driver', highlight: 'Vibration Discs & DVT Prevention' },
  { id: 'master-tailor', highlight: 'Neck Posture & Cloth Lint Shield' },
  { id: 'registered-nurse', highlight: 'Lift Safety & Shift-Work Sleep' },
];

export function searchOccupations(query: string, limit = 16): OccupationEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_OCCUPATIONS.slice(0, limit);

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: { occ: OccupationEntry; score: number }[] = [];

  for (const occ of ALL_OCCUPATIONS) {
    const titleLower = occ.title.toLowerCase();
    const aliasText = occ.aliases.join(' ').toLowerCase();
    const noteLower = occ.roleNote.toLowerCase();
    const haystack = `${titleLower} ${aliasText} ${occ.sectorId} ${occ.iscoCode} ${noteLower}`;

    let score = 0;
    if (titleLower === q) score += 200;
    else if (titleLower.startsWith(q)) score += 120;
    else if (titleLower.includes(q)) score += 80;
    else if (aliasText.includes(q)) score += 70;
    else if (tokens.every((t) => haystack.includes(t))) score += 45;
    else if (tokens.some((t) => titleLower.includes(t) || aliasText.includes(t))) score += 18;

    if (score > 0) scored.push({ occ, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.occ.title.localeCompare(b.occ.title))
    .slice(0, limit)
    .map((s) => s.occ);
}
