import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { LANGUAGE_MAP } from '../i18n/translations';
import { LanguageCode, OccupationDossier } from '../types';

export type NaturalVoiceId = 'Kore' | 'Zephyr' | 'Charon' | 'Puck' | 'Fenrir';

const VOICE_OPTIONS: { id: NaturalVoiceId; label: string; tone: string }[] = [
  { id: 'Kore', label: 'Kore', tone: 'Warm & clear' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Soft & calm' },
  { id: 'Charon', label: 'Charon', tone: 'Deep & steady' },
  { id: 'Puck', label: 'Puck', tone: 'Friendly & bright' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Strong & crisp' },
];

const VOICE_STORAGE_KEY = 'cbd_voice_pref_v1';
const VALID_VOICE_IDS = new Set<string>(VOICE_OPTIONS.map((v) => v.id));

function readStoredVoice(): NaturalVoiceId {
  try {
    const val = window.localStorage.getItem(VOICE_STORAGE_KEY);
    if (val && VALID_VOICE_IDS.has(val)) return val as NaturalVoiceId;
  } catch {
    // ignore storage errors
  }
  return 'Kore';
}

function writeStoredVoice(voice: NaturalVoiceId) {
  try {
    window.localStorage.setItem(VOICE_STORAGE_KEY, voice);
  } catch {
    // ignore storage errors
  }
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function buildNaturalScript(dossier: OccupationDossier): string {
  const parts: string[] = [];
  parts.push(`${dossier.title}. ${dossier.summary}`);

  const topDiseases = dossier.diseases.slice(0, 3);
  if (topDiseases.length > 0) {
    const diseaseLines = topDiseases.map((d) => {
      const prec = d.precautions?.[0] ? ` To help prevent it: ${d.precautions[0]}` : '';
      return `${d.everydayName}. ${d.whyItHappens}${prec}`;
    });
    parts.push(diseaseLines.join(' '));
  }

  const topHabits = dossier.microHabits.slice(0, 2);
  if (topHabits.length > 0) {
    const habitLines = topHabits.map((h) => `${h.title}: ${h.instruction}`);
    parts.push(`Daily preventive habits. ${habitLines.join(' ')}`);
  }

  const joined = parts.join(' ').replace(/\s+/g, ' ').trim();
  if (joined.length <= 1550) return joined;

  // Trim cleanly at the last sentence boundary before 1550 chars.
  const sliced = joined.slice(0, 1550);
  const lastBoundary = Math.max(sliced.lastIndexOf('. '), sliced.lastIndexOf('। '), sliced.lastIndexOf('! '));
  return lastBoundary > 400 ? sliced.slice(0, lastBoundary + 1) : sliced;
}

export function useNaturalVoice(dossier: OccupationDossier) {
  const [voice, setVoiceState] = useState<NaturalVoiceId>(() =>
    typeof window !== 'undefined' ? readStoredVoice() : 'Kore'
  );
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [deviceSpeaking, setDeviceSpeaking] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  const scriptText = useMemo(() => buildNaturalScript(dossier), [dossier]);
  // Match TTS locale to the actual language of the dossier text being narrated.
  const textLangCode: LanguageCode = dossier.languageCode || 'en';
  const textLangMeta = LANGUAGE_MAP[textLangCode] || LANGUAGE_MAP.en;
  const cacheKey = `${dossier.id}|${textLangCode}|${voice}`;

  const stopDeviceFallback = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setDeviceSpeaking(false);
  }, []);

  const stopAudio = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    stopDeviceFallback();
    setCurrentTime(0);
    setStatus('idle');
  }, [stopDeviceFallback]);

  useEffect(() => {
    stopAudio();
    setError(null);
    setDuration(0);
  }, [dossier.id, textLangCode, voice, stopAudio]);

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const ensureAudioElement = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const el = new Audio();
    el.preload = 'auto';
    el.addEventListener('timeupdate', () => {
      setCurrentTime(el.currentTime || 0);
    });
    el.addEventListener('loadedmetadata', () => {
      setDuration(el.duration || 0);
    });
    el.addEventListener('ended', () => {
      setStatus('idle');
      setCurrentTime(0);
    });
    el.addEventListener('error', () => {
      setStatus('idle');
      setError('Unable to play the generated audio clip. Please try again.');
    });
    audioRef.current = el;
    return el;
  }, []);

  const playBlobUrl = useCallback(
    async (blobUrl: string) => {
      stopDeviceFallback();
      const el = ensureAudioElement();
      if (el.src !== blobUrl) {
        el.src = blobUrl;
        el.currentTime = 0;
      }
      await el.play();
      setStatus('playing');
    },
    [ensureAudioElement, stopDeviceFallback]
  );

  const togglePlay = useCallback(async () => {
    if (deviceSpeaking) {
      stopDeviceFallback();
      return;
    }

    if (status === 'loading') {
      stopAudio();
      return;
    }

    if (status === 'playing' && audioRef.current) {
      audioRef.current.pause();
      setStatus('paused');
      return;
    }

    if (status === 'paused' && audioRef.current && audioRef.current.src) {
      try {
        await audioRef.current.play();
        setStatus('playing');
      } catch {
        setError('Playback was blocked by the browser. Tap Listen again.');
        setStatus('idle');
      }
      return;
    }

    setError(null);
    const cachedUrl = blobCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      try {
        await playBlobUrl(cachedUrl);
      } catch {
        setError('Playback was blocked by the browser. Tap Listen again.');
        setStatus('idle');
      }
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('loading');

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: scriptText,
          languageCode: textLangCode,
          voice,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!response.ok || !payload.audioBase64) {
        throw new Error(payload.error || 'Unable to generate natural voice audio right now.');
      }

      if (controller.signal.aborted) return;

      const blobUrl = base64ToBlobUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      blobCacheRef.current.set(cacheKey, blobUrl);
      await playBlobUrl(blobUrl);
    } catch (err: unknown) {
      if (controller.signal.aborted) return;
      const msg = err instanceof Error ? err.message : 'Unable to generate natural voice audio.';
      setError(msg);
      setStatus('idle');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, [cacheKey, deviceSpeaking, playBlobUrl, scriptText, status, stopAudio, stopDeviceFallback, textLangCode, voice]);

  const seek = useCallback((nextTime: number) => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(nextTime)) return;
    el.currentTime = Math.max(0, Math.min(nextTime, el.duration || 0));
    setCurrentTime(el.currentTime);
  }, []);

  const setVoice = useCallback((next: NaturalVoiceId) => {
    writeStoredVoice(next);
    setVoiceState(next);
  }, []);

  const playDeviceFallback = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopAudio();
    const utterance = new SpeechSynthesisUtterance(scriptText);
    utterance.lang = textLangMeta.speechLocale;
    utterance.rate = 0.94;
    utterance.onend = () => setDeviceSpeaking(false);
    utterance.onerror = () => setDeviceSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setDeviceSpeaking(true);
  }, [scriptText, stopAudio, textLangMeta.speechLocale]);

  const canUseDeviceVoice = typeof window !== 'undefined' && 'speechSynthesis' in window;

  return {
    voice,
    setVoice,
    status,
    error,
    currentTime,
    duration,
    deviceSpeaking,
    textLangMeta,
    togglePlay,
    stopAudio,
    seek,
    playDeviceFallback,
    canUseDeviceVoice,
  };
}

export function NaturalVoiceButton({
  voiceState,
  listenLabel,
  stopLabel,
}: {
  voiceState: ReturnType<typeof useNaturalVoice>;
  listenLabel: string;
  stopLabel: string;
}) {
  const { status, deviceSpeaking, textLangMeta, togglePlay } = voiceState;
  const isBusy = status === 'loading';
  const isPlaying = status === 'playing' || deviceSpeaking;

  return (
    <button
      type="button"
      onClick={togglePlay}
      className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
        isPlaying
          ? 'bg-rose-600 text-white hover:bg-rose-700'
          : status === 'paused'
            ? 'bg-indigo-600 text-white hover:bg-indigo-700'
            : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {isBusy ? (
        <Loader2 size={14} className="animate-spin" />
      ) : isPlaying ? (
        <Pause size={14} />
      ) : status === 'paused' ? (
        <Play size={14} />
      ) : (
        <Volume2 size={14} />
      )}
      {isBusy
        ? 'Preparing natural voice...'
        : deviceSpeaking
          ? stopLabel
          : isPlaying
            ? 'Pause Audio'
            : status === 'paused'
              ? 'Resume Audio'
              : `${listenLabel} (${textLangMeta.nativeName})`}
    </button>
  );
}

export function NaturalVoiceBar({
  voiceState,
}: {
  voiceState: ReturnType<typeof useNaturalVoice>;
}) {
  const {
    voice,
    setVoice,
    status,
    error,
    currentTime,
    duration,
    deviceSpeaking,
    textLangMeta,
    togglePlay,
    stopAudio,
    seek,
    playDeviceFallback,
    canUseDeviceVoice,
  } = voiceState;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const showPlayerBar = status !== 'idle' || deviceSpeaking || Boolean(error);

  if (!showPlayerBar) return null;

  return (
    <div className="mt-4 no-print space-y-2">
      {(status !== 'idle' || deviceSpeaking) && (
        <div className="p-3.5 rounded-2xl bg-blue-50/90 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={togglePlay}
              disabled={status === 'loading'}
              aria-label={status === 'playing' || deviceSpeaking ? 'Pause narration' : 'Play narration'}
              className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {status === 'loading' ? (
                <Loader2 size={15} className="animate-spin" />
              ) : status === 'playing' || deviceSpeaking ? (
                <Pause size={15} />
              ) : (
                <Play size={15} />
              )}
            </button>
            <button
              type="button"
              onClick={stopAudio}
              aria-label="Stop narration"
              className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 text-[#0B1221] border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Square size={13} />
            </button>
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#0B1221]">
                {status === 'loading'
                  ? `Generating natural ${voice} voice (${textLangMeta.nativeName})...`
                  : deviceSpeaking
                    ? `Playing device voice (${textLangMeta.nativeName})`
                    : `Natural Voice · ${voice} (${textLangMeta.nativeName})`}
              </span>
              {!deviceSpeaking && duration > 0 && (
                <span className="font-mono text-[11px] text-[#334155] tabular-nums">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              )}
            </div>

            {!deviceSpeaking && status !== 'loading' && (
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={currentTime}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Audio playback progress"
                className="w-full h-1.5 rounded-full accent-blue-600 cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #2563EB ${progressPct}%, #DBEAFE ${progressPct}%)`,
                }}
              />
            )}
          </div>

          {!deviceSpeaking && (
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="natural-voice-select" className="text-[11px] font-semibold text-[#334155]">
                Voice
              </label>
              <select
                id="natural-voice-select"
                value={voice}
                onChange={(e) => setVoice(e.target.value as NaturalVoiceId)}
                className="px-2.5 py-1.5 text-xs font-semibold text-[#0B1221] bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
              >
                {VOICE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} · {opt.tone}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <span>{error}</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-lg cursor-pointer"
            >
              <RotateCcw size={11} />
              Retry
            </button>
            {canUseDeviceVoice && (
              <button
                type="button"
                onClick={playDeviceFallback}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-amber-200/80 text-amber-950 hover:bg-amber-300/80 rounded-lg cursor-pointer"
              >
                Use offline device voice
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
