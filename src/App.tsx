import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Flame,
  Globe,
  HeartPulse,
  Info,
  Loader2,
  Mic,
  MicOff,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { CommunityHubView } from './components/CommunityHubView';
import { DirectoryFilterBar, DirectorySort } from './components/DirectoryFilterBar';
import { DossierView } from './components/DossierView';
import { HiddenDangersSection } from './components/HiddenDangersSection';
import { MostTalkedView } from './components/MostTalkedView';
import { RiskCheckView } from './components/RiskCheckView';
import { SectorIcon } from './components/SectorIcon';
import { SwipeCardDeck } from './components/SwipeCardDeck';
import { SymptomFinderView } from './components/SymptomFinderView';
import { YouTubeVideoCard } from './components/YouTubeVideoCard';
import { COMMUNITY_PROOF_ITEMS } from './data/communityProof';
import { buildLocalDossier } from './data/dossierEngine';
import { SECTORS, SECTOR_MAP } from './data/knowledgeBase';
import { POPULAR_GUIDE_PHOTO_BY_ID, SECTOR_PHOTO_MAP } from './data/mediaAssets';
import {
  ALL_OCCUPATIONS,
  OCCUPATION_MAP,
  POPULAR_GUIDES,
  searchOccupations,
} from './data/occupations';
import { PREVENTION_VIDEOS } from './data/videos';
import { LANGUAGE_MAP, LANGUAGES, useTranslations } from './i18n/translations';
import { TRENDING_COPY } from './i18n/trendingCopy';
import {
  AppView,
  BodyZoneId,
  HazardId,
  LanguageCode,
  OccupationDossier,
  RiskLevel,
  SectorId,
} from './types';
import {
  getCachedDossier,
  getOwnedGear,
  getSavedIds,
  getStoredLang,
  setCachedDossier,
  setStoredLang,
  slugifyJobTitle,
  toggleOwnedGear,
  toggleSavedId,
} from './utils/storage';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function App() {
  const [view, setView] = useState<AppView>('explore');
  const [lang, setLang] = useState<LanguageCode>(() => getStoredLang());

  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [sectorFilter, setSectorFilter] = useState<SectorId | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState<BodyZoneId | 'all'>('all');
  const [hazardFilter, setHazardFilter] = useState<HazardId | 'all'>('all');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [sortBy, setSortBy] = useState<DirectorySort>('relevance');
  const [savedSearch, setSavedSearch] = useState('');
  const [savedSector, setSavedSector] = useState<SectorId | 'all'>('all');
  const [visibleCount, setVisibleCount] = useState(24);

  const [activeDossier, setActiveDossier] = useState<OccupationDossier | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() => getSavedIds());
  const [ownedGear, setOwnedGear] = useState<Record<string, boolean>>(() => getOwnedGear());

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const videoCarouselRef = useRef<HTMLDivElement | null>(null);
  const autoTranslatedRef = useRef<Set<string>>(new Set());

  const t = useTranslations(lang);
  const tr = TRENDING_COPY[lang] || TRENDING_COPY.en;
  const langMeta = LANGUAGE_MAP[lang] || LANGUAGE_MAP.en;

  useEffect(() => {
    document.documentElement.dir = langMeta.dir;
    document.documentElement.lang = langMeta.code;
    setStoredLang(lang);
  }, [lang, langMeta]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    if (view !== 'dossier' || !activeDossier) return;
    if (activeDossier.languageCode === lang) return;
    const cached = getCachedDossier(activeDossier.id, lang);
    if (cached) {
      setActiveDossier(cached);
      setAiError(null);
      return;
    }
    if (lang === 'en') {
      const occ = OCCUPATION_MAP[activeDossier.id];
      if (occ) {
        setActiveDossier(buildLocalDossier(occ, 'en'));
        setAiError(null);
      }
      return;
    }
    const attemptKey = `${activeDossier.id}:${lang}`;
    if (!aiLoading && !autoTranslatedRef.current.has(attemptKey)) {
      autoTranslatedRef.current.add(attemptKey);
      void handleTranslateActiveDossier();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, view, activeDossier?.id, activeDossier?.languageCode]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setHighlightedIdx(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const instantSuggestions = useMemo(
    () => (searchQuery.trim() ? searchOccupations(searchQuery, 8) : []),
    [searchQuery]
  );

  const sectorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of ALL_OCCUPATIONS) {
      counts[o.sectorId] = (counts[o.sectorId] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredDirectory = useMemo(() => {
    let list = searchQuery.trim()
      ? searchOccupations(searchQuery, 400)
      : [...ALL_OCCUPATIONS];
    if (sectorFilter !== 'all') {
      list = list.filter((o) => o.sectorId === sectorFilter);
    }
    if (zoneFilter !== 'all') {
      list = list.filter((o) => o.bodyZones.includes(zoneFilter));
    }
    if (hazardFilter !== 'all') {
      list = list.filter((o) => o.hazards.includes(hazardFilter));
    }
    if (riskFilter !== 'all') {
      list = list.filter((o) => o.riskLevel === riskFilter);
    }
    const riskRank: Record<RiskLevel, number> = { high: 3, moderate: 2, elevated: 1 };
    if (sortBy === 'title_asc') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'risk_high') {
      list = [...list].sort((a, b) => riskRank[b.riskLevel] - riskRank[a.riskLevel] || a.title.localeCompare(b.title));
    } else if (sortBy === 'risk_low') {
      list = [...list].sort((a, b) => riskRank[a.riskLevel] - riskRank[b.riskLevel] || a.title.localeCompare(b.title));
    }
    return list;
  }, [searchQuery, sectorFilter, zoneFilter, hazardFilter, riskFilter, sortBy]);

  const filteredSavedItems = useMemo(() => {
    const q = savedSearch.trim().toLowerCase();
    return savedIds
      .map((id) => {
        const cached = getCachedDossier(id, lang) || getCachedDossier(id, 'en');
        const occ = OCCUPATION_MAP[id];
        return {
          id,
          title: occ?.title || cached?.title || id,
          sectorId: occ?.sectorId || cached?.sectorId || ('tech' as SectorId),
          roleNote: occ?.roleNote || cached?.roleNote || '',
          riskLevel: occ?.riskLevel || cached?.riskLevel || ('moderate' as RiskLevel),
        };
      })
      .filter((item) => {
        if (savedSector !== 'all' && item.sectorId !== savedSector) return false;
        if (!q) return true;
        return `${item.title} ${item.roleNote} ${item.sectorId}`.toLowerCase().includes(q);
      });
  }, [savedIds, lang, savedSearch, savedSector]);

  const openOccupation = (occId: string) => {
    const cached = getCachedDossier(occId, lang);
    if (cached) {
      setActiveDossier(cached);
      setAiError(null);
      setView('dossier');
      setDropdownOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const occ = OCCUPATION_MAP[occId];
    if (!occ) return;

    const dossier = buildLocalDossier(occ, 'en');
    setActiveDossier(dossier);
    setAiError(null);
    setView('dossier');
    setDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateCustomDossier = async (customTitle: string) => {
    const cleaned = customTitle.trim();
    if (!cleaned) return;

    const slug = `custom-${slugifyJobTitle(cleaned)}`;
    const cached = getCachedDossier(slug, lang);
    if (cached) {
      setActiveDossier(cached);
      setView('dossier');
      setDropdownOpen(false);
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setDropdownOpen(false);

    try {
      const response = await fetch('/api/dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: cleaned,
          languageCode: lang,
          languageName: langMeta.englishName,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.dossier) {
        throw new Error(data?.error || 'Could not generate dossier.');
      }

      const d = data.dossier;
      const constructed: OccupationDossier = {
        id: slug,
        title: d.title || cleaned,
        iscoCode: d.iscoCode || '9999',
        sectorId: d.sectorId || 'retail',
        riskLevel: d.riskLevel || 'moderate',
        summary: d.summary || '',
        roleNote: d.roleNote || '',
        hazards: ['standing', 'repetitive_hands'],
        bodyZones: Array.isArray(d.bodyZones) ? d.bodyZones : ['spine_back'],
        riskScores: d.riskScores || { ergonomic: 60, respiratory: 40, repetitive: 55, cardiovascular: 45 },
        diseases: Array.isArray(d.diseases)
          ? d.diseases.map((item: Record<string, unknown>) => ({
              ...item,
              warningSigns: Array.isArray(item.warningSigns) ? item.warningSigns : [],
              precautions: Array.isArray(item.precautions) ? item.precautions : [],
              recommendedGear: Array.isArray(item.recommendedGear) ? item.recommendedGear : [],
            }))
          : [],
        microHabits: Array.isArray(d.microHabits) ? d.microHabits : [],
        exercises: Array.isArray(d.exercises) ? d.exercises : [],
        checkups: Array.isArray(d.checkups) ? d.checkups : [],
        gear: Array.isArray(d.gear) ? d.gear : [],
        source: 'ai',
        languageCode: lang,
        generatedAt: new Date().toISOString(),
      };

      setCachedDossier(constructed);
      setActiveDossier(constructed);
      setView('dossier');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI generation service.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleTranslateActiveDossier = async () => {
    if (!activeDossier || lang === 'en') return;

    const cached = getCachedDossier(activeDossier.id, lang);
    if (cached) {
      setActiveDossier(cached);
      return;
    }

    setAiLoading(true);
    setAiError(null);

    try {
      const compactDossier = {
        ...activeDossier,
        diseases: activeDossier.diseases.map(({ recommendedGear: _, ...rest }) => rest),
      };

      const response = await fetch('/api/dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: activeDossier.title,
          languageCode: lang,
          languageName: langMeta.englishName,
          existingDossier: compactDossier,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.dossier) {
        throw new Error(data?.error || 'Translation unavailable.');
      }

      const translated: OccupationDossier = {
        ...activeDossier,
        ...data.dossier,
        diseases: Array.isArray(data.dossier.diseases)
          ? data.dossier.diseases.map((item: Record<string, unknown>, idx: number) => ({
              ...item,
              warningSigns: Array.isArray(item.warningSigns) ? item.warningSigns : [],
              precautions: Array.isArray(item.precautions) ? item.precautions : [],
              recommendedGear:
                Array.isArray(item.recommendedGear) && item.recommendedGear.length > 0
                  ? item.recommendedGear
                  : activeDossier.diseases[idx]?.recommendedGear || [],
            }))
          : activeDossier.diseases,
        id: activeDossier.id,
        hazards: activeDossier.hazards,
        source: 'ai',
        languageCode: lang,
        generatedAt: new Date().toISOString(),
      };
      setCachedDossier(translated);
      setActiveDossier(translated);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setAiError('Voice search is not supported in this browser. Try typing your job title.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = langMeta.speechLocale;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setSearchQuery(transcript);
        setDropdownOpen(true);
      }
      setIsListening(false);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const resetFilters = () => {
    setSectorFilter('all');
    setZoneFilter('all');
    setHazardFilter('all');
    setRiskFilter('all');
    setSortBy('relevance');
    setSearchQuery('');
    setVisibleCount(24);
  };

  const jumpToHazard = (hazard: HazardId) => {
    setHazardFilter(hazard);
    setSectorFilter('all');
    setZoneFilter('all');
    setRiskFilter('all');
    setSearchQuery('');
    setVisibleCount(24);
    document.getElementById('directory-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const navItems: { id: AppView; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'explore', label: t.navExplore, shortLabel: t.navExplore, icon: <Compass size={17} /> },
    { id: 'trending', label: tr.navTrending, shortLabel: tr.navTrendingShort, icon: <Flame size={17} /> },
    { id: 'symptoms', label: t.navSymptoms, shortLabel: t.navSymptoms.split(' ')[0], icon: <Stethoscope size={17} /> },
    { id: 'risk_check', label: t.navRiskCheck, shortLabel: t.navRiskCheck.split(' ')[0], icon: <ShieldCheck size={17} /> },
    { id: 'saved', label: t.navSaved, shortLabel: t.navSaved, icon: <Bookmark size={17} /> },
    { id: 'community', label: t.navCommunity, shortLabel: t.navCommunity.split(' ')[0], icon: <HeartPulse size={17} /> },
  ];

  const heroTriggerTags: { id: string; label: string; hazard: HazardId }[] = [
    { id: 'sitting', label: 'Desk & Sitting', hazard: 'sitting' },
    { id: 'standing', label: 'Standing All Day', hazard: 'standing' },
    { id: 'dust_fumes', label: 'Dust & Silica', hazard: 'dust_fumes' },
    { id: 'heavy_lifting', label: 'Heavy Lifting', hazard: 'heavy_lifting' },
    { id: 'vibration', label: 'Driving & Vibration', hazard: 'vibration' },
    { id: 'repetitive_hands', label: 'Wrists & Hands', hazard: 'repetitive_hands' },
    { id: 'noise', label: 'Loud Noise', hazard: 'noise' },
    { id: 'shift_work', label: 'Night Shifts', hazard: 'shift_work' },
  ];

  const scrollVideoCarousel = (direction: -1 | 1) => {
    const el = videoCarouselRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const goTab = (id: AppView) => {
    setView(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bright-canvas text-[#0B1221] flex flex-col">
      {/* CLEAN BRIGHT FROSTED-GLASS TOP NAVIGATION BAR (3-Zone EHR SaaS Contract) */}
      <header className="sticky top-0 z-30 h-[72px] px-4 sm:px-6 lg:px-8 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 no-print">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-6">
          {/* Zone 1: Modern EHR SaaS Logo */}
          <button
            type="button"
            onClick={() => goTab('explore')}
            className="cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
          >
            <BrandLogo />
          </button>

          {/* Zone 2: Horizontal Top Menu Links (side menu moved to top) */}
          <nav className="hidden md:flex items-center h-full gap-1 lg:gap-2" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active = view === item.id || (view === 'dossier' && item.id === 'explore');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-full px-3 lg:px-3.5 text-sm whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'text-[#0F62FE] font-bold'
                      : 'text-[#1E293B] font-medium hover:text-[#0F62FE]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedIds.length > 0 && (
                    <span className="font-mono text-[11px] font-bold text-[#0F62FE] tabular-nums">
                      ({savedIds.length})
                    </span>
                  )}
                  {active && (
                    <span
                      className="absolute bottom-0 start-2.5 end-2.5 h-[2.5px] bg-[#0F62FE] rounded-t-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Selector (compact on mobile to prevent crowding) */}
          <div className="relative flex items-center shrink-0">
            <Globe size={14} className="text-[#1E293B] absolute start-2.5 sm:start-3 pointer-events-none" />
            <label htmlFor="lang-select" className="sr-only">Language</label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="ps-7 sm:ps-8 pe-5 sm:pe-6 py-1.5 sm:py-2 text-xs font-bold text-[#0B1221] bg-white border border-slate-200 hover:border-blue-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer max-w-[96px] sm:max-w-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code.toUpperCase()} · {l.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-24 md:pb-16">
        {/* EXPLORE HOME VIEW */}
        {view === 'explore' && (
          <div className="space-y-12">
            {/* HERO SEARCH SECTION (Faithful match to user's attached reference image) */}
            <section className="relative z-20 text-center max-w-4xl mx-auto pt-4 sm:pt-10 pb-2 space-y-6 animate-fade-up">
              <div className="space-y-4">
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-[-0.03em] text-[#0B1221] leading-[1.06] text-balance">
                  {t.heroTitle}
                </h1>
                <p className="text-base sm:text-lg text-[#334155] font-medium max-w-2xl mx-auto">
                  {t.heroSubtitle}
                </p>
              </div>

              {/* Floating White Pill Search Bar matching the screenshot */}
              <div ref={searchBoxRef} className="relative max-w-3xl mx-auto text-start">
                <div className="hero-search-pill flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 ps-3.5 sm:ps-5 rounded-full">
                  <Search size={18} className="text-[#475569] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    role="combobox"
                    aria-expanded={dropdownOpen && searchQuery.trim().length > 0}
                    aria-controls="occupation-search-listbox"
                    aria-autocomplete="list"
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setDropdownOpen(true);
                      setHighlightedIdx(-1);
                      setVisibleCount(24);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setDropdownOpen(false);
                        setHighlightedIdx(-1);
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setDropdownOpen(true);
                        setHighlightedIdx((prev) =>
                          Math.min(prev + 1, instantSuggestions.length - 1)
                        );
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setHighlightedIdx((prev) => Math.max(prev - 1, -1));
                      } else if (e.key === 'Enter' && searchQuery.trim()) {
                        e.preventDefault();
                        if (highlightedIdx >= 0 && instantSuggestions[highlightedIdx]) {
                          openOccupation(instantSuggestions[highlightedIdx].id);
                        } else if (instantSuggestions.length > 0) {
                          openOccupation(instantSuggestions[0].id);
                        } else {
                          handleGenerateCustomDossier(searchQuery);
                        }
                      }
                    }}
                    placeholder={
                      typeof window !== 'undefined' && window.innerWidth < 640
                        ? tr.searchPlaceholderMobile
                        : t.searchPlaceholder
                    }
                    className="flex-1 py-2 text-sm sm:text-base font-medium bg-transparent text-[#0B1221] placeholder:text-[#475569] focus:outline-none min-w-0"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDropdownOpen(false);
                        setHighlightedIdx(-1);
                      }}
                      aria-label="Clear search"
                      className="p-1.5 sm:p-2 text-[#475569] hover:text-[#0B1221] transition-colors cursor-pointer shrink-0"
                    >
                      <X size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    title={t.voiceSearch}
                    aria-label={t.voiceSearch}
                    className={`p-2 sm:p-2.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                      isListening
                        ? 'bg-rose-600 text-white'
                        : 'text-[#334155] hover:bg-blue-50 hover:text-[#0F62FE]'
                    }`}
                  >
                    {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (instantSuggestions.length > 0) {
                        openOccupation(instantSuggestions[0].id);
                      } else if (searchQuery.trim()) {
                        handleGenerateCustomDossier(searchQuery);
                      } else {
                        document.getElementById('directory-section')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="px-3.5 sm:px-7 py-2 sm:py-3 text-xs sm:text-sm font-bold text-white bg-[#0F62FE] hover:bg-[#004EEB] active:scale-[0.98] rounded-full shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.findMyJob}
                  </button>
                </div>

                {/* Elevated Autocomplete Dropdown */}
                {dropdownOpen && searchQuery.trim().length > 0 && (
                  <div
                    id="occupation-search-listbox"
                    role="listbox"
                    className="absolute z-50 start-0 end-0 mt-3 bg-white border border-slate-200 rounded-2xl shadow-[0_20px_50px_rgba(11,18,33,0.14)] overflow-hidden max-h-[min(62vh,24rem)] overflow-y-auto overscroll-contain"
                  >
                    {instantSuggestions.map((occ, idx) => (
                      <button
                        key={occ.id}
                        type="button"
                        role="option"
                        aria-selected={highlightedIdx === idx}
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => openOccupation(occ.id)}
                        className={`w-full px-4 py-3 flex items-center justify-between gap-3 transition-colors border-b border-slate-100 text-start cursor-pointer ${
                          highlightedIdx === idx ? 'bg-blue-50' : 'hover:bg-blue-50/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SectorIcon sectorId={occ.sectorId} size="sm" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#0B1221] truncate">{occ.title}</div>
                            <div className="text-xs font-medium text-[#334155] truncate tabular-nums">
                              {SECTOR_MAP[occ.sectorId]?.shortName || occ.sectorId} · ISCO {occ.iscoCode}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[11px] font-bold ${
                              occ.riskLevel === 'high'
                                ? 'text-rose-700'
                                : occ.riskLevel === 'moderate'
                                  ? 'text-amber-700'
                                  : 'text-indigo-700'
                            }`}
                          >
                            {occ.riskLevel === 'high' ? 'High Risk' : occ.riskLevel === 'moderate' ? 'Moderate' : 'Elevated'}
                          </span>
                          <ArrowRight size={14} className="text-blue-600 rtl:rotate-180" />
                        </div>
                      </button>
                    ))}

                    {filteredDirectory.length > instantSuggestions.length && (
                      <button
                        type="button"
                        onClick={() => {
                          setSectorFilter('all');
                          setZoneFilter('all');
                          setHazardFilter('all');
                          setRiskFilter('all');
                          setDropdownOpen(false);
                          document.getElementById('directory-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="w-full px-4 py-3 bg-blue-50/60 hover:bg-blue-50 text-xs font-bold text-[#0F62FE] flex items-center justify-center gap-1.5 border-b border-slate-100 cursor-pointer"
                      >
                        View all {filteredDirectory.length} matching jobs in directory
                        <ArrowRight size={13} className="rtl:rotate-180" />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleGenerateCustomDossier(searchQuery)}
                      className="w-full px-4 py-3.5 bg-white hover:bg-blue-50 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <div className="flex items-center gap-2.5 text-sm font-bold text-[#0F62FE] min-w-0">
                        {aiLoading ? <Loader2 size={16} className="animate-spin shrink-0" /> : <Sparkles size={16} className="shrink-0" />}
                        <span className="truncate">{t.generateCustomJob} “{searchQuery.trim()}”</span>
                      </div>
                      <span className="text-xs font-semibold text-[#1E293B] whitespace-nowrap shrink-0">
                        {langMeta.nativeName}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {aiError && (
                <div className="max-w-2xl mx-auto p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-medium text-amber-900 text-start">
                  {aiError}
                </div>
              )}

              {aiLoading && (
                <div className="max-w-2xl mx-auto p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center gap-2.5 text-xs font-bold text-blue-900">
                  <Loader2 size={16} className="animate-spin" />
                  <span>{t.generating}</span>
                </div>
              )}

              {/* Quick Trigger Tags & Honest Assumption Note right below Search */}
              <div className="max-w-3xl mx-auto space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="text-[11px] font-bold text-[#334155] whitespace-nowrap">
                    {tr.triggerTagsLabel}
                  </span>
                  {heroTriggerTags.map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => jumpToHazard(tag.hazard)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 hover:border-[#0F62FE] hover:text-[#0F62FE] rounded-full shadow-[0_1px_2px_rgba(11,18,33,0.04)] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
                <p className="inline-flex items-start justify-center gap-1.5 text-xs font-medium text-[#334155] max-w-2xl mx-auto leading-relaxed">
                  <Info size={14} className="text-[#0F62FE] shrink-0 mt-0.5" />
                  <span>{tr.searchDisclaimerNote}</span>
                </p>
              </div>
            </section>

            {/* SWIPEABLE GLASS PHOTO DECK */}
            <SwipeCardDeck
              lang={lang}
              title={t.swipeSectionTitle}
              subtitle={t.swipeSectionSubtitle}
              ctaLabel={t.openGuide}
              onExploreHazard={jumpToHazard}
              onOpenJob={openOccupation}
            />

            {/* POPULAR PREVENTION GUIDES (Real Documentary Photographs) */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1221]">
                    {t.popularGuides}
                  </h2>
                  <p className="text-sm text-[#334155] mt-1">
                    {t.popularGuidesSubtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {POPULAR_GUIDES.map((g) => {
                  const occ = OCCUPATION_MAP[g.id];
                  if (!occ) return null;
                  const sector = SECTOR_MAP[occ.sectorId];
                  const photo = POPULAR_GUIDE_PHOTO_BY_ID[g.id] || SECTOR_PHOTO_MAP[occ.sectorId];
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => openOccupation(g.id)}
                      className="crisp-card rounded-2xl overflow-hidden text-start flex flex-col cursor-pointer group"
                    >
                      {photo && (
                        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#334155] font-medium">
                            <span>{sector.shortName} · ISCO {occ.iscoCode}</span>
                            <span
                              className={`font-bold ${
                                occ.riskLevel === 'high'
                                  ? 'text-rose-700'
                                  : occ.riskLevel === 'moderate'
                                    ? 'text-amber-700'
                                    : 'text-indigo-700'
                              }`}
                            >
                              {occ.riskLevel === 'high' ? 'High Risk' : occ.riskLevel === 'moderate' ? 'Moderate' : 'Elevated'}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#0B1221] group-hover:text-[#0F62FE] transition-colors">
                            {occ.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#334155] line-clamp-2">
                            {g.highlight}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0F62FE]">
                          <span>{t.openGuide}</span>
                          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* HIDDEN DANGERS OF DAILY WORK (Real Photographs) */}
            <HiddenDangersSection
              title={t.hiddenDangersTitle}
              subtitle={t.hiddenDangersSubtitle}
              ctaLabel={t.seeJobsAffected}
              onSelectHazard={jumpToHazard}
            />

            {/* MOST TALKED & VERIFIED PROOF TEASER (Reddit, News & WHO/CDC/NIOSH) */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F62FE]">
                    <Flame size={14} />
                    <span>Reddit · Media · WHO / CDC</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1221]">
                    {tr.teaserTitle}
                  </h2>
                  <p className="text-sm text-[#334155] max-w-2xl">
                    {tr.teaserSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goTab('trending')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0F62FE] hover:bg-[#004EEB] rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  {tr.openAllProof}
                  <ArrowRight size={13} className="rtl:rotate-180" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {COMMUNITY_PROOF_ITEMS.slice(0, 3).map((item) => (
                  <article key={item.id} className="crisp-card rounded-2xl p-5 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-[#0F62FE]">{item.sourceLabel}</span>
                        <span className="text-[#334155]">{item.topicTag}</span>
                      </div>
                      <h3 className="font-display text-base font-extrabold text-[#0B1221] leading-snug">
                        {item.title}
                      </h3>
                      {item.proofStat && (
                        <div className="text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1 inline-block tabular-nums">
                          {item.proofStat}
                        </div>
                      )}
                      <p className="text-xs text-[#1E293B] leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <a
                        href={item.sources[0]?.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0F62FE] hover:underline"
                      >
                        Verify source <ExternalLink size={11} />
                      </a>
                      <button
                        type="button"
                        onClick={() => goTab('trending')}
                        className="text-xs font-semibold text-[#1E293B] hover:text-[#0F62FE] cursor-pointer"
                      >
                        Read proof →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* SWIPEABLE GUIDED VIDEO EXERCISES & SAFE LIFTING (All 10 Verified YouTube Physical Therapy Videos) */}
            <section className="space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-[#FF0000] flex items-center justify-center text-white shrink-0 shadow-xs">
                    <PlayCircle size={20} />
                  </span>
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1221]">
                      {t.videosTitle}
                    </h2>
                    <p className="text-sm text-[#334155]">
                      {t.videosSubtitle}
                    </p>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollVideoCarousel(-1)}
                    aria-label="Previous videos"
                    className="w-10 h-10 rounded-full glass-button flex items-center justify-center text-[#0B1221] hover:text-[#0F62FE] cursor-pointer"
                  >
                    <ChevronLeft size={18} className="rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollVideoCarousel(1)}
                    aria-label="Next videos"
                    className="w-10 h-10 rounded-full glass-button flex items-center justify-center text-[#0B1221] hover:text-[#0F62FE] cursor-pointer"
                  >
                    <ChevronRight size={18} className="rtl:rotate-180" />
                  </button>
                </div>
              </div>

              <div
                ref={videoCarouselRef}
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
              >
                {PREVENTION_VIDEOS.map((video) => (
                  <div key={video.id} className="snap-start shrink-0 w-[85vw] sm:w-[320px]">
                    <YouTubeVideoCard video={video} />
                  </div>
                ))}
              </div>
            </section>

            {/* BROWSE BY 12 INDUSTRY SECTORS */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1221]">
                  {t.browseByIndustry}
                </h2>
                {sectorFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSectorFilter('all')}
                    className="text-xs font-bold text-[#0F62FE] hover:underline cursor-pointer"
                  >
                    Show all 12
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {SECTORS.map((s) => {
                  const active = sectorFilter === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSectorFilter(active ? 'all' : s.id);
                        setZoneFilter('all');
                        setHazardFilter('all');
                        setRiskFilter('all');
                        setVisibleCount(24);
                        document.getElementById('directory-section')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`crisp-card rounded-2xl p-4 text-start transition-all cursor-pointer flex items-center gap-3 ${
                        active ? 'ring-2 ring-[#0F62FE] border-blue-400' : ''
                      }`}
                    >
                      <SectorIcon sectorId={s.id} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-[#0B1221] truncate">{s.shortName}</div>
                        <div className="text-xs font-medium text-[#334155] tabular-nums">{sectorCounts[s.id] || 0} jobs</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* SMART FILTERS & FULL 1,517 OCCUPATION DIRECTORY */}
            <section id="directory-section" className="scroll-mt-20 space-y-5">
              <DirectoryFilterBar
                title={t.allOccupations}
                searchQuery={searchQuery}
                sectorFilter={sectorFilter}
                zoneFilter={zoneFilter}
                hazardFilter={hazardFilter}
                riskFilter={riskFilter}
                sortBy={sortBy}
                sectorCounts={sectorCounts}
                totalMatches={filteredDirectory.length}
                visibleMatches={Math.min(visibleCount, filteredDirectory.length)}
                allZonesLabel={t.allZones}
                clearLabel={t.clearFilter}
                searchPlaceholder="Filter jobs, skills, or ISCO code..."
                onSearchChange={(q) => {
                  setSearchQuery(q);
                  setVisibleCount(24);
                }}
                onSectorChange={(s) => {
                  setSectorFilter(s);
                  setVisibleCount(24);
                }}
                onZoneChange={(z) => {
                  setZoneFilter(z);
                  setVisibleCount(24);
                }}
                onHazardChange={(h) => {
                  setHazardFilter(h);
                  setVisibleCount(24);
                }}
                onRiskChange={(r) => {
                  setRiskFilter(r);
                  setVisibleCount(24);
                }}
                onSortChange={setSortBy}
                onResetAll={resetFilters}
              />

              {filteredDirectory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredDirectory.slice(0, visibleCount).map((occ) => (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => openOccupation(occ.id)}
                      className="crisp-card rounded-2xl p-4 text-start flex items-start gap-3 cursor-pointer"
                    >
                      <SectorIcon sectorId={occ.sectorId} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#0B1221] truncate">{occ.title}</h3>
                          <span
                            className={`text-[11px] font-bold whitespace-nowrap shrink-0 ${
                              occ.riskLevel === 'high'
                                ? 'text-rose-700'
                                : occ.riskLevel === 'moderate'
                                  ? 'text-amber-700'
                                  : 'text-indigo-700'
                            }`}
                          >
                            {occ.riskLevel === 'high' ? 'High' : occ.riskLevel === 'moderate' ? 'Mod' : 'Elev'}
                          </span>
                        </div>
                        <p className="text-xs text-[#334155] mt-0.5 line-clamp-2">{occ.roleNote}</p>
                        <div className="text-[11px] font-mono font-medium text-[#475569] mt-1.5 tabular-nums">
                          {SECTOR_MAP[occ.sectorId]?.shortName || occ.sectorId} · ISCO {occ.iscoCode}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="crisp-card rounded-2xl p-8 text-center space-y-3">
                  <h3 className="text-base font-bold text-[#0B1221]">{t.noResultsTitle}</h3>
                  <p className="text-xs text-[#334155]">{t.noResultsDesc}</p>
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => handleGenerateCustomDossier(searchQuery)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#0F62FE] hover:bg-[#004EEB] rounded-xl cursor-pointer"
                    >
                      <Sparkles size={14} />
                      {t.generateCustomJob} “{searchQuery.trim()}”
                    </button>
                  )}
                </div>
              )}

              {filteredDirectory.length > visibleCount && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 36)}
                    className="px-6 py-2.5 text-xs font-bold text-[#0B1221] bg-white border border-slate-300 hover:border-blue-500 hover:text-[#0F62FE] rounded-xl shadow-xs cursor-pointer transition-colors"
                  >
                    {t.loadMore} ({filteredDirectory.length - visibleCount})
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* OCCUPATION HEALTH DOSSIER */}
        {view === 'dossier' && activeDossier && (
          <DossierView
            dossier={activeDossier}
            lang={lang}
            t={t}
            isSaved={savedIds.includes(activeDossier.id)}
            isTranslating={aiLoading}
            translateError={aiError}
            ownedGear={ownedGear}
            onBack={() => goTab('explore')}
            onToggleSave={() => setSavedIds(toggleSavedId(activeDossier.id))}
            onToggleGear={(gearId) => setOwnedGear(toggleOwnedGear(gearId))}
            onTranslateWithAI={handleTranslateActiveDossier}
          />
        )}

        {/* MOST TALKED / FORUMS / MEDIA & OFFICIAL PROOF */}
        {view === 'trending' && (
          <MostTalkedView
            onOpenDossier={openOccupation}
            onFilterHazard={(hazard) => {
              setView('explore');
              setTimeout(() => jumpToHazard(hazard), 80);
            }}
          />
        )}

        {/* SYMPTOM FINDER */}
        {view === 'symptoms' && <SymptomFinderView onOpenDossier={openOccupation} />}

        {/* PERSONAL RISK CHECK */}
        {view === 'risk_check' && (
          <RiskCheckView
            lang={lang}
            ownedGear={ownedGear}
            onOpenDossier={openOccupation}
            onToggleGear={(gearId) => setOwnedGear(toggleOwnedGear(gearId))}
          />
        )}

        {/* SAVED OFFLINE */}
        {view === 'saved' && (
          <div className="space-y-6 pb-10">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1221]">
                {t.navSaved}
              </h1>
              <p className="text-sm text-[#334155] mt-1">
                Quick offline access to your bookmarked occupations and cached prevention guides.
              </p>
            </div>

            {savedIds.length === 0 ? (
              <div className="crisp-card rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-medium text-[#1E293B]">No occupations saved yet.</p>
                <button
                  type="button"
                  onClick={() => goTab('explore')}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#0F62FE] hover:bg-[#004EEB] rounded-xl cursor-pointer"
                >
                  Explore 1,500+ Jobs
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {savedIds.length >= 2 && (
                  <div className="crisp-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-2.5">
                    <div className="relative">
                      <Search size={15} className="text-slate-500 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={savedSearch}
                        onChange={(e) => setSavedSearch(e.target.value)}
                        placeholder="Search saved jobs..."
                        className="w-full ps-9 pe-8 py-2 text-xs sm:text-sm text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                      />
                      {savedSearch && (
                        <button
                          type="button"
                          onClick={() => setSavedSearch('')}
                          aria-label="Clear saved search"
                          className="p-1 text-slate-500 hover:text-[#0B1221] absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                    <select
                      aria-label="Filter saved jobs by sector"
                      value={savedSector}
                      onChange={(e) => setSavedSector(e.target.value as SectorId | 'all')}
                      className="px-3 py-2 text-xs font-bold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 cursor-pointer"
                    >
                      <option value="all">All Sectors ({savedIds.length})</option>
                      {SECTORS.map((s) => (
                        <option key={s.id} value={s.id}>{s.shortName}</option>
                      ))}
                    </select>
                  </div>
                )}

                {filteredSavedItems.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredSavedItems.map((item) => (
                      <div key={item.id} className="crisp-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <SectorIcon sectorId={item.sectorId} size="md" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-sm font-bold text-[#0B1221] truncate">{item.title}</h3>
                              <span
                                className={`text-[11px] font-bold whitespace-nowrap shrink-0 ${
                                  item.riskLevel === 'high'
                                    ? 'text-rose-700'
                                    : item.riskLevel === 'moderate'
                                      ? 'text-amber-700'
                                      : 'text-indigo-700'
                                }`}
                              >
                                {item.riskLevel === 'high' ? 'High' : item.riskLevel === 'moderate' ? 'Mod' : 'Elev'}
                              </span>
                            </div>
                            <p className="text-xs text-[#334155] mt-1 line-clamp-2">{item.roleNote}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => setSavedIds(toggleSavedId(item.id))}
                            className="text-xs font-semibold text-[#475569] hover:text-rose-700 cursor-pointer"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => openOccupation(item.id)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0F62FE] hover:underline cursor-pointer"
                          >
                            Open <ArrowRight size={13} className="rtl:rotate-180" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="crisp-card rounded-2xl p-8 text-center space-y-2">
                    <p className="text-sm text-[#334155]">No saved jobs match those filters.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSavedSearch('');
                        setSavedSector('all');
                      }}
                      className="text-xs font-bold text-[#0F62FE] hover:underline cursor-pointer"
                    >
                      Reset saved filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* OPEN SOURCE / COMMUNITY HUB */}
        {view === 'community' && <CommunityHubView />}
      </main>

      {/* PURE WHITE FOOTER */}
      <footer className="px-4 sm:px-8 py-6 border-t border-slate-200 bg-white text-center space-y-1.5 pb-24 md:pb-8 no-print">
        <p className="max-w-3xl mx-auto text-xs font-medium text-[#1E293B] leading-relaxed">
          {t.disclaimer}
        </p>
        <p className="max-w-3xl mx-auto text-xs text-[#334155]">
          Privacy-first educational tool: no accounts, medical records, or personal health data (PHI) are stored on our servers. Do not enter personal identifiers into AI search.
        </p>
        <p className="text-xs font-semibold text-[#334155]">
          Career based diseases · MIT Open-Source License · Free for global worker health &amp; prevention
        </p>
      </footer>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 px-1 bg-white/95 backdrop-blur-xl border-t border-slate-200 flex items-center justify-between no-print"
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const active = view === item.id || (view === 'dossier' && item.id === 'explore');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 min-h-[44px] cursor-pointer px-0.5 ${
                active ? 'text-[#0F62FE]' : 'text-[#334155]'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-bold truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
