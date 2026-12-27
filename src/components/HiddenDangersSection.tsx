import {
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { REAL_PHOTOS, RealPhotoAsset } from '../data/mediaAssets';
import { HazardId } from '../types';

interface HiddenDangerCard {
  id: HazardId;
  title: string;
  shockFact: string;
  diseases: string;
  precaution: string;
  buyThis: string;
  photo: RealPhotoAsset;
  accent: string;
}

const HIDDEN_DANGERS: HiddenDangerCard[] = [
  {
    id: 'sitting',
    title: 'Sitting 7+ Hours',
    shockFact: 'Slouched sitting puts 2–3× more pressure on your L3–L5 spinal discs than standing upright and slows deep leg blood flow.',
    diseases: 'Lumbar Disc Bulge · Sciatica · DVT Leg Clot Risk · Neck Wear',
    precaution: 'Stand and arch backward gently every 45 min. Pump ankles 15 times every 30 min.',
    buyThis: 'Lumbar cushion · Footrest · Laptop stand',
    photo: REAL_PHOTOS.desk,
    accent: '#2563EB',
  },
  {
    id: 'standing',
    title: 'Standing All Day',
    shockFact: 'Standing still on hard floors lets gravity pool blood in leg veins, stretching valves permanently and crushing heel arches.',
    diseases: 'Varicose Veins · Plantar Fasciitis · Knee Wear',
    precaution: 'Shift weight & rise onto tiptoes every 30 min. Elevate ankles for 10 min after work.',
    buyThis: 'Compression socks (15–20 mmHg) · Gel insoles · Anti-fatigue mat',
    photo: REAL_PHOTOS.healthcare,
    accent: '#0D9488',
  },
  {
    id: 'heavy_lifting',
    title: 'Bending & Heavy Lifting',
    shockFact: 'Twisting while lifting just 15 kg with a rounded back multiplies shearing force on lower spine discs to over 150 kg.',
    diseases: 'Slipped Disc (L4–L5 / L5–S1) · Rotator Cuff Tear · Knee Arthritis',
    precaution: 'Hug the load close to your belly, bend knees (not waist), and turn your whole feet.',
    buyThis: 'Rolling trolley · Gel knee pads · Support footwear',
    photo: REAL_PHOTOS.lifting,
    accent: '#E11D48',
  },
  {
    id: 'dust_fumes',
    title: 'Dust, Smoke & Chemicals',
    shockFact: 'Invisible silica, stone, flour, or welding dust bypasses nose hairs and scars delicate air sacs permanently. Thin cloth does not block it.',
    diseases: 'Silicosis · Occupational Asthma · Brown Lung · COPD',
    precaution: 'Mist surfaces with water before cutting or sweeping. Turn on cross-ventilation.',
    buyThis: 'N95 / FFP2 mask · Elastomeric P100 respirator',
    photo: REAL_PHOTOS.construction,
    accent: '#D97706',
  },
  {
    id: 'vibration',
    title: 'Driving & Road Vibration',
    shockFact: 'Long hours absorbing engine and road shock dehydrate spinal discs faster while static feet reduce calf blood flow.',
    diseases: 'Lower Back Disc Bulge · Sciatica · Hearing Strain · Neck Wear',
    precaution: 'Set seat backrest near 100° with lumbar support and walk 2 min every fuel stop.',
    buyThis: 'Car lumbar wedge · Cushioned seat pad · Driving sunglasses',
    photo: REAL_PHOTOS.transport,
    accent: '#4F46E5',
  },
  {
    id: 'repetitive_hands',
    title: 'Repetitive Hands & Neck',
    shockFact: 'Repeating pinches swells the narrow wrist tunnel squeezing the median nerve while forward head tilt adds up to 27 kg on neck discs.',
    diseases: 'Carpal Tunnel · Tennis Elbow · Forward Neck · Thumb Pain',
    precaution: 'Raise work height, loosen grip force, and shake hands open every 40 min.',
    buyThis: 'Vertical mouse · Wrist splint · Adjustable task chair',
    photo: REAL_PHOTOS.crafts,
    accent: '#0284C7',
  },
];

interface HiddenDangersSectionProps {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  onSelectHazard: (hazard: HazardId) => void;
}

export function HiddenDangersSection({
  title = 'What Most People Don’t Know About Daily Work',
  subtitle = 'Simple habits like sitting, standing, bending, or breathing dust damage the body silently for years before pain starts.',
  ctaLabel = 'See all jobs affected',
  onSelectHazard,
}: HiddenDangersSectionProps) {
  return (
    <section className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1221]">
          {title}
        </h2>
        <p className="text-sm text-[#334155] max-w-2xl">
          {subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {HIDDEN_DANGERS.map((d) => (
          <article
            key={d.id}
            className="crisp-card rounded-2xl overflow-hidden flex flex-col justify-between group"
          >
            <div>
              {/* Real documentary photograph */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                <img
                  src={d.photo.src}
                  alt={d.photo.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <h3 className="absolute bottom-3.5 start-4 end-4 font-display text-base sm:text-lg font-extrabold text-white leading-tight drop-shadow-sm">
                  {d.title}
                </h3>
              </div>

              <div className="p-5 space-y-3">
                <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                  {d.shockFact}
                </p>

                <div className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200/70 rounded-xl px-3 py-2 leading-snug">
                  Risks: {d.diseases}
                </div>

                <div className="space-y-2 pt-1 text-xs text-[#1E293B]">
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong className="text-[#0B1221]">Precaution:</strong> {d.precaution}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShoppingBag size={15} className="text-blue-600 shrink-0 mt-0.5" />
                    <span><strong className="text-[#0B1221]">Buy:</strong> {d.buyThis}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                type="button"
                onClick={() => onSelectHazard(d.id)}
                className="w-full py-2.5 px-4 text-xs font-bold text-white rounded-xl flex items-center justify-center gap-1.5 transition-opacity hover:opacity-92 cursor-pointer"
                style={{ backgroundColor: d.accent }}
              >
                {ctaLabel}
                <ArrowRight size={13} className="rtl:rotate-180" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
