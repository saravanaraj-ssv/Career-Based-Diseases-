import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, Printer, RotateCcw, Share2 } from 'lucide-react';
import { buildLocalDossier } from '../data/dossierEngine';
import { BODY_ZONES, GEAR_LIBRARY, SECTOR_MAP } from '../data/knowledgeBase';
import { ALL_OCCUPATIONS, searchOccupations } from '../data/occupations';
import { BodyZoneId, LanguageCode } from '../types';
import { getAmazonSearchUrl, getGoogleShoppingUrl } from '../utils/shopping';
import { ShareCardPayload, ShareModal } from './ShareModal';

interface RiskCheckViewProps {
  lang: LanguageCode;
  ownedGear: Record<string, boolean>;
  onOpenDossier: (occId: string) => void;
  onToggleGear: (gearId: string) => void;
}

export function RiskCheckView({ lang, ownedGear, onOpenDossier, onToggleGear }: RiskCheckViewProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [jobQuery, setJobQuery] = useState('');
  const [selectedJobId, setSelectedJobId] = useState<string>('software-engineer');
  const [hoursPerDay, setHoursPerDay] = useState(9);
  const [yearsInRole, setYearsInRole] = useState(4);
  const [discomfort, setDiscomfort] = useState<BodyZoneId[]>(['spine_back', 'neck']);
  const [shareOpen, setShareOpen] = useState(false);

  const suggestions = useMemo(() => {
    return searchOccupations(jobQuery, 12);
  }, [jobQuery]);

  const selectedOcc = useMemo(() => {
    return ALL_OCCUPATIONS.find((o) => o.id === selectedJobId) || ALL_OCCUPATIONS[0];
  }, [selectedJobId]);

  const dossier = useMemo(() => buildLocalDossier(selectedOcc, lang), [selectedOcc, lang]);

  const exposureMultiplier = useMemo(() => {
    const hourFactor = hoursPerDay >= 10 ? 'High daily exposure' : hoursPerDay >= 7 ? 'Standard full-time load' : 'Moderate shift duration';
    const yearFactor = yearsInRole >= 5 ? 'Cumulative long-term loading' : yearsInRole >= 2 ? 'Early adaptive strain window' : 'Best window to lock in preventive habits';
    return { hourFactor, yearFactor };
  }, [hoursPerDay, yearsInRole]);

  const priorityGear = useMemo(() => {
    const discomfortSet = new Set(discomfort);
    return dossier.gear
      .filter((g) => !ownedGear[g.id])
      .sort((a, b) => {
        const aHit = discomfortSet.has(a.targetZone) ? 1 : 0;
        const bHit = discomfortSet.has(b.targetZone) ? 1 : 0;
        return bHit - aHit;
      })
      .slice(0, 5);
  }, [dossier.gear, discomfort, ownedGear]);

  const toggleZone = (id: BodyZoneId) => {
    setDiscomfort((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const sharePayload: ShareCardPayload = {
    title: `${selectedOcc.title} — Personal Plan`,
    subtitle: `${hoursPerDay} hrs/day · ${yearsInRole} yrs in role · ${exposureMultiplier.hourFactor}`,
    riskLabel: selectedOcc.riskLevel === 'high' ? 'High Risk' : selectedOcc.riskLevel === 'moderate' ? 'Moderate' : 'Elevated',
    riskHex: selectedOcc.riskLevel === 'high' ? '#BE123C' : selectedOcc.riskLevel === 'moderate' ? '#B45309' : '#4338CA',
    summaryLines: [
      `Focus areas: ${discomfort.map((z) => BODY_ZONES.find((b) => b.id === z)?.shortLabel || z).join(', ') || 'General prevention'}`,
    ],
    risks: dossier.diseases.slice(0, 3).map((d) => `${d.everydayName} (${d.medicalName})`),
    precautions: dossier.microHabits.slice(0, 4).map((m) => `${m.title} (${m.cadence}) — ${m.instruction}`),
    gear: priorityGear.slice(0, 4).map((g) => `${g.name} (${g.approxCost})`),
    fileSlug: `${selectedOcc.id}-plan`,
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Personal Risk Check &amp; Plan
        </h1>
        <p className="text-sm text-slate-600">
          Answer 4 quick steps to build a printable daily schedule and priority gear checklist for your body.
        </p>
      </div>

      {/* Stepper indicator */}
      {step < 5 && (
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex-1 h-2 rounded-full overflow-hidden bg-slate-200/80">
              <div
                className={`h-full transition-all duration-300 ${
                  s <= step ? 'bg-blue-600 w-full' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Step 1: Select Occupation */}
      {step === 1 && (
        <div className="crisp-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-xs font-semibold text-blue-600">Step 1 of 4</span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">Select your main occupation</h2>
          </div>

          <input
            type="text"
            value={jobQuery}
            onChange={(e) => setJobQuery(e.target.value)}
            placeholder="Search 1,500+ occupations (e.g., Driver, Nurse, Tailor, Mason)..."
            className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-blue-50/70 border border-blue-200/70 text-xs">
            <span className="text-blue-700">Selected:</span>
            <span className="font-bold text-blue-900">{selectedOcc.title}</span>
            <span className="text-blue-800 font-semibold ms-auto">{SECTOR_MAP[selectedOcc.sectorId]?.shortName || selectedOcc.sectorId}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pe-1">
            {suggestions.length > 0 ? (
              suggestions.map((occ) => {
                const active = occ.id === selectedJobId;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setSelectedJobId(occ.id)}
                    className={`p-3.5 text-start rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-blue-400 text-blue-900'
                        : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-sm font-semibold">{occ.title}</div>
                    <div className="text-xs font-medium text-[#334155] mt-0.5">{SECTOR_MAP[occ.sectorId]?.shortName || occ.sectorId} · ISCO {occ.iscoCode}</div>
                  </button>
                );
              })
            ) : (
              <div className="sm:col-span-2 p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl">
                No matching occupations found for “{jobQuery}”. Try a broader word like Driver, Nurse, Mason, or Desk.
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Next <ArrowRight size={16} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Hours & Years */}
      {step === 2 && (
        <div className="crisp-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-semibold text-blue-600">Step 2 of 4</span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">Daily hours &amp; time in this role</h2>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm font-medium text-slate-800 mb-2">
                <span>Hours worked per day</span>
                <span className="font-mono font-bold text-blue-600 tabular-nums">{hoursPerDay} hrs</span>
              </div>
              <input
                type="range"
                min={2}
                max={16}
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium text-slate-800 mb-2">
                <span>Years in this type of work</span>
                <span className="font-mono font-bold text-blue-600 tabular-nums">{yearsInRole} yrs</span>
              </div>
              <input
                type="range"
                min={0}
                max={35}
                value={yearsInRole}
                onChange={(e) => setYearsInRole(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" /> Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Next <ArrowRight size={16} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Discomfort Zones */}
      {step === 3 && (
        <div className="crisp-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-semibold text-blue-600">Step 3 of 4</span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">Where do you feel strain or early discomfort?</h2>
            <p className="text-xs text-slate-500 mt-1">Select all zones that feel tight, sore, dry, or tired after work.</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {BODY_ZONES.map((z) => {
              const active = discomfort.includes(z.id);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => toggleZone(z.id)}
                  className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-2xl border transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                  style={active ? { backgroundColor: z.color } : undefined}
                >
                  {active && <Check size={14} />}
                  {z.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" /> Back
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Next <ArrowRight size={16} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Current Gear */}
      {step === 4 && (
        <div className="crisp-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-semibold text-blue-600">Step 4 of 4</span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">Which protective gear do you already use?</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
            {dossier.gear.map((g) => {
              const checked = Boolean(ownedGear[g.id]);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onToggleGear(g.id)}
                  className={`p-3.5 rounded-2xl border text-start transition-all flex items-start justify-between gap-2 cursor-pointer ${
                    checked
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">{g.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{g.approxCost}</div>
                  </div>
                  {checked && <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" /> Back
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer"
            >
              Build My Plan <ArrowRight size={16} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Personalized 1-Page Awareness Card */}
      {step === 5 && (
        <div className="space-y-5">
          <div className="crisp-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200/70 pb-5">
              <div>
                <div className="text-xs font-medium text-emerald-700">
                  Personalized Prevention Card · {exposureMultiplier.hourFactor}
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">{selectedOcc.title}</h2>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  {hoursPerDay} hrs/day · {yearsInRole} yrs experience · {exposureMultiplier.yearFactor}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 hover:border-blue-500 rounded-xl cursor-pointer"
                >
                  <Printer size={14} /> Save PDF / Print
                </button>
                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
                >
                  <Share2 size={14} />
                  Share (WhatsApp, Image, Email)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Daily Prevention Schedule</h3>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li className="pb-2 border-b border-slate-100">
                    <span className="font-semibold text-blue-700">Before shift:</span> Hydrate 300 ml, pack PPE/mask/socks, check seat or station height.
                  </li>
                  {dossier.microHabits.slice(0, 4).map((m) => (
                    <li key={m.id} className="pb-2 border-b border-slate-100 last:border-b-0">
                      <span className="font-semibold text-slate-900">{m.cadence}:</span> {m.title} — <span className="text-slate-600">{m.instruction}</span>
                    </li>
                  ))}
                  <li>
                    <span className="font-semibold text-emerald-700">After shift:</span> 5-minute targeted decompression stretch and warm wash/moisturize.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Priority Gear Upgrades</h3>
                <div className="space-y-2.5">
                  {priorityGear.length > 0 ? (
                    priorityGear.map((g) => (
                      <div key={g.id} className="p-3 rounded-2xl bg-slate-50 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold text-slate-900">{g.name}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">{g.approxCost}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleGear(g.id)}
                            className="text-[11px] font-semibold text-emerald-700 hover:underline shrink-0 cursor-pointer"
                          >
                            Mark owned
                          </button>
                        </div>
                        {g.tier !== 'free' && (
                          <div className="flex items-center gap-2 no-print">
                            <a
                              href={getAmazonSearchUrl(g.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-sky-700 bg-sky-100/80 hover:bg-sky-200/80 rounded-lg transition-colors"
                            >
                              Amazon <ExternalLink size={10} />
                            </a>
                            <a
                              href={getGoogleShoppingUrl(g.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                              Compare <ExternalLink size={10} />
                            </a>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-2xl bg-emerald-50 text-xs text-emerald-800">
                      You already have all recommended protective essentials checked off for this role!
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70 no-print">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw size={14} /> Start Over
              </button>
              <button
                type="button"
                onClick={() => onOpenDossier(selectedOcc.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
              >
                Open Full {selectedOcc.title} Dossier <ArrowRight size={14} className="rtl:rotate-180" />
              </button>
            </div>
          </div>

          <p className="text-xs font-medium text-[#334155] text-center">
            {GEAR_LIBRARY.length} vendor-neutral ergonomic &amp; safety items indexed locally.
          </p>
        </div>
      )}

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        payload={sharePayload}
        onExportPdf={() => window.print()}
      />
    </div>
  );
}
