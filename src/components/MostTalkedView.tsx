import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Filter,
  Flame,
  Info,
  MessageSquare,
  Newspaper,
  RotateCcw,
  Search,
  ShieldCheck,
  Table2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COMMUNITY_PROOF_ITEMS, ProofCategory } from '../data/communityProof';
import { BODY_ZONES, HAZARDS, SECTORS } from '../data/knowledgeBase';
import { OCCUPATION_MAP } from '../data/occupations';
import {
  computeBodyZoneBreakdown,
  computeHazardBreakdown,
  computePredictionSummary,
  computeRiskTierSplit,
  computeSectorBreakdown,
  computeTrendProjection,
  EvidenceTier,
  TALKED_DATASET,
  TalkedTopicRecord,
} from '../data/talkedDataset';
import { BodyZoneId, HazardId, RiskLevel, SectorId } from '../types';
import { downloadCsvFile } from '../utils/storage';

interface MostTalkedViewProps {
  onOpenDossier: (occId: string) => void;
  onFilterHazard: (hazard: HazardId) => void;
}

type ViewTab = 'dashboard' | 'table' | 'proof';
type SortKey =
  | 'title'
  | 'sectorName'
  | 'diseaseEveryday'
  | 'riskScore'
  | 'discussionIndex'
  | 'growthPct';

const PAGE_SIZE = 25;

const PROOF_CATEGORY_META: Record<
  ProofCategory,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  reddit: {
    label: 'Reddit & Forums',
    badgeClass: 'text-orange-800 bg-orange-50 border-orange-200',
    icon: <MessageSquare size={13} />,
  },
  media: {
    label: 'News & Media',
    badgeClass: 'text-purple-800 bg-purple-50 border-purple-200',
    icon: <Newspaper size={13} />,
  },
  official: {
    label: 'WHO / CDC / NIOSH',
    badgeClass: 'text-blue-800 bg-blue-50 border-blue-200',
    icon: <BookOpen size={13} />,
  },
};

function evidenceLabel(type: EvidenceTier): { text: string; className: string } {
  if (type === 'verified_official') {
    return { text: 'WHO/NIOSH Proof', className: 'text-blue-800 bg-blue-50 border-blue-200' };
  }
  if (type === 'verified_reddit') {
    return { text: 'Reddit Verified', className: 'text-orange-800 bg-orange-50 border-orange-200' };
  }
  if (type === 'verified_media') {
    return { text: 'Media Verified', className: 'text-purple-800 bg-purple-50 border-purple-200' };
  }
  return { text: 'ILO/NIOSH Map', className: 'text-slate-700 bg-slate-50 border-slate-200' };
}

function riskPill(level: RiskLevel): { text: string; className: string } {
  if (level === 'high') {
    return { text: 'High', className: 'text-rose-800 bg-rose-50 border-rose-200' };
  }
  if (level === 'moderate') {
    return { text: 'Moderate', className: 'text-amber-800 bg-amber-50 border-amber-200' };
  }
  return { text: 'Elevated', className: 'text-indigo-800 bg-indigo-50 border-indigo-200' };
}

export function MostTalkedView({ onOpenDossier, onFilterHazard }: MostTalkedViewProps) {
  const [activeTab, setActiveTab] = useState<ViewTab>('dashboard');
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<SectorId | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState<BodyZoneId | 'all'>('all');
  const [hazardFilter, setHazardFilter] = useState<HazardId | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceTier | 'verified_only' | 'all'>('all');

  const [sortKey, setSortKey] = useState<SortKey>('discussionIndex');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [proofCategory, setProofCategory] = useState<ProofCategory | 'all'>('all');

  const totalCount = TALKED_DATASET.length;
  const verifiedTotal = useMemo(
    () => TALKED_DATASET.filter((r) => r.isVerifiedExternal).length,
    []
  );

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    return TALKED_DATASET.filter((r) => {
      if (sectorFilter !== 'all' && r.sectorId !== sectorFilter) return false;
      if (zoneFilter !== 'all' && r.bodyZone !== zoneFilter) return false;
      if (hazardFilter !== 'all' && r.primaryHazard !== hazardFilter) return false;
      if (riskFilter !== 'all' && r.riskLevel !== riskFilter) return false;
      if (evidenceFilter === 'verified_only' && !r.isVerifiedExternal) return false;
      if (
        evidenceFilter !== 'all' &&
        evidenceFilter !== 'verified_only' &&
        r.evidenceType !== evidenceFilter
      ) {
        return false;
      }
      if (!tokens.length) return true;
      const hay = `${r.title} ${r.occupationTitle} ${r.sectorName} ${r.diseaseEveryday} ${r.diseaseMedical} ${r.primaryHazardLabel} ${r.bodyZoneLabel} ${r.communityHub} ${r.iscoCode}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }, [query, sectorFilter, zoneFilter, hazardFilter, riskFilter, evidenceFilter]);

  const sortedRecords = useMemo(() => {
    const list = [...filteredRecords];
    list.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      let cmp = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA).localeCompare(String(valB));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [filteredRecords, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRecords = useMemo(
    () => sortedRecords.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [sortedRecords, safePage]
  );

  // Analytics & predictions derived live from filteredRecords
  const kpis = useMemo(() => {
    const n = filteredRecords.length;
    const highCount = filteredRecords.filter((r) => r.riskLevel === 'high').length;
    const verifiedCount = filteredRecords.filter((r) => r.isVerifiedExternal).length;
    const avgRisk = n
      ? Math.round(filteredRecords.reduce((s, r) => s + r.riskScore, 0) / n)
      : 0;
    const avgPrevent = n
      ? Math.round(filteredRecords.reduce((s, r) => s + r.preventabilityScore, 0) / n)
      : 0;
    return {
      count: n,
      highCount,
      highPct: n ? Math.round((highCount / n) * 100) : 0,
      verifiedCount,
      avgRisk,
      avgPrevent,
    };
  }, [filteredRecords]);

  const trendData = useMemo(() => computeTrendProjection(filteredRecords), [filteredRecords]);
  const sectorData = useMemo(() => computeSectorBreakdown(filteredRecords), [filteredRecords]);
  const hazardData = useMemo(() => computeHazardBreakdown(filteredRecords, 10), [filteredRecords]);
  const zoneData = useMemo(() => computeBodyZoneBreakdown(filteredRecords), [filteredRecords]);
  const riskSplit = useMemo(() => computeRiskTierSplit(filteredRecords), [filteredRecords]);
  const prediction = useMemo(() => computePredictionSummary(filteredRecords), [filteredRecords]);

  const hasActiveFilters =
    query.trim() !== '' ||
    sectorFilter !== 'all' ||
    zoneFilter !== 'all' ||
    hazardFilter !== 'all' ||
    riskFilter !== 'all' ||
    evidenceFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setSectorFilter('all');
    setZoneFilter('all');
    setHazardFilter('all');
    setRiskFilter('all');
    setEvidenceFilter('all');
    setPage(1);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'title' || key === 'sectorName' || key === 'diseaseEveryday' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown size={12} className="text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp size={12} className="text-[#0F62FE]" />
    ) : (
      <ArrowDown size={12} className="text-[#0F62FE]" />
    );
  };

  const handleExportCsv = () => {
    const rows = sortedRecords.map((r) => ({
      Topic: r.title,
      Occupation: r.occupationTitle,
      ISCO_08: r.iscoCode,
      Sector: r.sectorName,
      Disease_Everyday: r.diseaseEveryday,
      Disease_Medical: r.diseaseMedical,
      Primary_Hazard: r.primaryHazardLabel,
      Body_Zone: r.bodyZoneLabel,
      Risk_Level: r.riskLevel,
      Risk_Score: r.riskScore,
      Preventability_Score: r.preventabilityScore,
      Discussion_Interest_Index: r.discussionIndex,
      Projected_5Y_Trend_Pct: r.growthPct,
      Community_Source: r.communityHub,
      Evidence_Tier: r.evidenceType,
      Key_Precaution: r.topPrecaution,
    }));
    downloadCsvFile('career-based-diseases-intelligence-export.csv', rows);
  };

  const filteredProofCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMUNITY_PROOF_ITEMS.filter((item) => {
      if (proofCategory !== 'all' && item.category !== proofCategory) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.sourceLabel} ${item.summary} ${item.topicTag} ${item.takeaways.join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((tok) => hay.includes(tok));
    });
  }, [proofCategory, query]);

  const renderTable = (records: TalkedTopicRecord[], compactPreview = false) => {
    const displayRows = compactPreview ? records.slice(0, 12) : records;
    return (
      <div className="crisp-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0B1221]">
              {compactPreview
                ? `Top Ranked Topics (Showing ${displayRows.length} of ${filteredRecords.length})`
                : `Full Topic Intelligence Table (${filteredRecords.length} rows)`}
            </h3>
            <p className="text-xs text-[#334155] mt-0.5">
              Click any column header to sort, or click any row to open its full prevention guide.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {compactPreview && (
              <button
                type="button"
                onClick={() => setActiveTab('table')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0F62FE] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore all {filteredRecords.length} rows
                <ArrowRight size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0B1221] bg-white border border-slate-300 hover:border-[#0F62FE] hover:text-[#0F62FE] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download size={13} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                <th className="py-3 px-4 text-start">
                  <button
                    type="button"
                    onClick={() => handleSort('title')}
                    className="inline-flex items-center gap-1 hover:text-[#0B1221] cursor-pointer"
                  >
                    Topic / Occupation {renderSortIcon('title')}
                  </button>
                </th>
                <th className="py-3 px-3 text-start">
                  <button
                    type="button"
                    onClick={() => handleSort('sectorName')}
                    className="inline-flex items-center gap-1 hover:text-[#0B1221] cursor-pointer"
                  >
                    Sector {renderSortIcon('sectorName')}
                  </button>
                </th>
                <th className="py-3 px-3 text-start">
                  <button
                    type="button"
                    onClick={() => handleSort('diseaseEveryday')}
                    className="inline-flex items-center gap-1 hover:text-[#0B1221] cursor-pointer"
                  >
                    Linked Condition {renderSortIcon('diseaseEveryday')}
                  </button>
                </th>
                <th className="py-3 px-3 text-start">Trigger</th>
                <th className="py-3 px-3 text-end">
                  <button
                    type="button"
                    onClick={() => handleSort('riskScore')}
                    className="inline-flex items-center gap-1 hover:text-[#0B1221] cursor-pointer"
                  >
                    Risk {renderSortIcon('riskScore')}
                  </button>
                </th>
                <th className="py-3 px-3 text-end">
                  <button
                    type="button"
                    onClick={() => handleSort('discussionIndex')}
                    className="inline-flex items-center gap-1 hover:text-[#0B1221] cursor-pointer"
                  >
                    Interest {renderSortIcon('discussionIndex')}
                  </button>
                </th>
                <th className="py-3 px-3 text-end">
                  <button
                    type="button"
                    onClick={() => handleSort('growthPct')}
                    className="inline-flex items-center gap-1 hover:text-[#0B1221] cursor-pointer"
                  >
                    5Y Trend {renderSortIcon('growthPct')}
                  </button>
                </th>
                <th className="py-3 px-4 text-start">Evidence &amp; Community</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {displayRows.map((row) => {
                const ev = evidenceLabel(row.evidenceType);
                const rk = riskPill(row.riskLevel);
                return (
                  <tr
                    key={row.id}
                    onClick={() => onOpenDossier(row.occupationId)}
                    className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                  >
                    <td className="py-3 px-4 max-w-[270px]">
                      <div className="font-bold text-[#0B1221] group-hover:text-[#0F62FE] leading-snug line-clamp-1">
                        {row.occupationTitle}
                      </div>
                      <div className="text-[11px] text-[#334155] truncate mt-0.5">
                        ISCO {row.iscoCode} · {row.bodyZoneLabel}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#1E293B] font-medium whitespace-nowrap">
                      {row.sectorName.split(' ')[0]}
                    </td>
                    <td className="py-3 px-3 max-w-[200px]">
                      <div className="font-semibold text-[#0B1221] line-clamp-1">
                        {row.diseaseEveryday}
                      </div>
                      <div className="text-[10px] text-[#475569] line-clamp-1">
                        {row.diseaseMedical}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#1E293B] whitespace-nowrap">
                      {row.primaryHazardLabel}
                    </td>
                    <td className="py-3 px-3 text-end whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[11px] font-bold tabular-nums ${rk.className}`}
                      >
                        {row.riskScore} · {rk.text}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <div className="w-12 h-1.5 rounded-full bg-slate-200 overflow-hidden hidden sm:block">
                          <div
                            className="h-full bg-[#0F62FE] rounded-full"
                            style={{ width: `${row.discussionIndex}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-[#0B1221] tabular-nums">
                          {row.discussionIndex}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-end whitespace-nowrap">
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          row.growthPct >= 14
                            ? 'text-rose-700'
                            : row.growthPct >= 8
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {row.growthPct >= 0 ? '+' : ''}
                        {row.growthPct}%
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex flex-col gap-0.5">
                        <span
                          className={`inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${ev.className}`}
                        >
                          {ev.text}
                        </span>
                        <span className="text-[10px] text-[#475569] truncate max-w-[160px]">
                          {row.communityHub}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {displayRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-[#334155]">
                    No topics matched these filters.{' '}
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="font-bold text-[#0F62FE] underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!compactPreview && sortedRecords.length > 0 && (
          <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#334155] font-medium tabular-nums">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, sortedRecords.length)} of {sortedRecords.length} topics
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="px-3 py-1.5 font-mono font-bold text-[#0B1221] tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F62FE]">
            <Flame size={15} />
            <span>Occupational Health Intelligence · {totalCount}+ Topics</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1221]">
            Most Talked Diseases &amp; Risk Analytics
          </h1>
          <p className="text-sm text-[#334155] leading-relaxed">
            Explore <strong>{totalCount}</strong> career-linked disease topics across 12 global sectors—combining verified WHO, ILO, CDC/NIOSH, Reddit, and news proof with interactive segmentation, graphs, trend analysis, and 5-year prevention projections.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex p-1 rounded-2xl bg-white border border-slate-300 shrink-0 self-start">
          {(
            [
              { id: 'dashboard', label: 'Analytics', icon: <BarChart3 size={14} /> },
              { id: 'table', label: `Data Table (${totalCount})`, icon: <Table2 size={14} /> },
              { id: 'proof', label: `Verified Proof (${COMMUNITY_PROOF_ITEMS.length})`, icon: <CheckCircle2 size={14} /> },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0B1221] text-white'
                    : 'text-[#334155] hover:text-[#0F62FE]'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Honest Methodology Callout */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-blue-50/80 border border-blue-200 flex items-start gap-3">
        <Info size={17} className="text-[#0F62FE] shrink-0 mt-0.5" />
        <p className="text-xs text-[#1E293B] leading-relaxed">
          <strong className="text-[#0B1221]">Data transparency:</strong>{' '}
          <strong>{verifiedTotal}</strong> entries link directly to real external WHO, ILO, CDC/NIOSH, NIH, Reddit, and news sources. The remaining <strong>{totalCount - verifiedTotal}</strong> topics are mapped directly from our 1,517-occupation ISCO-08 catalog and clinical disease rules. Trend &amp; 2027–2031 prediction lines show an <em>illustrative risk-burden index</em> based on selected filters to highlight prevention impact—not clinical diagnoses or live surveillance telemetry.
        </p>
      </div>

      {/* Global Segmentation & Filter Bar (shared across Analytics & Data Table) */}
      {activeTab !== 'proof' && (
        <section className="crisp-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1221]">
              <Filter size={14} className="text-[#0F62FE]" />
              <span>Global Segmentation &amp; Filters</span>
              <span className="font-mono text-[11px] font-semibold text-[#334155] ms-1 tabular-nums">
                ({filteredRecords.length} of {totalCount} shown)
              </span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw size={12} /> Reset all
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative sm:col-span-2 lg:col-span-2">
              <Search size={15} className="text-[#475569] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search job, disease, ISCO, Reddit hub..."
                className="w-full ps-9 pe-8 py-2 text-xs sm:text-sm font-medium text-[#0B1221] placeholder:text-[#475569] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear filter search"
                  className="p-1 text-[#475569] hover:text-[#0B1221] absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Sector */}
            <select
              value={sectorFilter}
              onChange={(e) => {
                setSectorFilter(e.target.value as SectorId | 'all');
                setPage(1);
              }}
              aria-label="Filter by sector"
              className="px-3 py-2 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
            >
              <option value="all">All 12 Sectors</option>
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {/* Body Zone */}
            <select
              value={zoneFilter}
              onChange={(e) => {
                setZoneFilter(e.target.value as BodyZoneId | 'all');
                setPage(1);
              }}
              aria-label="Filter by body system"
              className="px-3 py-2 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
            >
              <option value="all">All Body Systems</option>
              {BODY_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>

            {/* Hazard */}
            <select
              value={hazardFilter}
              onChange={(e) => {
                setHazardFilter(e.target.value as HazardId | 'all');
                setPage(1);
              }}
              aria-label="Filter by hazard trigger"
              className="px-3 py-2 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
            >
              <option value="all">All Hazard Triggers</option>
              {HAZARDS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {/* Risk Tier Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Risk Levels' },
                  { id: 'high', label: 'High Risk' },
                  { id: 'moderate', label: 'Moderate' },
                  { id: 'elevated', label: 'Elevated' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRiskFilter(r.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                    riskFilter === r.id
                      ? 'bg-[#0F62FE] text-white border-[#0F62FE]'
                      : 'bg-white text-[#334155] border-slate-300 hover:border-[#0F62FE]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* Evidence Tier */}
            <select
              value={evidenceFilter}
              onChange={(e) => {
                setEvidenceFilter(e.target.value as EvidenceTier | 'verified_only' | 'all');
                setPage(1);
              }}
              aria-label="Filter by evidence type"
              className="px-3 py-1.5 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
            >
              <option value="all">All Evidence Sources</option>
              <option value="verified_only">Verified External Proof Only ({verifiedTotal})</option>
              <option value="verified_official">WHO / CDC / NIOSH Official</option>
              <option value="verified_reddit">Reddit &amp; Forum Threads</option>
              <option value="verified_media">News &amp; Media Reports</option>
              <option value="catalog_mapped">Catalog-Mapped (ILO/NIOSH)</option>
            </select>
          </div>
        </section>
      )}

      {/* TAB 1: ANALYTICS DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* 5 KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="crisp-card rounded-2xl p-4 sm:p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#475569]">
                Tracked Topics
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#0B1221] tabular-nums mt-1">
                {kpis.count}
              </div>
              <div className="text-[11px] text-[#334155] mt-1">
                Across {sectorData.length} active sectors
              </div>
            </div>

            <div className="crisp-card rounded-2xl p-4 sm:p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                High-Risk Share
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-rose-700 tabular-nums mt-1">
                {kpis.highPct}%
              </div>
              <div className="text-[11px] text-[#334155] mt-1 tabular-nums">
                {kpis.highCount} high-severity topics
              </div>
            </div>

            <div className="crisp-card rounded-2xl p-4 sm:p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F62FE]">
                Verified Proof
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#0F62FE] tabular-nums mt-1">
                {kpis.verifiedCount}
              </div>
              <div className="text-[11px] text-[#334155] mt-1">
                External studies &amp; forums
              </div>
            </div>

            <div className="crisp-card rounded-2xl p-4 sm:p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-700">
                Avg Risk Score
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#0B1221] tabular-nums mt-1">
                {kpis.avgRisk}
                <span className="text-sm font-semibold text-[#475569]">/100</span>
              </div>
              <div className="text-[11px] text-[#334155] mt-1">
                Composite exposure index
              </div>
            </div>

            <div className="crisp-card rounded-2xl p-4 sm:p-5 col-span-2 lg:col-span-1">
              <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                Preventability
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums mt-1">
                {kpis.avgPrevent}%
              </div>
              <div className="text-[11px] text-[#334155] mt-1">
                Low-cost &amp; daily habit impact
              </div>
            </div>
          </div>

          {/* 5-Year Predictive Insights Strip */}
          {prediction && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-3">
                <ShieldCheck size={20} className="text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                    2031 Prevention Impact (Modeled)
                  </div>
                  <div className="text-sm font-bold text-[#0B1221] mt-0.5 tabular-nums">
                    −{prediction.burdenReductionPct}% projected strain burden
                  </div>
                  <p className="text-xs text-[#1E293B] mt-0.5">
                    Index drops from <strong>{prediction.projected2031NoPrev}</strong> to{' '}
                    <strong>{prediction.projected2031WithPrev}</strong> with consistent daily resets &amp; gear.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/85 border border-amber-200 flex items-start gap-3">
                <TrendingUp size={20} className="text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
                    Fastest Rising Trigger
                  </div>
                  <div className="text-sm font-bold text-[#0B1221] mt-0.5">
                    {prediction.fastestGrowingHazard} (+{prediction.fastestGrowthPct}%)
                  </div>
                  <p className="text-xs text-[#1E293B] mt-0.5">
                    Highest modeled 5-year growth across currently segmented occupations.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200 flex items-start gap-3">
                <Flame size={20} className="text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-rose-800">
                    Priority Prevention Sector
                  </div>
                  <div className="text-sm font-bold text-[#0B1221] mt-0.5">
                    {prediction.prioritySector}
                  </div>
                  <p className="text-xs text-[#1E293B] mt-0.5 tabular-nums">
                    <strong>{prediction.prioritySectorHighShare}%</strong> of filtered roles carry high-severity flags.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Charts Grid Row 1: Trend/Prediction + Risk Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="crisp-card rounded-2xl p-5 lg:col-span-2 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#0B1221]">
                    Risk Burden Trend &amp; 5-Year Prediction (2019–2031)
                  </h2>
                  <p className="text-xs text-[#334155]">
                    Illustrative index comparing baseline historical load vs. projected 2027–2031 scenarios.
                  </p>
                </div>
              </div>

              <div className="h-[270px] w-full">
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#334155' }} />
                      <YAxis domain={[20, 100]} tick={{ fontSize: 11, fill: '#334155' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #CBD5E1',
                          fontSize: '12px',
                          color: '#0B1221',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <ReferenceLine
                        x="2026"
                        stroke="#64748B"
                        strokeDasharray="4 4"
                        label={{ value: 'Forecast →', position: 'top', fill: '#475569', fontSize: 10 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="historicalIndex"
                        name="Historical Index (2019–2026)"
                        stroke="#0F62FE"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        connectNulls={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="noPreventionProjected"
                        name="Projected: No Prevention"
                        stroke="#E11D48"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                        dot={{ r: 3 }}
                        connectNulls={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="withPreventionProjected"
                        name="Projected: With Daily Prevention"
                        stroke="#059669"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                        dot={{ r: 3 }}
                        connectNulls={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-[#475569]">
                    No data for current filter.
                  </div>
                )}
              </div>
            </div>

            <div className="crisp-card rounded-2xl p-5 space-y-3 flex flex-col">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0B1221]">
                  Severity Mix
                </h2>
                <p className="text-xs text-[#334155]">Click a tier to filter dashboard.</p>
              </div>

              <div className="h-[200px] w-full flex-1">
                {riskSplit.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={riskSplit}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={3}
                        onClick={(_data, index: number) => {
                          const clicked = riskSplit[index];
                          if (clicked) {
                            setRiskFilter((prev) => (prev === clicked.key ? 'all' : clicked.key));
                            setPage(1);
                          }
                        }}
                        className="cursor-pointer"
                      >
                        {riskSplit.map((slice) => (
                          <Cell key={slice.key} fill={slice.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #CBD5E1',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-[#475569]">
                    No data
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                {riskSplit.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setRiskFilter((prev) => (prev === s.key ? 'all' : s.key));
                      setPage(1);
                    }}
                    className="w-full flex items-center justify-between text-xs hover:bg-slate-50 px-2 py-1 rounded-lg cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-[#0B1221]">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-mono font-bold text-[#334155] tabular-nums">
                      {s.value} ({kpis.count ? Math.round((s.value / kpis.count) * 100) : 0}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Charts Grid Row 2: Sectors + Hazards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="crisp-card rounded-2xl p-5 space-y-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0B1221]">
                  Topics by Industry Sector
                </h2>
                <p className="text-xs text-[#334155]">Click any sector bar to segment all charts &amp; tables.</p>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sectorData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 28 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="shortName"
                      angle={-28}
                      textAnchor="end"
                      interval={0}
                      height={54}
                      tick={{ fontSize: 10, fill: '#334155' }}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#334155' }} />
                    <Tooltip
                      formatter={(value) => [`${String(value ?? 0)} topics`, 'Count']}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[6, 6, 0, 0]}
                      className="cursor-pointer"
                      onClick={(_data, index: number) => {
                        const clicked = sectorData[index];
                        if (clicked) {
                          setSectorFilter((prev) => (prev === clicked.sectorId ? 'all' : clicked.sectorId));
                          setPage(1);
                        }
                      }}
                    >
                      {sectorData.map((entry) => (
                        <Cell
                          key={entry.sectorId}
                          fill={
                            sectorFilter === 'all' || sectorFilter === entry.sectorId
                              ? entry.accentHex
                              : '#CBD5E1'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="crisp-card rounded-2xl p-5 space-y-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0B1221]">
                  Top Hazard Triggers Linked to Disease
                </h2>
                <p className="text-xs text-[#334155]">Click a trigger bar to isolate affected occupations.</p>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={hazardData}
                    layout="vertical"
                    margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#334155' }} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={132}
                      tick={{ fontSize: 10.5, fill: '#1E293B' }}
                    />
                    <Tooltip
                      formatter={(value) => [`${String(value ?? 0)} topics`, 'Count']}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[0, 6, 6, 0]}
                      className="cursor-pointer"
                      onClick={(_data, index: number) => {
                        const clicked = hazardData[index];
                        if (clicked) {
                          setHazardFilter((prev) => (prev === clicked.hazardId ? 'all' : clicked.hazardId));
                          setPage(1);
                        }
                      }}
                    >
                      {hazardData.map((entry) => (
                        <Cell
                          key={entry.hazardId}
                          fill={
                            hazardFilter === 'all' || hazardFilter === entry.hazardId
                              ? '#0F62FE'
                              : '#CBD5E1'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Body System Impact Segmentation Matrix */}
          <div className="crisp-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0B1221]">
                  Body-System Impact Segmentation
                </h2>
                <p className="text-xs text-[#334155]">
                  Click any body system card to cross-filter trends, charts, and the table.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {zoneData.map((z) => {
                const active = zoneFilter === z.zoneId;
                return (
                  <button
                    key={z.zoneId}
                    type="button"
                    onClick={() => {
                      setZoneFilter((prev) => (prev === z.zoneId ? 'all' : z.zoneId));
                      setPage(1);
                    }}
                    className={`p-3 rounded-xl border text-start transition-colors cursor-pointer space-y-2 ${
                      active
                        ? 'border-[#0F62FE] bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B1221] truncate">{z.label}</span>
                      <span className="font-mono text-xs font-bold text-[#334155] tabular-nums">
                        {z.count}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, z.pct)}%`,
                          backgroundColor: z.color,
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-[#475569] tabular-nums">
                      {z.pct}% share · {z.highCount} high-risk
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview Table */}
          {renderTable(sortedRecords, true)}
        </div>
      )}

      {/* TAB 2: FULL 600+ DATA TABLE */}
      {activeTab === 'table' && renderTable(sortedRecords, false)}

      {/* TAB 3: VERIFIED EXTERNAL PROOF CARDS */}
      {activeTab === 'proof' && (
        <div className="space-y-5">
          <div className="crisp-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All Verified (${COMMUNITY_PROOF_ITEMS.length})` },
                  {
                    id: 'official',
                    label: `WHO / CDC / NIOSH (${COMMUNITY_PROOF_ITEMS.filter((i) => i.category === 'official').length})`,
                  },
                  {
                    id: 'reddit',
                    label: `Reddit & Forums (${COMMUNITY_PROOF_ITEMS.filter((i) => i.category === 'reddit').length})`,
                  },
                  {
                    id: 'media',
                    label: `News & Media (${COMMUNITY_PROOF_ITEMS.filter((i) => i.category === 'media').length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProofCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                    proofCategory === tab.id
                      ? 'bg-[#0B1221] text-white border-[#0B1221]'
                      : 'bg-white text-[#1E293B] border-slate-300 hover:border-[#0F62FE] hover:text-[#0F62FE]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search size={14} className="text-[#475569] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search proof & sources..."
                className="w-full ps-8 pe-7 py-2 text-xs font-medium text-[#0B1221] placeholder:text-[#475569] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="p-0.5 text-[#475569] absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredProofCards.map((item) => {
              const meta = PROOF_CATEGORY_META[item.category];
              return (
                <article key={item.id} className="crisp-card rounded-2xl p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-lg border ${meta.badgeClass}`}
                      >
                        {meta.icon}
                        {meta.label}
                      </span>
                      <span className="text-[11px] font-semibold text-[#334155]">
                        {item.sourceLabel}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-lg font-extrabold text-[#0B1221] leading-snug">
                        {item.title}
                      </h2>
                      {item.proofStat && (
                        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 tabular-nums">
                          <CheckCircle2 size={13} className="shrink-0" />
                          Verified stat: {item.proofStat}
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-[#1E293B] leading-relaxed">{item.summary}</p>

                    <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#1E293B] pt-1">
                      {item.takeaways.map((tk) => (
                        <li key={tk} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0F62FE] shrink-0" aria-hidden="true" />
                          <span className="leading-snug">{tk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-200/80">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#334155]">
                        Direct Proof &amp; Discussions
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {item.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0F62FE] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-lg transition-colors"
                          >
                            <span>{src.label}</span>
                            <ExternalLink size={11} className="shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {item.linkedJobIds.map((jobId) => {
                          const occ = OCCUPATION_MAP[jobId];
                          if (!occ) return null;
                          return (
                            <button
                              key={jobId}
                              type="button"
                              onClick={() => onOpenDossier(jobId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#0B1221] bg-white border border-slate-300 hover:border-[#0F62FE] hover:text-[#0F62FE] rounded-lg transition-colors cursor-pointer"
                            >
                              {occ.title}
                              <ArrowRight size={11} className="rtl:rotate-180" />
                            </button>
                          );
                        })}
                      </div>
                      {item.hazard && (
                        <button
                          type="button"
                          onClick={() => onFilterHazard(item.hazard!)}
                          className="text-xs font-bold text-[#334155] hover:text-[#0F62FE] cursor-pointer whitespace-nowrap"
                        >
                          See all affected jobs →
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
