import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { UIStrings } from '../i18n/translations';

interface BreakTimerProps {
  t: UIStrings;
}

const PRESETS = [
  { id: 'eye', label: '20-20-20 Eye', seconds: 20 * 60, action: 'Look 20 ft away for 20 sec' },
  { id: 'posture', label: '45-Min Posture', seconds: 45 * 60, action: 'Stand & arch lower back 3 times' },
  { id: 'water', label: '60-Min Hydration', seconds: 60 * 60, action: 'Drink 200 ml water & pump ankles' },
];

export function BreakTimer({ t }: BreakTimerProps) {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
  const [remaining, setRemaining] = useState(preset.seconds);
  const [running, setRunning] = useState(false);
  const [doneBanner, setDoneBanner] = useState(false);

  useEffect(() => {
    setRemaining(preset.seconds);
    setRunning(false);
    setDoneBanner(false);
  }, [preset.seconds, presetId]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setDoneBanner(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const progress = ((preset.seconds - remaining) / preset.seconds) * 100;

  return (
    <div className="crisp-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white ${running ? 'animate-breathe' : ''}`}>
            <Timer size={17} />
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-[#0B1221]">{t.breakTimer}</h4>
            <p className="text-xs font-medium text-[#334155]">{preset.action}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-xl">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPresetId(p.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                presetId === p.id
                  ? 'bg-[#0F62FE] text-white shadow-xs'
                  : 'text-[#1E293B] hover:bg-blue-50 hover:text-[#0F62FE]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {mins}:{secs}
          </div>
          {doneBanner && (
            <p className="text-xs font-medium text-emerald-700 mt-1">
              Break time! {preset.action}.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (remaining === 0) setRemaining(preset.seconds);
              setDoneBanner(false);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {running ? <Pause size={14} /> : <Play size={14} />}
            {running ? t.pauseTimer : t.startTimer}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(preset.seconds);
              setDoneBanner(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw size={14} />
            {t.resetTimer}
          </button>
        </div>
      </div>

      <div className="mt-4 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
}
