import { HazardId, SectorId } from '../types';

export interface RealPhotoAsset {
  src: string;
  alt: string;
  label: string;
  hazard: HazardId;
  caption: string;
}

export const REAL_PHOTOS: Record<
  'desk' | 'construction' | 'healthcare' | 'transport' | 'lifting' | 'crafts',
  RealPhotoAsset
> = {
  desk: {
    src: '/src/assets/images/photo_desk_ergonomics_1798395663793.jpg',
    alt: 'Software engineer seated upright at a bright sunlit ergonomic desk with eye-level monitor',
    label: 'Sitting & Desk Work',
    hazard: 'sitting',
    caption: 'Eye-level screen, neutral wrists & lumbar support prevent L3–L5 disc bulge.',
  },
  construction: {
    src: '/src/assets/images/photo_construction_safety_1798395664095.jpg',
    alt: 'Construction mason wearing a white helmet, safety glasses, and fitted N95 dust respirator mask',
    label: 'Dust, Silica & Fumes',
    hazard: 'dust_fumes',
    caption: 'A properly sealed N95/P100 mask blocks invisible silica dust that scars lungs.',
  },
  healthcare: {
    src: '/src/assets/images/photo_healthcare_nurse_1798395663149.jpg',
    alt: 'Registered nurse smiling in teal scrubs inside a bright sunlit white hospital corridor',
    label: 'Long Standing Shifts',
    hazard: 'standing',
    caption: 'Compression socks and cushioned footwear cut leg vein swelling & heel pain.',
  },
  transport: {
    src: '/src/assets/images/photo_transport_driver_1798395665277.jpg',
    alt: 'Commercial driver seated upright with lumbar cushion inside a clean sunlit truck cabin',
    label: 'Driving & Vibration',
    hazard: 'vibration',
    caption: 'Lumbar wedges and hourly 2-minute walks protect lower discs from road shock.',
  },
  lifting: {
    src: '/src/assets/images/photo_lifting_posture_1798395665199.jpg',
    alt: 'Warehouse worker bending knees with straight spine to lift a box close to the chest',
    label: 'Heavy Lifting Safety',
    hazard: 'heavy_lifting',
    caption: 'Bent knees, braced core, load close to belly—never twist while lifting.',
  },
  crafts: {
    src: '/src/assets/images/photo_tailor_craft_1798395664052.jpg',
    alt: 'Tailor working at a bright sunlit sewing station with upright chair posture',
    label: 'Repetitive Hands & Neck',
    hazard: 'repetitive_hands',
    caption: 'Raising work height & shaking hands open every 40 min relieves wrist nerves.',
  },
};

export const SECTOR_PHOTO_MAP: Partial<Record<SectorId, RealPhotoAsset>> = {
  tech: REAL_PHOTOS.desk,
  construction: REAL_PHOTOS.construction,
  healthcare: REAL_PHOTOS.healthcare,
  transport: REAL_PHOTOS.transport,
  manufacturing: REAL_PHOTOS.lifting,
  crafts: REAL_PHOTOS.crafts,
  retail: REAL_PHOTOS.healthcare,
  education: REAL_PHOTOS.desk,
  agriculture: REAL_PHOTOS.lifting,
  culinary: REAL_PHOTOS.healthcare,
  cleaning: REAL_PHOTOS.construction,
  emergency: REAL_PHOTOS.transport,
};

export const POPULAR_GUIDE_PHOTO_BY_ID: Record<string, RealPhotoAsset> = {
  'software-engineer': REAL_PHOTOS.desk,
  'brick-mason': REAL_PHOTOS.construction,
  'registered-nurse': REAL_PHOTOS.healthcare,
  'auto-rickshaw-driver': REAL_PHOTOS.transport,
  tailor: REAL_PHOTOS.crafts,
  'primary-school-teacher': REAL_PHOTOS.desk,
};
