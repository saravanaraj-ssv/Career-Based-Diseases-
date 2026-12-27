import {
  DiseaseItem,
  GearItem,
  LanguageCode,
  OccupationDossier,
  OccupationEntry,
} from '../types';
import {
  CHECKUP_LIBRARY,
  DISEASE_LIBRARY,
  EXERCISE_LIBRARY,
  GEAR_LIBRARY,
  GEAR_MAP,
  MICRO_HABIT_LIBRARY,
  SECTOR_MAP,
} from './knowledgeBase';

function clampScore(val: number): number {
  return Math.max(12, Math.min(98, Math.round(val)));
}

function resolveGearForDisease(ids?: string[]): GearItem[] {
  if (!ids?.length) return [];
  return ids.map((id) => GEAR_MAP[id]).filter((g): g is GearItem => Boolean(g));
}

export function buildLocalDossier(
  occ: OccupationEntry,
  languageCode: LanguageCode = 'en'
): OccupationDossier {
  const hz = new Set(occ.hazards);
  const bz = new Set(occ.bodyZones);

  const scoredDiseases = DISEASE_LIBRARY.map((d) => {
    let score = 0;
    for (const t of d.triggers) {
      if (hz.has(t)) score += 30;
    }
    for (const z of d.bodyZones) {
      if (bz.has(z)) score += 18;
    }
    if (d.triggers.some((t) => hz.has(t))) {
      score += d.priority * 0.25;
    }
    return { d, score };
  })
    .filter((x) => x.score >= 30)
    .sort((a, b) => b.score - a.score)
    .slice(0, 7);

  const diseases: DiseaseItem[] = scoredDiseases.map(({ d }) => ({
    id: d.id,
    everydayName: d.everydayName,
    medicalName: d.medicalName,
    riskLevel: d.riskLevel,
    bodyZones: d.bodyZones,
    whyItHappens: d.whyItHappens,
    warningSigns: d.warningSigns,
    precautions: d.precautions,
    recommendedGearIds: d.recommendedGearIds,
    recommendedGear: resolveGearForDisease(d.recommendedGearIds),
    whenToSeeDoctor: d.whenToSeeDoctor,
  }));

  if (diseases.length < 4) {
    for (const fallback of DISEASE_LIBRARY) {
      if (!diseases.some((x) => x.id === fallback.id)) {
        diseases.push({
          id: fallback.id,
          everydayName: fallback.everydayName,
          medicalName: fallback.medicalName,
          riskLevel: fallback.riskLevel,
          bodyZones: fallback.bodyZones,
          whyItHappens: fallback.whyItHappens,
          warningSigns: fallback.warningSigns,
          precautions: fallback.precautions,
          recommendedGearIds: fallback.recommendedGearIds,
          recommendedGear: resolveGearForDisease(fallback.recommendedGearIds),
          whenToSeeDoctor: fallback.whenToSeeDoctor,
        });
      }
      if (diseases.length >= 4) break;
    }
  }

  const microHabits = MICRO_HABIT_LIBRARY.filter((m) =>
    m.triggers.some((t) => hz.has(t))
  )
    .slice(0, 6)
    .map(({ triggers: _, ...rest }) => rest);

  const exercises = EXERCISE_LIBRARY.filter((e) =>
    e.triggers.some((t) => hz.has(t))
  )
    .slice(0, 5)
    .map(({ triggers: _, ...rest }) => rest);

  const checkups = CHECKUP_LIBRARY.filter((c) =>
    c.triggers.some((t) => hz.has(t))
  )
    .slice(0, 4)
    .map(({ triggers: _, ...rest }) => rest);

  // Merge gear from both direct disease links and hazard vectors so every recommended product appears in the full shopping checklist
  const diseaseGearIds = new Set(
    diseases.flatMap((d) => d.recommendedGearIds || [])
  );
  const matchedGear = GEAR_LIBRARY.filter(
    (g) => diseaseGearIds.has(g.id) || g.triggers.some((t) => hz.has(t))
  );
  const freeGear = matchedGear.filter((g) => g.tier === 'free').slice(0, 4);
  const lowCostGear = matchedGear.filter((g) => g.tier === 'low_cost').slice(0, 6);
  const proGear = matchedGear.filter((g) => g.tier === 'pro').slice(0, 4);
  const gear = [...freeGear, ...lowCostGear, ...proGear].map(({ triggers: _, ...rest }) => rest);

  const ergonomic = clampScore(
    (hz.has('sitting') ? 28 : 0) +
      (hz.has('standing') ? 24 : 0) +
      (hz.has('heavy_lifting') ? 32 : 0) +
      (hz.has('bending_kneeling') ? 28 : 0) +
      (hz.has('overhead_work') ? 24 : 0) +
      (hz.has('vibration') ? 16 : 0) +
      14
  );

  const respiratory = clampScore(
    (hz.has('dust_fumes') ? 48 : 0) +
      (hz.has('chemicals') ? 36 : 0) +
      (hz.has('biohazard') ? 24 : 0) +
      (hz.has('heat_cold') ? 12 : 0) +
      10
  );

  const repetitive = clampScore(
    (hz.has('repetitive_hands') ? 45 : 0) +
      (hz.has('screen') ? 28 : 0) +
      (hz.has('vibration') ? 24 : 0) +
      (hz.has('voice_strain') ? 28 : 0) +
      (hz.has('overhead_work') ? 18 : 0) +
      12
  );

  const cardiovascular = clampScore(
    (hz.has('shift_work') ? 38 : 0) +
      (hz.has('psychosocial') ? 28 : 0) +
      (hz.has('heat_cold') ? 26 : 0) +
      (hz.has('standing') ? 18 : 0) +
      (hz.has('sitting') ? 16 : 0) +
      (hz.has('noise') ? 14 : 0) +
      10
  );

  const sector = SECTOR_MAP[occ.sectorId];
  const summary = `${occ.roleNote} Mapped from ILO ISCO-08 (${occ.iscoCode}) and NIOSH hazard rules for ${sector.name}, showing every likely disease, daily precaution, and protective product to buy.`;

  return {
    id: occ.id,
    title: occ.title,
    iscoCode: occ.iscoCode,
    sectorId: occ.sectorId,
    riskLevel: occ.riskLevel,
    summary,
    roleNote: occ.roleNote,
    hazards: occ.hazards,
    bodyZones: occ.bodyZones,
    riskScores: {
      ergonomic,
      respiratory,
      repetitive,
      cardiovascular,
    },
    diseases,
    microHabits: microHabits.length ? microHabits : MICRO_HABIT_LIBRARY.slice(0, 3).map(({ triggers: _, ...r }) => r),
    exercises: exercises.length ? exercises : EXERCISE_LIBRARY.slice(0, 3).map(({ triggers: _, ...r }) => r),
    checkups: checkups.length ? checkups : CHECKUP_LIBRARY.slice(0, 3).map(({ triggers: _, ...r }) => r),
    gear: gear.length ? gear : GEAR_LIBRARY.slice(0, 6).map(({ triggers: _, ...r }) => r),
    source: 'local',
    languageCode,
  };
}
