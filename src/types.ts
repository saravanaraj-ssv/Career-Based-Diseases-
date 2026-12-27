export type LanguageCode =
  | 'en'
  | 'ta'
  | 'te'
  | 'hi'
  | 'es'
  | 'fr'
  | 'ar'
  | 'pt'
  | 'bn'
  | 'mr';

export type SectorId =
  | 'tech'
  | 'healthcare'
  | 'construction'
  | 'transport'
  | 'agriculture'
  | 'manufacturing'
  | 'retail'
  | 'education'
  | 'culinary'
  | 'crafts'
  | 'cleaning'
  | 'emergency';

export type HazardId =
  | 'sitting'
  | 'standing'
  | 'screen'
  | 'dust_fumes'
  | 'chemicals'
  | 'vibration'
  | 'noise'
  | 'heavy_lifting'
  | 'repetitive_hands'
  | 'overhead_work'
  | 'bending_kneeling'
  | 'shift_work'
  | 'heat_cold'
  | 'uv_radiation'
  | 'biohazard'
  | 'voice_strain'
  | 'psychosocial'
  | 'wet_work';

export type BodyZoneId =
  | 'head_eyes'
  | 'ears'
  | 'neck'
  | 'spine_back'
  | 'shoulders'
  | 'wrists_hands'
  | 'lungs'
  | 'heart_circulation'
  | 'legs_knees'
  | 'skin'
  | 'mental_sleep';

export type RiskLevel = 'high' | 'moderate' | 'elevated';
export type DiseaseRiskLevel = 'high' | 'moderate' | 'watch';
export type GearTier = 'free' | 'low_cost' | 'pro';

export interface OccupationEntry {
  id: string;
  title: string;
  aliases: string[];
  sectorId: SectorId;
  iscoCode: string;
  hazards: HazardId[];
  bodyZones: BodyZoneId[];
  riskLevel: RiskLevel;
  roleNote: string;
}

export interface DiseaseItem {
  id: string;
  everydayName: string;
  medicalName: string;
  riskLevel: DiseaseRiskLevel;
  bodyZones: BodyZoneId[];
  whyItHappens: string;
  warningSigns: string[];
  precautions: string[];
  recommendedGearIds?: string[];
  recommendedGear?: GearItem[];
  whenToSeeDoctor: string;
}

export interface MicroHabit {
  id: string;
  title: string;
  cadence: string;
  instruction: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  duration: string;
  targetZone: BodyZoneId;
  steps: string[];
}

export interface CheckupItem {
  id: string;
  name: string;
  frequency: string;
  reason: string;
}

export interface GearItem {
  id: string;
  name: string;
  tier: GearTier;
  approxCost: string;
  whyItHelps: string;
  buyerChecklist: string[];
  targetZone: BodyZoneId;
}

export interface OccupationDossier {
  id: string;
  title: string;
  iscoCode: string;
  sectorId: SectorId;
  riskLevel: RiskLevel;
  summary: string;
  roleNote: string;
  hazards: HazardId[];
  bodyZones: BodyZoneId[];
  riskScores: {
    ergonomic: number;
    respiratory: number;
    repetitive: number;
    cardiovascular: number;
  };
  diseases: DiseaseItem[];
  microHabits: MicroHabit[];
  exercises: ExerciseItem[];
  checkups: CheckupItem[];
  gear: GearItem[];
  source: 'local' | 'ai';
  languageCode: LanguageCode;
  generatedAt?: string;
}

export interface SectorMeta {
  id: SectorId;
  name: string;
  shortName: string;
  description: string;
  accentHex: string;
  bgTint: string;
  iconKey: string;
}

export interface BodyZoneMeta {
  id: BodyZoneId;
  label: string;
  shortLabel: string;
  color: string;
}

export interface HazardMeta {
  id: HazardId;
  label: string;
}

export type AppView = 'explore' | 'dossier' | 'trending' | 'risk_check' | 'symptoms' | 'saved' | 'community';
