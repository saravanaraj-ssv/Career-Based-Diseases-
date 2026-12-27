import {
  Factory,
  GraduationCap,
  HardHat,
  HeartPulse,
  Laptop,
  Scissors,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sprout,
  Truck,
  Utensils,
} from 'lucide-react';
import { SECTOR_MAP } from '../data/knowledgeBase';
import { SectorId } from '../types';

interface SectorIconProps {
  sectorId: SectorId;
  size?: 'sm' | 'md' | 'lg';
}

export function SectorIcon({ sectorId, size = 'md' }: SectorIconProps) {
  const sector = SECTOR_MAP[sectorId] || SECTOR_MAP.tech;
  const dims =
    size === 'sm'
      ? 'w-7 h-7 rounded-[9px]'
      : size === 'lg'
        ? 'w-12 h-12 rounded-[14px]'
        : 'w-9 h-9 rounded-[11px]';
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 22 : 18;

  const renderGlyph = () => {
    const props = { size: iconSize, strokeWidth: 2, color: '#ffffff' };
    switch (sector.iconKey) {
      case 'laptop':
        return <Laptop {...props} />;
      case 'heart-pulse':
        return <HeartPulse {...props} />;
      case 'hard-hat':
        return <HardHat {...props} />;
      case 'truck':
        return <Truck {...props} />;
      case 'sprout':
        return <Sprout {...props} />;
      case 'factory':
        return <Factory {...props} />;
      case 'shopping-bag':
        return <ShoppingBag {...props} />;
      case 'graduation-cap':
        return <GraduationCap {...props} />;
      case 'utensils':
        return <Utensils {...props} />;
      case 'scissors':
        return <Scissors {...props} />;
      case 'sparkles':
        return <Sparkles {...props} />;
      case 'shield-alert':
        return <ShieldAlert {...props} />;
      default:
        return <Laptop {...props} />;
    }
  };

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center shadow-sm`}
      style={{ backgroundColor: sector.accentHex }}
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
}
