import { useState } from 'react';
import { BookOpen, Check, Copy, Download, FileJson, Globe, HeartHandshake, ShieldCheck, Trash2 } from 'lucide-react';
import { HAZARDS, SECTORS } from '../data/knowledgeBase';
import { ALL_OCCUPATIONS } from '../data/occupations';
import { SectorId } from '../types';
import { clearAllLocalData, downloadCsvFile, downloadJsonFile, getAllCachedDossiers } from '../utils/storage';

export function CommunityHubView() {
  const [title, setTitle] = useState('');
  const [sectorId, setSectorId] = useState<SectorId>('crafts');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [cleared, setCleared] = useState(false);

  const handleClearData = () => {
    clearAllLocalData();
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  const generatedIssue = JSON.stringify(
    {
      title: title || 'Example: Glass Bead Polisher',
      sectorId,
      roleNote: note || 'Describe the main daily posture, dust, heat, or repetitive strain trigger.',
      submittedVia: 'Career based diseases Open-Source Hub',
      license: 'MIT',
    },
    null,
    2
  );

  const handleCopyIssue = async () => {
    try {
      await navigator.clipboard.writeText(generatedIssue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const rows = ALL_OCCUPATIONS.map((o) => ({
      id: o.id,
      title: o.title,
      sector: o.sectorId,
      iscoCode: o.iscoCode,
      riskLevel: o.riskLevel,
      hazards: o.hazards.join('; '),
      bodyZones: o.bodyZones.join('; '),
      roleNote: o.roleNote,
    }));
    downloadCsvFile('career-based-diseases-occupations.csv', rows);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Open-Source Community &amp; Data Hub
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Career based diseases is free for humanity under the MIT License—built for workers, unions, clinics, NGOs, and occupational health researchers worldwide.
        </p>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Pre-Indexed Jobs', val: ALL_OCCUPATIONS.length.toLocaleString() },
          { label: 'Industry Sectors', val: SECTORS.length },
          { label: 'Hazard Vectors', val: HAZARDS.length },
          { label: 'Languages Supported', val: '10' },
        ].map((s) => (
          <div key={s.label} className="crisp-card rounded-2xl p-5">
            <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {s.val}
            </div>
            <div className="text-xs font-medium text-[#334155] mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Standards & Open Exports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="crisp-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[11px] bg-blue-600 flex items-center justify-center text-white">
              <BookOpen size={18} />
            </div>
            <h2 className="text-base font-bold text-slate-900">Reference Standards &amp; License</h2>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-600">
            <li className="pb-2 border-b border-slate-100">
              <strong className="text-slate-900">ILO ISCO-08 Taxonomy</strong> — International Standard Classification of Occupations codes across all 12 sectors.
            </li>
            <li className="pb-2 border-b border-slate-100">
              <strong className="text-slate-900">ILO List of Occupational Diseases (R194)</strong> — Dust, chemical, physical, and musculoskeletal disease guidance.
            </li>
            <li className="pb-2 border-b border-slate-100">
              <strong className="text-slate-900">NIOSH &amp; O*NET Ergonomics</strong> — Hierarchy of controls, PPE ratings (N95/P100/NRR), and micro-break recovery.
            </li>
            <li>
              <strong className="text-slate-900">MIT Open-Source License</strong> — Free to translate, fork, print posters for clinics, and embed in community health programs.
            </li>
          </ul>
        </div>

        <div className="crisp-card rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[11px] bg-emerald-600 flex items-center justify-center text-white">
                <Globe size={18} />
              </div>
              <h2 className="text-base font-bold text-slate-900">Open Dataset Export</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Download the complete {ALL_OCCUPATIONS.length.toLocaleString()}-occupation relational exposure catalog or your locally cached AI dossiers for NGO workshops, research, or offline printing.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => downloadJsonFile('career-based-diseases-occupations.json', ALL_OCCUPATIONS)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              <FileJson size={14} /> Full Catalog (JSON)
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <Download size={14} /> Full Catalog (CSV)
            </button>
            <button
              type="button"
              onClick={() => downloadJsonFile('career-based-diseases-cached-dossiers.json', getAllCachedDossiers())}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors cursor-pointer"
            >
              <Download size={14} /> Cached Dossiers
            </button>
          </div>
        </div>
      </div>

      {/* Privacy & HIPAA Readiness Notice */}
      <div className="crisp-card rounded-2xl p-6 sm:p-7 border-emerald-200 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5 max-w-3xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-[#0B1221]">
              Privacy &amp; HIPAA Scope Notice
            </h2>
            <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
              This app is a public educational prevention guide — <strong>no user accounts, medical records, names, or Protected Health Information (PHI)</strong> are collected or stored on any server. Bookmarks, owned gear, and cached guides stay strictly in your own browser. When using custom AI search or sharing guides, <strong>do not enter personal medical IDs, patient names, or contact details.</strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClearData}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {cleared ? <Check size={14} className="text-emerald-700" /> : <Trash2 size={14} />}
          {cleared ? 'Local Data Cleared' : 'Clear Local Browser Data'}
        </button>
      </div>

      {/* Contribute / Suggest Missing Job */}
      <div className="crisp-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[11px] bg-indigo-600 flex items-center justify-center text-white">
            <HeartHandshake size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Contribute or Suggest a Missing Job</h2>
            <p className="text-xs text-slate-500">Formats a clean JSON snippet ready to paste into a GitHub Pull Request or Issue.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label htmlFor="contrib-title" className="block text-xs font-medium text-slate-700 mb-1">Occupation Title</label>
              <input
                id="contrib-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Bangle Polisher, Crane Rigger..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div>
              <label htmlFor="contrib-sector" className="block text-xs font-medium text-slate-700 mb-1">Industry Sector</label>
              <select
                id="contrib-sector"
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value as SectorId)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="contrib-note" className="block text-xs font-medium text-slate-700 mb-1">Key Hazard / Daily Trigger</label>
              <textarea
                id="contrib-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What dust, heat, posture, noise, or repetitive motion affects this worker?"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
              />
            </div>
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-[#334155]">Generated Contribution Payload</span>
              <button
                type="button"
                onClick={handleCopyIssue}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-800 cursor-pointer"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied!' : 'Copy JSON'}
              </button>
            </div>
            <pre className="flex-1 max-w-full p-4 rounded-2xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
              {generatedIssue}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
