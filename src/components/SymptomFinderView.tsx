import { useMemo, useState } from 'react';
import { ArrowRight, Check, ExternalLink, PlayCircle, Search, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { BODY_ZONE_MAP, DISEASE_LIBRARY, GEAR_MAP, SECTOR_MAP } from '../data/knowledgeBase';
import { ALL_OCCUPATIONS } from '../data/occupations';
import { getVideoForZone } from '../data/videos';
import { BodyZoneId, DiseaseRiskLevel } from '../types';
import { getGoogleShoppingUrl } from '../utils/shopping';

interface SymptomFinderViewProps {
  onOpenDossier: (occId: string) => void;
}

const SYMPTOM_CHIPS = [
  'Lower back pain L3–L4',
  'Neck stiffness C4–C5',
  'Tingling wrists',
  'Dust cough',
  'Swollen legs',
  'Ringing ears',
  'Dry burning eyes',
  'Cracked hand skin',
  'Hoarse voice',
  'Shoulder pinch',
  'Knee pain',
  'Night-shift fatigue',
];

export function SymptomFinderView({ onOpenDossier }: SymptomFinderViewProps) {
  const [query, setQuery] = useState('');
  const [activeZone, setActiveZone] = useState<BodyZoneId | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<DiseaseRiskLevel | 'all'>('all');
  const [freeOnly, setFreeOnly] = useState(false);

  const matchingDiseases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISEASE_LIBRARY.filter((d) => {
      if (activeZone !== 'all' && !d.bodyZones.includes(activeZone)) return false;
      if (riskFilter !== 'all' && d.riskLevel !== riskFilter) return false;
      if (freeOnly && !d.recommendedGearIds?.some((gid) => GEAR_MAP[gid]?.tier === 'free')) return false;
      if (!q) return true;
      const hay = `${d.everydayName} ${d.medicalName} ${d.whyItHappens} ${d.warningSigns.join(' ')} ${d.precautions.join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((tok) => hay.includes(tok));
    });
  }, [query, activeZone, riskFilter, freeOnly]);

  const hasFilters = Boolean(query.trim()) || activeZone !== 'all' || riskFilter !== 'all' || freeOnly;

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Body-Part &amp; Symptom Reverse Finder
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Start from a pain or warning sign to see which work habits trigger it, immediate fixes, and linked occupations.
        </p>
      </div>

      {/* Search + quick symptom chips */}
      <div className="crisp-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="relative">
          <Search size={18} className="text-[#475569] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe a pain or symptom (e.g., lower back L3-L4, tingling wrists, dust cough)..."
            className="w-full ps-11 pe-10 py-3 text-sm font-medium text-[#0B1221] placeholder:text-[#475569] bg-white border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear symptom search"
              className="p-1 text-[#475569] hover:text-[#0B1221] absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {SYMPTOM_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip.replace('L3–L4', 'L3').replace('C4–C5', 'C4').replace('pain', '').trim())}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          <button
            type="button"
            onClick={() => setActiveZone('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
              activeZone === 'all' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            All Body Areas
          </button>
          {Object.values(BODY_ZONE_MAP).map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZone(activeZone === z.id ? 'all' : z.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeZone === z.id ? 'text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              style={activeZone === z.id ? { backgroundColor: z.color } : undefined}
            >
              {z.shortLabel}
            </button>
          ))}
        </div>

        {/* Risk & Budget filter row + match count */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Risks' },
                { id: 'high', label: 'High Risk' },
                { id: 'moderate', label: 'Moderate' },
                { id: 'watch', label: 'Watch' },
              ] as const
            ).map((rf) => (
              <button
                key={rf.id}
                type="button"
                onClick={() => setRiskFilter(rf.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                  riskFilter === rf.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {rf.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setFreeOnly((f) => !f)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                freeOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Has Free Fix
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
            <span>{matchingDiseases.length} conditions</span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveZone('all');
                  setRiskFilter('all');
                  setFreeOnly(false);
                }}
                className="font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {matchingDiseases.map((d) => {
          const linkedJobs = ALL_OCCUPATIONS.filter((occ) =>
            occ.hazards.some((h) => d.triggers.includes(h))
          ).slice(0, 4);

          return (
            <article key={d.id} className="crisp-card rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{d.everydayName}</h2>
                <p className="text-xs font-medium text-indigo-600 mt-0.5">{d.medicalName}</p>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{d.whyItHappens}</p>

              {d.precautions && d.precautions.length > 0 && (
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/60 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                    <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
                    <span>Top Precautions</span>
                  </div>
                  <ul className="space-y-1 text-xs text-emerald-900/90">
                    {d.precautions.slice(0, 2).map((prec) => (
                      <li key={prec} className="flex items-start gap-1.5">
                        <Check size={12} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{prec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {d.recommendedGearIds && d.recommendedGearIds.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-900">
                    <ShoppingBag size={13} className="text-sky-600 shrink-0" />
                    <span>Helpful Gear / Products to Buy</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {d.recommendedGearIds
                      .map((gid) => GEAR_MAP[gid])
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((g) =>
                        g.tier === 'free' ? (
                          <span
                            key={g.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/70 rounded-lg"
                          >
                            {g.name}
                            <span className="text-emerald-800 font-semibold">(Free)</span>
                          </span>
                        ) : (
                          <a
                            key={g.id}
                            href={getGoogleShoppingUrl(g.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors"
                          >
                            {g.name}
                            <span className="text-sky-800 font-semibold tabular-nums">({g.approxCost})</span>
                            <ExternalLink size={10} />
                          </a>
                        )
                      )}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#334155]">
                <div>
                  <strong className="text-[#0B1221]">Doctor red flag:</strong> {d.whenToSeeDoctor}
                </div>
                {d.bodyZones[0] && getVideoForZone(d.bodyZones[0]) && (
                  <a
                    href={`https://www.youtube.com/watch?v=${getVideoForZone(d.bodyZones[0])!.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#FF0000] bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl whitespace-nowrap shrink-0 transition-colors"
                  >
                    <PlayCircle size={14} />
                    Watch Exercise Video
                    <ExternalLink size={10} />
                  </a>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <div className="text-[11px] font-semibold text-slate-500 mb-2">
                  Commonly linked jobs (click to open guide)
                </div>
                <div className="flex flex-wrap gap-2">
                  {linkedJobs.map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => onOpenDossier(job.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-xl transition-colors cursor-pointer"
                    >
                      {job.title}
                      <span className="text-[#334155]">({SECTOR_MAP[job.sectorId]?.shortName || job.sectorId})</span>
                      <ArrowRight size={12} className="rtl:rotate-180" />
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {matchingDiseases.length === 0 && (
        <div className="crisp-card rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-slate-700">No conditions matched that exact search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveZone('all');
              setRiskFilter('all');
              setFreeOnly(false);
            }}
            className="mt-3 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 rounded-xl cursor-pointer"
          >
            Reset symptom filters
          </button>
        </div>
      )}
    </div>
  );
}
