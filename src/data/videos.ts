import { BodyZoneId, HazardId } from '../types';

export interface PreventionVideo {
  id: string;
  title: string;
  channel: string;
  duration: string;
  summary: string;
  bodyZones: BodyZoneId[];
  hazards: HazardId[];
}

/**
 * Real, verified physical-therapy and workplace-safety videos from trusted clinicians.
 */
export const PREVENTION_VIDEOS: PreventionVideo[] = [
  {
    id: 'QQMfNNHcf8w',
    title: 'Chin Tucks Sitting for Neck Posture',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '3 min',
    summary: 'Step-by-step seated chin tucks to release C4–C5 neck pull and tech-neck tension.',
    bodyZones: ['neck', 'head_eyes'],
    hazards: ['sitting', 'screen'],
  },
  {
    id: 'kyEF16tBBxo',
    title: 'Herniated Disc Exercises & Stretches',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '7 min',
    summary: 'Gentle McKenzie extension movements to relieve L3–L5 lower back disc pressure.',
    bodyZones: ['spine_back'],
    hazards: ['sitting', 'heavy_lifting', 'vibration'],
  },
  {
    id: 'Q5G916yCyF0',
    title: '5 Best Carpal Tunnel Wrist Stretches',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '6 min',
    summary: 'Flexor, extensor, prayer, and nerve stretches to calm tingling fingers and wrists.',
    bodyZones: ['wrists_hands'],
    hazards: ['repetitive_hands', 'screen'],
  },
  {
    id: 'z-cODUbuROo',
    title: 'Proper Heavy Lifting Technique',
    channel: 'Core Balance Training (DPT)',
    duration: '8 min',
    summary: 'Research-backed hip hinge and core bracing to protect your spine when lifting.',
    bodyZones: ['spine_back', 'legs_knees'],
    hazards: ['heavy_lifting', 'bending_kneeling'],
  },
  {
    id: '-twMbBmHwso',
    title: 'Ankle Pumps for Leg Circulation',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '3 min',
    summary: 'Simple calf-muscle pumping routine to reduce ankle swelling and clot risk.',
    bodyZones: ['legs_knees', 'heart_circulation'],
    hazards: ['standing', 'sitting'],
  },
  {
    id: '6jHsraw2NIk',
    title: 'Shoulder Pain Relief – 5 Min Routine',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '5 min',
    summary: 'Quick real-time shoulder stretches for overhead work and tight rounded postures.',
    bodyZones: ['shoulders', 'neck'],
    hazards: ['overhead_work', 'repetitive_hands'],
  },
  {
    id: '7UzYnSeGlpw',
    title: 'Office Stretches: Neck, Back & Wrists',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '8 min',
    summary: 'Full chair-friendly desk reset routine you can follow directly during breaks.',
    bodyZones: ['spine_back', 'neck', 'wrists_hands'],
    hazards: ['sitting', 'screen'],
  },
  {
    id: '0RmGdDluCp8',
    title: '10 Best Back Pain Relief Stretches',
    channel: 'Ask Doctor Jo (PT, DPT)',
    duration: '10 min',
    summary: 'Pelvic tilts, figure-four, and decompression stretches after long work shifts.',
    bodyZones: ['spine_back', 'legs_knees'],
    hazards: ['standing', 'bending_kneeling', 'heavy_lifting'],
  },
  {
    id: 'CAq9vV7gkrs',
    title: '5 Mobility Stretches at Your Desk',
    channel: 'Professional Physical Therapy',
    duration: '4 min',
    summary: 'Fast workplace mobility sequence for tight hips, stiff upper back, and neck.',
    bodyZones: ['neck', 'spine_back'],
    hazards: ['sitting'],
  },
  {
    id: 'en8qbF8fQgs',
    title: 'Lifting Something Heavy? Watch First',
    channel: 'Tidewater Orthopaedics',
    duration: '4 min',
    summary: 'Spine surgeon demonstrates safe vs. damaging lifting mechanics for workers.',
    bodyZones: ['spine_back'],
    hazards: ['heavy_lifting'],
  },
];

export function getVideosForOccupation(bodyZones: BodyZoneId[], hazards: HazardId[], limit = 4): PreventionVideo[] {
  const zoneSet = new Set(bodyZones);
  const hazardSet = new Set(hazards);

  return [...PREVENTION_VIDEOS]
    .map((v) => {
      const zoneScore = v.bodyZones.filter((z) => zoneSet.has(z)).length * 2;
      const hazardScore = v.hazards.filter((h) => hazardSet.has(h)).length * 3;
      return { v, score: zoneScore + hazardScore };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.v);
}

export function getVideoForZone(zone: BodyZoneId): PreventionVideo | undefined {
  return PREVENTION_VIDEOS.find((v) => v.bodyZones.includes(zone));
}
