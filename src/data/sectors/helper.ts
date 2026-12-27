import { BodyZoneId, HazardId, OccupationEntry, RiskLevel, SectorId } from '../../types';

export type OccupationTuple = readonly [
  id: string,
  title: string,
  aliasesCsv: string,
  iscoCode: string,
  hazards: readonly HazardId[],
  bodyZones: readonly BodyZoneId[],
  riskLevel: RiskLevel,
  roleNote: string,
];

export function defineSector(sectorId: SectorId, rows: readonly OccupationTuple[]): OccupationEntry[] {
  return rows.map(([id, title, aliasesCsv, iscoCode, hazards, bodyZones, riskLevel, roleNote]) => ({
    id,
    title,
    aliases: aliasesCsv ? aliasesCsv.split(',').map((s) => s.trim()).filter(Boolean) : [],
    sectorId,
    iscoCode,
    hazards: [...hazards],
    bodyZones: [...bodyZones],
    riskLevel,
    roleNote,
  }));
}
