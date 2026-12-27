import { BODY_ZONES } from '../data/knowledgeBase';
import { BodyZoneId } from '../types';

interface BodyRiskMapProps {
  activeZones: BodyZoneId[];
  selectedZone: BodyZoneId | 'all';
  onSelectZone: (zone: BodyZoneId | 'all') => void;
  title: string;
  hint: string;
  allLabel: string;
}

const ZONE_HOTSPOTS: {
  id: BodyZoneId;
  cx: number;
  cy: number;
  r: number;
  side?: 'both' | 'center';
}[] = [
  { id: 'mental_sleep', cx: 110, cy: 26, r: 10 },
  { id: 'head_eyes', cx: 110, cy: 42, r: 9 },
  { id: 'ears', cx: 131, cy: 42, r: 7 },
  { id: 'neck', cx: 110, cy: 64, r: 10 },
  { id: 'shoulders', cx: 74, cy: 84, r: 11 },
  { id: 'lungs', cx: 110, cy: 106, r: 16 },
  { id: 'heart_circulation', cx: 122, cy: 124, r: 10 },
  { id: 'spine_back', cx: 110, cy: 156, r: 16 },
  { id: 'wrists_hands', cx: 48, cy: 184, r: 10 },
  { id: 'skin', cx: 166, cy: 164, r: 9 },
  { id: 'legs_knees', cx: 92, cy: 256, r: 13 },
];

export function BodyRiskMap({
  activeZones,
  selectedZone,
  onSelectZone,
  title,
  hint,
  allLabel,
}: BodyRiskMapProps) {
  const activeSet = new Set(activeZones);

  return (
    <div className="crisp-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#0B1221]">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{hint}</p>
        </div>
        {selectedZone !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectZone('all')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {allLabel}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-5 items-center">
        {/* Clean Anatomical SVG Silhouette */}
        <div className="flex justify-center">
          <svg
            viewBox="0 0 220 340"
            className="w-44 h-auto select-none"
            role="img"
            aria-label={title}
          >
            {/* Subtle base silhouette */}
            <g fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5">
              {/* Head */}
              <circle cx="110" cy="36" r="22" />
              {/* Neck */}
              <rect x="101" y="56" width="18" height="16" rx="6" />
              {/* Torso */}
              <path d="M72 78 C72 70 148 70 148 78 L154 110 L144 178 C144 186 76 186 76 178 L66 110 Z" />
              {/* Left Arm */}
              <path d="M72 80 L54 134 L44 186 C42 195 54 198 58 189 L70 138 L80 96 Z" />
              {/* Right Arm */}
              <path d="M148 80 L166 134 L176 186 C178 195 166 198 162 189 L150 138 L140 96 Z" />
              {/* Left Leg */}
              <path d="M79 180 L76 260 L78 320 C78 328 96 328 98 320 L102 258 L106 184 Z" />
              {/* Right Leg */}
              <path d="M114 184 L118 258 L122 320 C124 328 142 328 142 320 L144 260 L141 180 Z" />
            </g>

            {/* Spine guideline */}
            <line
              x1="110"
              y1="62"
              x2="110"
              y2="176"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="3 4"
            />

            {/* Interactive bilateral visual mirrors for wrists, shoulders, legs, ears */}
            {(
              [
                { id: 'shoulders' as BodyZoneId, cx: 146, cy: 84, r: 10, color: '#2563EB' },
                { id: 'wrists_hands' as BodyZoneId, cx: 172, cy: 184, r: 9, color: '#EC4899' },
                { id: 'legs_knees' as BodyZoneId, cx: 128, cy: 256, r: 12, color: '#F59E0B' },
                { id: 'ears' as BodyZoneId, cx: 89, cy: 42, r: 6, color: '#8B5CF6' },
              ] as const
            ).map((mirror) => {
              if (!activeSet.has(mirror.id)) return null;
              const isSelected = selectedZone === mirror.id;
              return (
                <circle
                  key={`${mirror.id}-mirror`}
                  cx={mirror.cx}
                  cy={mirror.cy}
                  r={isSelected ? mirror.r + 4 : mirror.r}
                  fill={mirror.color}
                  opacity={isSelected ? 0.42 : 0.24}
                  className="cursor-pointer"
                  onClick={() => onSelectZone(isSelected ? 'all' : mirror.id)}
                />
              );
            })}

            {/* Interactive Zone Hotspots */}
            {ZONE_HOTSPOTS.map((spot) => {
              const meta = BODY_ZONES.find((z) => z.id === spot.id);
              const isAffected = activeSet.has(spot.id);
              const isSelected = selectedZone === spot.id;
              if (!isAffected && !isSelected) return null;

              return (
                <g
                  key={spot.id}
                  onClick={() => onSelectZone(isSelected ? 'all' : spot.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={spot.cx}
                    cy={spot.cy}
                    r={isSelected ? spot.r + 5 : spot.r + 2}
                    fill={meta?.color || '#6366F1'}
                    opacity={isSelected ? 0.35 : 0.22}
                  />
                  <circle
                    cx={spot.cx}
                    cy={spot.cy}
                    r={Math.max(5.5, spot.r - 3)}
                    fill={meta?.color || '#6366F1'}
                    stroke="#ffffff"
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <title>{meta?.label}</title>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Clickable Zone Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectZone('all')}
            className={`px-3 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedZone === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {allLabel}
          </button>

          {BODY_ZONES.filter((z) => activeSet.has(z.id)).map((zone) => {
            const isSelected = selectedZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectZone(isSelected ? 'all' : zone.id)}
                className={`px-3 py-2 text-xs font-medium rounded-xl transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200/80 hover:border-slate-300'
                }`}
                style={isSelected ? { backgroundColor: zone.color } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? '#ffffff' : zone.color }}
                  aria-hidden="true"
                />
                {zone.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
