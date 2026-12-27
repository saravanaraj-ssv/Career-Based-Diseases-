import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  ExternalLink,
  Languages,
  Loader2,
  PlayCircle,
  Printer,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Wrench,
  X,
} from 'lucide-react';
import { BODY_ZONE_MAP, HAZARD_MAP, SECTOR_MAP } from '../data/knowledgeBase';
import { SECTOR_PHOTO_MAP } from '../data/mediaAssets';
import { getVideosForOccupation } from '../data/videos';
import { LANGUAGE_MAP, UIStrings } from '../i18n/translations';
import { BodyZoneId, DiseaseRiskLevel, GearTier, LanguageCode, OccupationDossier } from '../types';
import { getAmazonSearchUrl, getGoogleShoppingUrl } from '../utils/shopping';
import { downloadJsonFile } from '../utils/storage';
import { BodyRiskMap } from './BodyRiskMap';
import { BreakTimer } from './BreakTimer';
import { NaturalVoiceBar, NaturalVoiceButton, useNaturalVoice } from './NaturalVoicePlayer';
import { SectorIcon } from './SectorIcon';
import { ShareCardPayload, ShareModal } from './ShareModal';
import { YouTubeVideoCard } from './YouTubeVideoCard';

interface DossierViewProps {
  dossier: OccupationDossier;
  lang: LanguageCode;
  t: UIStrings;
  isSaved: boolean;
  isTranslating: boolean;
  translateError: string | null;
  ownedGear: Record<string, boolean>;
  onBack: () => void;
  onToggleSave: () => void;
  onToggleGear: (gearId: string) => void;
  onTranslateWithAI: () => void;
}

export function DossierView({
  dossier,
  lang,
  t,
  isSaved,
  isTranslating,
  translateError,
  ownedGear,
  onBack,
  onToggleSave,
  onToggleGear,
  onTranslateWithAI,
}: DossierViewProps) {
  const [activeTab, setActiveTab] = useState<'diseases' | 'prevention' | 'gear'>('diseases');
  const [selectedZone, setSelectedZone] = useState<BodyZoneId | 'all'>('all');
  const [diseaseRiskFilter, setDiseaseRiskFilter] = useState<DiseaseRiskLevel | 'all'>('all');
  const [diseaseSearch, setDiseaseSearch] = useState('');
  const [gearTierFilter, setGearTierFilter] = useState<GearTier | 'all'>('all');
  const [shareOpen, setShareOpen] = useState(false);
  const voiceState = useNaturalVoice(dossier);

  const sector = SECTOR_MAP[dossier.sectorId] || SECTOR_MAP.tech;
  const langMeta = LANGUAGE_MAP[lang] || LANGUAGE_MAP.en;
  const sectorPhoto = SECTOR_PHOTO_MAP[dossier.sectorId];
  const relatedVideos = useMemo(
    () => getVideosForOccupation(dossier.bodyZones, dossier.hazards, 4),
    [dossier.bodyZones, dossier.hazards]
  );

  useEffect(() => {
    setSelectedZone('all');
    setDiseaseRiskFilter('all');
    setDiseaseSearch('');
    setGearTierFilter('all');
    setActiveTab('diseases');
  }, [dossier.id, dossier.languageCode]);

  const filteredDiseases = useMemo(() => {
    const q = diseaseSearch.trim().toLowerCase();
    return dossier.diseases.filter((d) => {
      if (selectedZone !== 'all' && !d.bodyZones.includes(selectedZone)) return false;
      if (diseaseRiskFilter !== 'all' && d.riskLevel !== diseaseRiskFilter) return false;
      if (!q) return true;
      const hay = `${d.everydayName} ${d.medicalName} ${d.whyItHappens} ${d.precautions.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [dossier.diseases, selectedZone, diseaseRiskFilter, diseaseSearch]);

  const readinessPercent = useMemo(() => {
    if (!dossier.gear.length) return 0;
    const owned = dossier.gear.filter((g) => ownedGear[g.id]).length;
    return Math.round((owned / dossier.gear.length) * 100);
  }, [dossier.gear, ownedGear]);

  const sharePayload: ShareCardPayload = {
    title: dossier.title,
    subtitle: `${sector.name} · ISCO-08 ${dossier.iscoCode}`,
    riskLabel: dossier.riskLevel === 'high' ? t.riskHigh : dossier.riskLevel === 'moderate' ? t.riskModerate : t.riskElevated,
    riskHex: dossier.riskLevel === 'high' ? '#BE123C' : dossier.riskLevel === 'moderate' ? '#B45309' : '#4338CA',
    summaryLines: dossier.summary ? [dossier.summary] : [],
    risks: dossier.diseases.slice(0, 4).map((d) => `${d.everydayName} (${d.medicalName})`),
    precautions: dossier.microHabits.slice(0, 4).map((m) => `${m.title} (${m.cadence})`),
    gear: dossier.gear.slice(0, 4).map((g) => `${g.name} — ${g.approxCost}`),
    fileSlug: dossier.id,
  };

  const riskBadgeText = (level: string) => {
    if (level === 'high') return t.riskHigh;
    if (level === 'moderate') return t.riskModerate;
    if (level === 'watch') return t.riskWatch;
    return t.riskElevated;
  };

  const riskColorClasses = (level: string) => {
    if (level === 'high') return 'text-rose-700 bg-rose-50 border-rose-200/80';
    if (level === 'moderate') return 'text-amber-700 bg-amber-50 border-amber-200/80';
    return 'text-indigo-700 bg-indigo-50 border-indigo-200/80';
  };

  const gearByTier: { tier: GearTier; label: string; badgeClass: string }[] = [
    { tier: 'free', label: t.freeTweaks, badgeClass: 'text-emerald-700 bg-emerald-50' },
    { tier: 'low_cost', label: t.lowCostEssentials, badgeClass: 'text-sky-700 bg-sky-50' },
    { tier: 'pro', label: t.proUpgrades, badgeClass: 'text-indigo-700 bg-indigo-50' },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Top Return Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft size={16} className={langMeta.dir === 'rtl' ? 'rotate-180' : ''} />
          {t.backToExplore}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadJsonFile(`career-based-diseases-${dossier.id}-${dossier.languageCode}.json`, dossier)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200/80 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download size={14} />
            JSON
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isSaved
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            {isSaved ? t.saved : t.saveOffline}
          </button>
        </div>
      </div>

      {/* Header Banner with Real Sector Photo */}
      <section className="crisp-card rounded-2xl overflow-hidden">
        {sectorPhoto && (
          <div className="relative h-36 sm:h-48 w-full overflow-hidden bg-slate-100">
            <img
              src={sectorPhoto.src}
              alt={sectorPhoto.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-3 start-6 end-6 flex items-end justify-between gap-3">
              <div className="flex items-center gap-2 text-white text-xs font-semibold">
                <span>{sector.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">ISCO-08 {dossier.iscoCode}</span>
              </div>
              <span className="hidden sm:inline-block text-xs text-white/95 font-medium">
                {sectorPhoto.label}
              </span>
            </div>
          </div>
        )}
        <div className="p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4 max-w-3xl">
            <SectorIcon sectorId={dossier.sectorId} size="lg" />
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span className="font-medium text-slate-700">{sector.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">ISCO-08 {dossier.iscoCode}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold ${
                    dossier.riskLevel === 'high'
                      ? 'text-rose-600'
                      : dossier.riskLevel === 'moderate'
                        ? 'text-amber-600'
                        : 'text-indigo-600'
                  }`}
                >
                  {riskBadgeText(dossier.riskLevel)}
                </span>
                {dossier.source === 'ai' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-600 font-medium">AI Generated ({dossier.languageCode.toUpperCase()})</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {dossier.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                {dossier.summary}
              </p>

              {/* Unboxed hazard tags with clean separators */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 text-xs text-slate-500">
                {dossier.hazards.map((h, i) => (
                  <span key={h} className="inline-flex items-center gap-2.5">
                    {i > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
                    <span>{HAZARD_MAP[h]?.label || h}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
            <NaturalVoiceButton
              voiceState={voiceState}
              listenLabel={t.listenAloud}
              stopLabel={t.stopAudio}
            />

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 hover:border-blue-500 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer size={14} />
              {t.printPoster} / PDF
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Share2 size={14} />
              {t.shareCard}
            </button>

            {lang !== 'en' && dossier.languageCode !== lang && (
              <button
                type="button"
                disabled={isTranslating}
                onClick={onTranslateWithAI}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Languages size={14} />
                {isTranslating ? t.generating : `${t.translateDossier} → ${langMeta.nativeName}`}
              </button>
            )}
          </div>
        </div>

        <NaturalVoiceBar voiceState={voiceState} />

        {isTranslating && (
          <div className="mt-4 p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-900 flex items-center gap-2">
            <Loader2 size={14} className="animate-spin shrink-0 text-[#0F62FE]" />
            <span>{t.translatingDossier}</span>
          </div>
        )}

        {translateError && (
          <div className="mt-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            {translateError}
          </div>
        )}

        {/* Exposure Vector Breakdown Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200/70">
          {[
            { label: 'Ergonomic Load', val: dossier.riskScores.ergonomic, color: '#6366F1' },
            { label: 'Respiratory / Air', val: dossier.riskScores.respiratory, color: '#FF4D4F' },
            { label: 'Repetitive Strain', val: dossier.riskScores.repetitive, color: '#F59E0B' },
            { label: 'Vascular & Sleep', val: dossier.riskScores.cardiovascular, color: '#0EA5E9' },
          ].map((m) => (
            <div key={m.label}>
              <div className="flex items-baseline justify-between gap-2 text-xs text-slate-600 mb-1.5">
                <span>{m.label}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{m.val}/100</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${m.val}%`, backgroundColor: m.color }}
                />
              </div>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* Interactive Body Map + Gear Readiness Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BodyRiskMap
            activeZones={dossier.bodyZones}
            selectedZone={selectedZone}
            onSelectZone={(z) => {
              setSelectedZone(z);
              setActiveTab('diseases');
            }}
            title={t.bodyRiskMap}
            hint={t.clickZoneFilter}
            allLabel={t.allZones}
          />
        </div>

        <div className="crisp-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 mb-2">
              <ShieldCheck size={16} />
              <span>{t.readinessScore}</span>
            </div>
            <div className="font-mono text-4xl font-bold text-slate-900 tabular-nums">
              {readinessPercent}%
            </div>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Check off free tweaks and protective gear you already use for this job to measure your readiness.
            </p>
            <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('gear')}
            className="mt-5 w-full py-2.5 px-4 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Wrench size={14} />
            {t.tabGear} ({dossier.gear.length})
          </button>
        </div>
      </div>

      {/* Main Bright Crisp Underline Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto no-scrollbar no-print">
        {(
          [
            { id: 'diseases', label: `${t.tabDiseases} (${filteredDiseases.length})` },
            { id: 'prevention', label: t.tabPrevention },
            { id: 'gear', label: `${t.tabGear} (${readinessPercent}%)` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#0F62FE] text-[#0F62FE]'
                : 'border-transparent text-[#334155] hover:text-[#0B1221]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OCCUPATIONAL DISEASES & SILENT RISKS */}
      {activeTab === 'diseases' && (
        <div className="space-y-4">
          {/* Compact Disease Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 no-print">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${dossier.diseases.length})` },
                  { id: 'high', label: t.riskHigh },
                  { id: 'moderate', label: t.riskModerate },
                  { id: 'watch', label: t.riskWatch },
                ] as const
              ).map((rf) => (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setDiseaseRiskFilter(rf.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    diseaseRiskFilter === rf.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {rf.label}
                </button>
              ))}
              {selectedZone !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedZone('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white rounded-xl cursor-pointer"
                  style={{ backgroundColor: BODY_ZONE_MAP[selectedZone]?.color || '#6366F1' }}
                >
                  {BODY_ZONE_MAP[selectedZone]?.shortLabel}
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="relative w-full sm:w-56">
              <Search size={14} className="text-[#475569] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={diseaseSearch}
                onChange={(e) => setDiseaseSearch(e.target.value)}
                placeholder="Filter conditions..."
                aria-label="Filter diseases in this guide"
                className="w-full ps-8 pe-8 py-1.5 text-xs font-medium text-[#0B1221] placeholder:text-[#475569] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
              {diseaseSearch && (
                <button
                  type="button"
                  onClick={() => setDiseaseSearch('')}
                  aria-label="Clear disease filter"
                  className="p-0.5 text-[#475569] hover:text-[#0B1221] absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {filteredDiseases.length === 0 ? (
            <div className="crisp-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">
                No conditions match the selected filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedZone('all');
                  setDiseaseRiskFilter('all');
                  setDiseaseSearch('');
                }}
                className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer"
              >
                {t.clearFilter}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDiseases.map((disease) => (
            <article key={disease.id} className="crisp-card rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {disease.everydayName}
                    </h3>
                    <p className="text-xs font-medium text-indigo-600 mt-0.5">
                      {disease.medicalName}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border whitespace-nowrap shrink-0 ${riskColorClasses(disease.riskLevel)}`}
                  >
                    {riskBadgeText(disease.riskLevel)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  {disease.bodyZones.map((bz, idx) => (
                    <span key={bz} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{BODY_ZONE_MAP[bz]?.label || bz}</span>
                    </span>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-900 mb-1">{t.whyCauses}</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{disease.whyItHappens}</p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-900 mb-1.5">{t.earlySigns}</h4>
                  <ul className="space-y-1.5 text-sm text-slate-600">
                    {disease.warningSigns.map((sign) => (
                      <li key={sign} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {disease.precautions && disease.precautions.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                      <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                      <span>Daily Precautions (How to Avoid It)</span>
                    </div>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-emerald-900/90">
                      {disease.precautions.map((prec) => (
                        <li key={prec} className="flex items-start gap-2">
                          <Check size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-snug">{prec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {disease.recommendedGear && disease.recommendedGear.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200/70 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-900">
                      <ShoppingBag size={14} className="text-sky-600 shrink-0" />
                      <span>Products to Buy to Prevent It</span>
                    </div>
                    <div className="space-y-2">
                      {disease.recommendedGear.map((g, idx) => {
                        const gearKey = g.id || `${disease.id}-gear-${idx}`;
                        const owned = Boolean(ownedGear[gearKey]);
                        return (
                          <div
                            key={gearKey}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white/90 border border-sky-100"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-slate-900 break-words leading-snug">{g.name}</div>
                              <div className="text-[11px] text-slate-500 tabular-nums">
                                {g.approxCost}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 no-print">
                              <button
                                type="button"
                                onClick={() => onToggleGear(gearKey)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                                  owned
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                <Check size={11} />
                                {owned ? 'Owned' : t.iHaveThis}
                              </button>
                              {g.tier !== 'free' && (
                                <>
                                  <a
                                    href={getAmazonSearchUrl(g.name)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-sky-700 bg-sky-100/80 hover:bg-sky-200/80 rounded-lg transition-colors whitespace-nowrap"
                                  >
                                    Amazon <ExternalLink size={10} />
                                  </a>
                                  <a
                                    href={getGoogleShoppingUrl(g.name)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                                  >
                                    Compare <ExternalLink size={10} />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200/70 flex items-start gap-2.5">
                <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-semibold text-rose-800">{t.whenDoctor}</div>
                  <p className="text-xs text-rose-700 leading-relaxed mt-0.5">
                    {disease.whenToSeeDoctor}
                  </p>
                </div>
              </div>
            </article>
          ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DAILY PREVENTIVE CARE & EXERCISES */}
      {activeTab === 'prevention' && (
        <div className="space-y-6">
          <BreakTimer t={t} />

          {/* Guided YouTube Physical Therapy Videos matched to this occupation */}
          {relatedVideos.length > 0 && (
            <div className="crisp-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FF0000] flex items-center justify-center text-white shrink-0">
                  <PlayCircle size={18} />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B1221]">
                    Guided Video Demonstrations for {dossier.title}
                  </h3>
                  <p className="text-xs text-[#334155]">
                    Follow licensed physical therapists for stretches and posture resets targeting this job’s risks.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relatedVideos.map((v) => (
                  <YouTubeVideoCard key={v.id} video={v} compact />
                ))}
              </div>
            </div>
          )}

          <div className="crisp-card rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4">{t.microHabits}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dossier.microHabits.map((habit) => (
                <div key={habit.id} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">{habit.title}</h4>
                    <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                      {habit.cadence}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{habit.instruction}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="crisp-card rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4">{t.exercises}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {dossier.exercises.map((ex) => (
                <div key={ex.id} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{ex.name}</h4>
                      <span className="text-xs text-indigo-600">
                        {BODY_ZONE_MAP[ex.targetZone]?.shortLabel || ex.targetZone}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 tabular-nums">
                      {ex.duration}
                    </span>
                  </div>
                  <ol className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-decimal list-inside">
                    {ex.steps.map((step) => (
                      <li key={step} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>

          <div className="crisp-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Stethoscope size={18} className="text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">{t.medicalCheckups}</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {dossier.checkups.map((ck) => (
                <div key={ck.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{ck.name}</div>
                    <p className="text-xs text-slate-600 mt-0.5">{ck.reason}</p>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0">
                    {ck.frequency}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HEALTHY GEAR & SUPPORTS */}
      {activeTab === 'gear' && (
        <div className="space-y-6">
          {/* Budget tier filter pills — only show tiers that have items */}
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setGearTierFilter('all')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  gearTierFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                All ({dossier.gear.length})
              </button>
              {gearByTier
                .filter(({ tier }) => dossier.gear.some((g) => g.tier === tier))
                .map(({ tier, label }) => {
                  const count = dossier.gear.filter((g) => g.tier === tier).length;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setGearTierFilter(tier)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        gearTierFilter === tier
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label.split(' (')[0]} ({count})
                    </button>
                  );
                })}
            </div>
            <span className="text-[11px] text-slate-500">
              Vendor-neutral links open generic product searches to compare prices locally.
            </span>
          </div>

          {gearByTier
            .filter(({ tier }) => gearTierFilter === 'all' || gearTierFilter === tier)
            .map(({ tier, label, badgeClass }) => {
              const items = dossier.gear.filter((g) => g.tier === tier);
              if (!items.length) return null;

              return (
                <section key={tier} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className={`inline-block px-3 py-1 rounded-xl text-xs font-semibold ${badgeClass}`}>
                      {label}
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">{items.length} items</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map((item) => {
                      const checked = Boolean(ownedGear[item.id]);
                      return (
                        <div
                          key={item.id}
                          className={`crisp-card rounded-2xl p-5 transition-all flex flex-col justify-between gap-3 ${
                            checked ? 'ring-2 ring-emerald-400/70' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <div>
                                <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                  {item.approxCost} · {BODY_ZONE_MAP[item.targetZone]?.shortLabel || item.targetZone}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onToggleGear(item.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                  checked
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                <Check size={13} />
                                {t.iHaveThis}
                              </button>
                            </div>

                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                              <strong className="text-slate-800">{t.whyItHelps}:</strong> {item.whyItHelps}
                            </p>

                            <div className="pt-2.5 border-t border-slate-100">
                              <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                                {t.buyerChecklist}
                              </div>
                              <ul className="space-y-1 text-xs text-slate-600">
                                {item.buyerChecklist.map((c) => (
                                  <li key={c} className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" aria-hidden="true" />
                                    {c}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {item.tier !== 'free' && (
                            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 no-print">
                              <a
                                href={getAmazonSearchUrl(item.name)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors"
                              >
                                <ShoppingBag size={13} />
                                Find on Amazon
                                <ExternalLink size={11} />
                              </a>
                              <a
                                href={getGoogleShoppingUrl(item.name)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                              >
                                Compare Prices
                                <ExternalLink size={11} />
                              </a>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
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
