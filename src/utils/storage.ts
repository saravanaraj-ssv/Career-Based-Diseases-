import { LanguageCode, OccupationDossier } from '../types';

const DOSSIER_CACHE_PREFIX = 'workwell_dossier_v1_';
const SAVED_KEY = 'workwell_saved_ids_v1';
const GEAR_KEY = 'workwell_owned_gear_v1';
const LANG_KEY = 'workwell_lang_v1';

export function getCachedDossier(id: string, lang: LanguageCode): OccupationDossier | null {
  try {
    const raw = localStorage.getItem(`${DOSSIER_CACHE_PREFIX}${id}_${lang}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OccupationDossier;
    if (Array.isArray(parsed.diseases)) {
      parsed.diseases = parsed.diseases.map((d) => ({
        ...d,
        precautions: Array.isArray(d.precautions) ? d.precautions : [],
        warningSigns: Array.isArray(d.warningSigns) ? d.warningSigns : [],
        recommendedGear: Array.isArray(d.recommendedGear) ? d.recommendedGear : [],
      }));
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setCachedDossier(dossier: OccupationDossier): void {
  try {
    localStorage.setItem(
      `${DOSSIER_CACHE_PREFIX}${dossier.id}_${dossier.languageCode}`,
      JSON.stringify(dossier)
    );
  } catch {
    // Ignore quota overflow silently
  }
}

const VALID_LANG_CODES = new Set<LanguageCode>([
  'en', 'ta', 'te', 'hi', 'es', 'fr', 'ar', 'pt', 'bn', 'mr',
]);

export function getAllCachedDossiers(): OccupationDossier[] {
  const list: OccupationDossier[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DOSSIER_CACHE_PREFIX)) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) continue;
          const parsed = JSON.parse(raw) as unknown;
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            list.push(parsed as OccupationDossier);
          }
        } catch {
          // Skip corrupted entry instead of failing entire export
        }
      }
    }
  } catch {
    return [];
  }
  return list;
}

export function getSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return ['software-engineer', 'brick-mason'];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return ['software-engineer', 'brick-mason'];
    return parsed.filter((x): x is string => typeof x === 'string' && x.length <= 120);
  } catch {
    return ['software-engineer', 'brick-mason'];
  }
}

export function toggleSavedId(id: string): string[] {
  const current = getSavedIds();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [id, ...current];
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function getOwnedGear(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(GEAR_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'boolean' && k.length <= 140) clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

export function toggleOwnedGear(gearId: string): Record<string, boolean> {
  const current = getOwnedGear();
  const next = { ...current, [gearId]: !current[gearId] };
  try {
    localStorage.setItem(GEAR_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function getStoredLang(): LanguageCode {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw && VALID_LANG_CODES.has(raw as LanguageCode)) {
      return raw as LanguageCode;
    }
  } catch {
    // Ignore
  }
  return 'en';
}

export function setStoredLang(code: LanguageCode): void {
  if (!VALID_LANG_CODES.has(code)) return;
  try {
    localStorage.setItem(LANG_KEY, code);
  } catch {
    // Ignore
  }
}

export function clearAllLocalData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (
        k &&
        (k.startsWith(DOSSIER_CACHE_PREFIX) || k === SAVED_KEY || k === GEAR_KEY || k === LANG_KEY)
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}

export function slugifyJobTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 64) || 'custom-job';
}

function sanitizeFilename(name: string, fallback: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-').slice(0, 100);
  return cleaned || fallback;
}

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const trimmed = raw.trimStart();
  const safe =
    /^[=+\-@\t\r]/.test(trimmed) || /^[\t\r]/.test(raw)
      ? `'${raw}`
      : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = sanitizeFilename(filename, 'career-based-diseases-export.json');
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsvFile(filename: string, rows: Record<string, string | number>[]): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = sanitizeFilename(filename, 'career-based-diseases-export.csv');
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
