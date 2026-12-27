import { ArrowUpDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { BODY_ZONES, BODY_ZONE_MAP, HAZARD_MAP, SECTORS, SECTOR_MAP } from '../data/knowledgeBase';
import { BodyZoneId, HazardId, RiskLevel, SectorId } from '../types';

export type DirectorySort = 'relevance' | 'title_asc' | 'risk_high' | 'risk_low';

interface QuickPreset {
  id: string;
  label: string;
  sector?: SectorId | 'all';
  zone?: BodyZoneId | 'all';
  hazard?: HazardId | 'all';
  risk?: RiskLevel | 'all';
}

const QUICK_PRESETS: QuickPreset[] = [
  { id: 'desk', label: 'Desk & Sitting', hazard: 'sitting', zone: 'all', sector: 'all', risk: 'all' },
  { id: 'standing', label: 'Standing All Day', hazard: 'standing', zone: 'all', sector: 'all', risk: 'all' },
  { id: 'lifting', label: 'Heavy Lifting', hazard: 'heavy_lifting', zone: 'all', sector: 'all', risk: 'all' },
  { id: 'dust', label: 'Dust & Smoke', hazard: 'dust_fumes', zone: 'all', sector: 'all', risk: 'all' },
  { id: 'noise', label: 'Loud Noise', hazard: 'noise', zone: 'all', sector: 'all', risk: 'all' },
  { id: 'back', label: 'Back & Spine', zone: 'spine_back', hazard: 'all', sector: 'all', risk: 'all' },
  { id: 'wrists', label: 'Wrists & Hands', zone: 'wrists_hands', hazard: 'all', sector: 'all', risk: 'all' },
  { id: 'high-risk', label: 'High Risk Only', risk: 'high', hazard: 'all', zone: 'all', sector: 'all' },
];

interface DirectoryFilterBarProps {
  title: string;
  searchQuery: string;
  sectorFilter: SectorId | 'all';
  zoneFilter: BodyZoneId | 'all';
  hazardFilter: HazardId | 'all';
  riskFilter: RiskLevel | 'all';
  sortBy: DirectorySort;
  sectorCounts: Record<string, number>;
  totalMatches: number;
  visibleMatches: number;
  allZonesLabel: string;
  clearLabel: string;
  searchPlaceholder: string;
  onSearchChange: (q: string) => void;
  onSectorChange: (s: SectorId | 'all') => void;
  onZoneChange: (z: BodyZoneId | 'all') => void;
  onHazardChange: (h: HazardId | 'all') => void;
  onRiskChange: (r: RiskLevel | 'all') => void;
  onSortChange: (s: DirectorySort) => void;
  onResetAll: () => void;
}

const RISK_LABELS: Record<RiskLevel, string> = {
  high: 'High Risk',
  moderate: 'Moderate Risk',
  elevated: 'Elevated Risk',
};

export function DirectoryFilterBar({
  title,
  searchQuery,
  sectorFilter,
  zoneFilter,
  hazardFilter,
  riskFilter,
  sortBy,
  sectorCounts,
  totalMatches,
  visibleMatches,
  allZonesLabel,
  clearLabel,
  searchPlaceholder,
  onSearchChange,
  onSectorChange,
  onZoneChange,
  onHazardChange,
  onRiskChange,
  onSortChange,
  onResetAll,
}: DirectoryFilterBarProps) {
  const activeCount =
    (searchQuery.trim() ? 1 : 0) +
    (sectorFilter !== 'all' ? 1 : 0) +
    (zoneFilter !== 'all' ? 1 : 0) +
    (hazardFilter !== 'all' ? 1 : 0) +
    (riskFilter !== 'all' ? 1 : 0);

  const isPresetActive = (p: QuickPreset) =>
    sectorFilter === (p.sector ?? 'all') &&
    zoneFilter === (p.zone ?? 'all') &&
    hazardFilter === (p.hazard ?? 'all') &&
    riskFilter === (p.risk ?? 'all');

  const applyPreset = (p: QuickPreset) => {
    if (isPresetActive(p)) {
      onResetAll();
      return;
    }
    onSectorChange(p.sector ?? 'all');
    onZoneChange(p.zone ?? 'all');
    onHazardChange(p.hazard ?? 'all');
    onRiskChange(p.risk ?? 'all');
  };

  return (
    <div className="crisp-card rounded-2xl p-4 sm:p-6 space-y-4">
      {/* Header row with live count & reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#0F62FE] flex items-center justify-center text-white shrink-0">
            <SlidersHorizontal size={15} />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0B1221] leading-tight">{title}</h2>
            <p className="text-xs font-medium text-[#334155] tabular-nums">
              Showing {visibleMatches.toLocaleString()} of {totalMatches.toLocaleString()} matching jobs
              {activeCount > 0 ? ` · ${activeCount} filter${activeCount > 1 ? 's' : ''} active` : ''}
            </p>
          </div>
        </div>

        {(activeCount > 0 || sortBy !== 'relevance') && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            {clearLabel}
          </button>
        )}
      </div>

      {/* Quick 1-tap lifestyle presets */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <span className="text-[11px] font-bold text-[#334155] whitespace-nowrap shrink-0">Quick:</span>
        {QUICK_PRESETS.map((p) => {
          const active = isPresetActive(p);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#0B1221] text-white border-[#0B1221]'
                  : 'bg-white text-[#1E293B] border-slate-300 hover:border-[#0F62FE] hover:text-[#0F62FE]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* In-directory search + Sort */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-2.5">
        <div className="relative">
          <Search size={15} className="text-[#475569] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Filter occupations by title, code, or hazard"
            className="w-full ps-9 pe-9 py-2.5 text-xs sm:text-sm font-medium text-[#0B1221] placeholder:text-[#475569] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear directory search"
              className="p-1 text-[#475569] hover:text-[#0B1221] absolute end-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="relative flex items-center">
          <ArrowUpDown size={14} className="text-[#475569] absolute start-3 pointer-events-none" />
          <select
            aria-label="Sort occupations"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as DirectorySort)}
            className="w-full ps-8 pe-3 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 cursor-pointer"
          >
            <option value="relevance">Sort: Best Match</option>
            <option value="title_asc">Sort: Name (A–Z)</option>
            <option value="risk_high">Sort: Highest Risk First</option>
            <option value="risk_low">Sort: Lowest Risk First</option>
          </select>
        </div>
      </div>

      {/* 4 Structured Filter Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div>
          <label htmlFor="filter-sector" className="block text-[11px] font-bold text-[#334155] mb-1">
            Industry Sector
          </label>
          <select
            id="filter-sector"
            value={sectorFilter}
            onChange={(e) => onSectorChange(e.target.value as SectorId | 'all')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
          >
            <option value="all">All 12 Sectors</option>
            {SECTORS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortName} ({sectorCounts[s.id] || 0})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-zone" className="block text-[11px] font-bold text-[#334155] mb-1">
            Body Part at Risk
          </label>
          <select
            id="filter-zone"
            value={zoneFilter}
            onChange={(e) => onZoneChange(e.target.value as BodyZoneId | 'all')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
          >
            <option value="all">{allZonesLabel}</option>
            {BODY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-hazard" className="block text-[11px] font-bold text-[#334155] mb-1">
            Daily Work Hazard
          </label>
          <select
            id="filter-hazard"
            value={hazardFilter}
            onChange={(e) => onHazardChange(e.target.value as HazardId | 'all')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
          >
            <option value="all">All Hazards</option>
            {Object.entries(HAZARD_MAP).map(([id, h]) => (
              <option key={id} value={id}>
                {h.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-risk" className="block text-[11px] font-bold text-[#334155] mb-1">
            Risk Level
          </label>
          <select
            id="filter-risk"
            value={riskFilter}
            onChange={(e) => onRiskChange(e.target.value as RiskLevel | 'all')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
          >
            <option value="all">All Risk Levels</option>
            <option value="high">High Risk</option>
            <option value="moderate">Moderate Risk</option>
            <option value="elevated">Elevated Risk</option>
          </select>
        </div>
      </div>

      {/* Removable Active Filter Chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-[#334155]">Active:</span>

          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              “{searchQuery.trim()}”
              <X size={11} />
            </button>
          )}

          {sectorFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onSectorChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              {SECTOR_MAP[sectorFilter]?.shortName}
              <X size={11} />
            </button>
          )}

          {zoneFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onZoneChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white rounded-lg cursor-pointer"
              style={{ backgroundColor: BODY_ZONE_MAP[zoneFilter]?.color || '#6366F1' }}
            >
              {BODY_ZONE_MAP[zoneFilter]?.shortLabel}
              <X size={11} />
            </button>
          )}

          {hazardFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onHazardChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
            >
              {HAZARD_MAP[hazardFilter]?.label}
              <X size={11} />
            </button>
          )}

          {riskFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onRiskChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
            >
              {RISK_LABELS[riskFilter]}
              <X size={11} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
