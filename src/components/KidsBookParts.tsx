import React, { memo } from 'react';
import { ShelfStyle } from '../types';

export type KidsBookMotif = 'star' | 'planet' | 'leaf' | 'bolt' | 'paw' | 'diamond';

export interface KidsBookFinish {
  motif: KidsBookMotif;
  spineBackground: string;
  flatBackground: string;
  coverBackground: string;
  spineEdgeBorder: string;
  titleColor: string;
  titleShadow: string;
  percentColor: string;
  accentColor: string;
  ribbonGradient: string;
  iconFill: string;
  iconStroke: string;
}

const hashBookId = (id: string): number => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const TREEHOUSE_PALETTES: KidsBookFinish[] = [
  {
    motif: 'leaf',
    spineBackground: 'linear-gradient(90deg, #14532d 0%, #22c55e 38%, #15803d 100%)',
    flatBackground: 'linear-gradient(180deg, #22c55e 0%, #15803d 100%)',
    coverBackground: 'linear-gradient(135deg, #22c55e 0%, #166534 100%)',
    spineEdgeBorder: 'rgba(254, 243, 199, 0.7)',
    titleColor: '#fefce8',
    titleShadow: '0 1px 2px rgba(20,83,45,0.85)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #f59e0b 0%, #b45309 100%)',
    iconFill: '#fef08a',
    iconStroke: '#14532d',
  },
  {
    motif: 'paw',
    spineBackground: 'linear-gradient(90deg, #9a3412 0%, #f97316 38%, #c2410c 100%)',
    flatBackground: 'linear-gradient(180deg, #fb923c 0%, #c2410c 100%)',
    coverBackground: 'linear-gradient(135deg, #fb923c 0%, #9a3412 100%)',
    spineEdgeBorder: 'rgba(254, 243, 199, 0.7)',
    titleColor: '#fffbeb',
    titleShadow: '0 1px 2px rgba(124,45,18,0.85)',
    percentColor: '#fef08a',
    accentColor: '#fde68a',
    ribbonGradient: 'linear-gradient(180deg, #22c55e 0%, #15803d 100%)',
    iconFill: '#fffbeb',
    iconStroke: '#9a3412',
  },
  {
    motif: 'star',
    spineBackground: 'linear-gradient(90deg, #0f766e 0%, #2dd4bf 38%, #0d9488 100%)',
    flatBackground: 'linear-gradient(180deg, #2dd4bf 0%, #0f766e 100%)',
    coverBackground: 'linear-gradient(135deg, #2dd4bf 0%, #115e59 100%)',
    spineEdgeBorder: 'rgba(254, 249, 195, 0.75)',
    titleColor: '#ffffff',
    titleShadow: '0 1px 2px rgba(17,94,89,0.85)',
    percentColor: '#fef08a',
    accentColor: '#fef08a',
    ribbonGradient: 'linear-gradient(180deg, #f97316 0%, #c2410c 100%)',
    iconFill: '#fef08a',
    iconStroke: '#0f766e',
  },
  {
    motif: 'diamond',
    spineBackground: 'linear-gradient(90deg, #b45309 0%, #fbbf24 38%, #d97706 100%)',
    flatBackground: 'linear-gradient(180deg, #fcd34d 0%, #d97706 100%)',
    coverBackground: 'linear-gradient(135deg, #fcd34d 0%, #b45309 100%)',
    spineEdgeBorder: 'rgba(255, 251, 235, 0.8)',
    titleColor: '#451a03',
    titleShadow: '0 1px 0 rgba(255,255,255,0.45)',
    percentColor: '#78350f',
    accentColor: '#78350f',
    ribbonGradient: 'linear-gradient(180deg, #ef4444 0%, #b91c1c 100%)',
    iconFill: '#fef3c7',
    iconStroke: '#78350f',
  },
];

const GALAXY_PALETTES: KidsBookFinish[] = [
  {
    motif: 'planet',
    spineBackground: 'linear-gradient(90deg, #1e1b4b 0%, #4338ca 38%, #312e81 100%)',
    flatBackground: 'linear-gradient(180deg, #4f46e5 0%, #1e1b4b 100%)',
    coverBackground: 'linear-gradient(135deg, #4338ca 0%, #0f172a 100%)',
    spineEdgeBorder: 'rgba(125, 211, 252, 0.65)',
    titleColor: '#e0f2fe',
    titleShadow: '0 1px 2px rgba(15,23,42,0.9)',
    percentColor: '#fde047',
    accentColor: '#38bdf8',
    ribbonGradient: 'linear-gradient(180deg, #fbbf24 0%, #b45309 100%)',
    iconFill: '#fde047',
    iconStroke: '#1e1b4b',
  },
  {
    motif: 'star',
    spineBackground: 'linear-gradient(90deg, #0c4a6e 0%, #0284c7 38%, #0369a1 100%)',
    flatBackground: 'linear-gradient(180deg, #38bdf8 0%, #0369a1 100%)',
    coverBackground: 'linear-gradient(135deg, #0284c7 0%, #082f49 100%)',
    spineEdgeBorder: 'rgba(254, 240, 138, 0.7)',
    titleColor: '#ffffff',
    titleShadow: '0 1px 2px rgba(8,47,73,0.9)',
    percentColor: '#fde047',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #f43f5e 0%, #9f1239 100%)',
    iconFill: '#fef08a',
    iconStroke: '#0c4a6e',
  },
  {
    motif: 'bolt',
    spineBackground: 'linear-gradient(90deg, #4a044e 0%, #a21caf 38%, #701a75 100%)',
    flatBackground: 'linear-gradient(180deg, #c026d3 0%, #581c87 100%)',
    coverBackground: 'linear-gradient(135deg, #9333ea 0%, #1e1b4b 100%)',
    spineEdgeBorder: 'rgba(232, 121, 249, 0.65)',
    titleColor: '#fae8ff',
    titleShadow: '0 1px 2px rgba(46,16,101,0.9)',
    percentColor: '#7dd3fc',
    accentColor: '#7dd3fc',
    ribbonGradient: 'linear-gradient(180deg, #38bdf8 0%, #0369a1 100%)',
    iconFill: '#e0f2fe',
    iconStroke: '#581c87',
  },
  {
    motif: 'diamond',
    spineBackground: 'linear-gradient(90deg, #134e4a 0%, #0d9488 38%, #115e59 100%)',
    flatBackground: 'linear-gradient(180deg, #14b8a6 0%, #0f766e 100%)',
    coverBackground: 'linear-gradient(135deg, #0d9488 0%, #042f2e 100%)',
    spineEdgeBorder: 'rgba(253, 224, 71, 0.65)',
    titleColor: '#f0fdfa',
    titleShadow: '0 1px 2px rgba(4,47,46,0.9)',
    percentColor: '#fde047',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #fb923c 0%, #c2410c 100%)',
    iconFill: '#fde047',
    iconStroke: '#134e4a',
  },
];

const ARCADE_PALETTES: KidsBookFinish[] = [
  {
    motif: 'bolt',
    spineBackground: 'linear-gradient(90deg, #1d4ed8 0%, #3b82f6 38%, #1e40af 100%)',
    flatBackground: 'linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)',
    coverBackground: 'linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%)',
    spineEdgeBorder: 'rgba(254, 240, 138, 0.8)',
    titleColor: '#ffffff',
    titleShadow: '0 1px 2px rgba(30,58,138,0.85)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #f97316 0%, #c2410c 100%)',
    iconFill: '#fde047',
    iconStroke: '#1e3a8a',
  },
  {
    motif: 'star',
    spineBackground: 'linear-gradient(90deg, #c2410c 0%, #fb923c 38%, #ea580c 100%)',
    flatBackground: 'linear-gradient(180deg, #fb923c 0%, #ea580c 100%)',
    coverBackground: 'linear-gradient(135deg, #fb923c 0%, #c2410c 100%)',
    spineEdgeBorder: 'rgba(254, 249, 195, 0.8)',
    titleColor: '#fff7ed',
    titleShadow: '0 1px 2px rgba(124,45,18,0.8)',
    percentColor: '#fef08a',
    accentColor: '#fef08a',
    ribbonGradient: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)',
    iconFill: '#fef08a',
    iconStroke: '#7c2d12',
  },
  {
    motif: 'diamond',
    spineBackground: 'linear-gradient(90deg, #be123c 0%, #fb7185 38%, #e11d48 100%)',
    flatBackground: 'linear-gradient(180deg, #fb7185 0%, #be123c 100%)',
    coverBackground: 'linear-gradient(135deg, #f43f5e 0%, #9f1239 100%)',
    spineEdgeBorder: 'rgba(255, 255, 255, 0.72)',
    titleColor: '#fff1f2',
    titleShadow: '0 1px 2px rgba(136,19,55,0.85)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #2dd4bf 0%, #0f766e 100%)',
    iconFill: '#fef08a',
    iconStroke: '#881337',
  },
  {
    motif: 'paw',
    spineBackground: 'linear-gradient(90deg, #047857 0%, #34d399 38%, #059669 100%)',
    flatBackground: 'linear-gradient(180deg, #34d399 0%, #059669 100%)',
    coverBackground: 'linear-gradient(135deg, #10b981 0%, #065f46 100%)',
    spineEdgeBorder: 'rgba(254, 249, 195, 0.76)',
    titleColor: '#ecfdf5',
    titleShadow: '0 1px 2px rgba(6,78,59,0.85)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #f97316 0%, #c2410c 100%)',
    iconFill: '#fef08a',
    iconStroke: '#065f46',
  },
];

const FAIRY_PALETTES: KidsBookFinish[] = [
  {
    motif: 'star',
    spineBackground: 'linear-gradient(90deg, #f472b6 0%, #fbcfe8 44%, #ec4899 100%)',
    flatBackground: 'linear-gradient(180deg, #fce7f3 0%, #f472b6 100%)',
    coverBackground: 'linear-gradient(135deg, #fbcfe8 0%, #ec4899 100%)',
    spineEdgeBorder: 'rgba(234, 179, 8, 0.85)',
    titleColor: '#5c1937',
    titleShadow: '0 1px 0 rgba(255,255,255,0.6)',
    percentColor: '#92400e',
    accentColor: '#eab308',
    ribbonGradient: 'linear-gradient(180deg, #fde047 0%, #ca8a04 100%)',
    iconFill: '#fef9c3',
    iconStroke: '#b45309',
  },
  {
    motif: 'leaf',
    spineBackground: 'linear-gradient(90deg, #fce7f3 0%, #ffffff 48%, #f9a8d4 100%)',
    flatBackground: 'linear-gradient(180deg, #ffffff 0%, #fce7f3 100%)',
    coverBackground: 'linear-gradient(135deg, #ffffff 0%, #fce7f3 100%)',
    spineEdgeBorder: 'rgba(234, 179, 8, 0.88)',
    titleColor: '#831843',
    titleShadow: '0 1px 0 rgba(255,255,255,0.7)',
    percentColor: '#a16207',
    accentColor: '#d4a017',
    ribbonGradient: 'linear-gradient(180deg, #f472b6 0%, #db2777 100%)',
    iconFill: '#f9a8d4',
    iconStroke: '#ca8a04',
  },
  {
    motif: 'diamond',
    spineBackground: 'linear-gradient(90deg, #ca8a04 0%, #fde68a 46%, #eab308 100%)',
    flatBackground: 'linear-gradient(180deg, #fef08a 0%, #eab308 100%)',
    coverBackground: 'linear-gradient(135deg, #fef3c7 0%, #d4a017 100%)',
    spineEdgeBorder: 'rgba(255, 255, 255, 0.9)',
    titleColor: '#5c1937',
    titleShadow: '0 1px 0 rgba(255,255,255,0.55)',
    percentColor: '#831843',
    accentColor: '#ffffff',
    ribbonGradient: 'linear-gradient(180deg, #ffffff 0%, #f9a8d4 100%)',
    iconFill: '#ffffff',
    iconStroke: '#9d174d',
  },
  {
    motif: 'paw',
    spineBackground: 'linear-gradient(90deg, #db2777 0%, #f9a8d4 44%, #be185d 100%)',
    flatBackground: 'linear-gradient(180deg, #f9a8d4 0%, #db2777 100%)',
    coverBackground: 'linear-gradient(135deg, #f472b6 0%, #be185d 100%)',
    spineEdgeBorder: 'rgba(254, 240, 138, 0.9)',
    titleColor: '#fffafd',
    titleShadow: '0 1px 2px rgba(131,24,67,0.6)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
    ribbonGradient: 'linear-gradient(180deg, #fef08a 0%, #ca8a04 100%)',
    iconFill: '#fef9c3',
    iconStroke: '#9d174d',
  },
];

export function getKidsBookFinish(
  style: ShelfStyle,
  bookId: string,
  orderIndex: number
): KidsBookFinish {
  const palettes =
    style === 'kids-fairy'
      ? FAIRY_PALETTES
      : style === 'kids-treehouse'
      ? TREEHOUSE_PALETTES
      : style === 'kids-galaxy'
      ? GALAXY_PALETTES
      : ARCADE_PALETTES;
  const idx = (Math.abs(orderIndex) + (hashBookId(bookId) % 2)) % palettes.length;
  return palettes[idx];
}

export const KidsBookSpineOverlay: React.FC<{ accentColor: string }> = memo(({ accentColor }) => (
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
    <div
      className="absolute inset-x-1 top-2 h-[2px] rounded-full opacity-75"
      style={{ backgroundColor: accentColor }}
    />
    <div
      className="absolute inset-x-1 bottom-2 h-[2px] rounded-full opacity-75"
      style={{ backgroundColor: accentColor }}
    />
    <div className="absolute inset-y-0 left-0 w-[3px] bg-white/20" />
  </div>
));

export const KidsBookFlatOverlay: React.FC<{ accentColor: string }> = memo(({ accentColor }) => (
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
    <div
      className="absolute inset-y-1 left-2 w-[3px] rounded-full opacity-75"
      style={{ backgroundColor: accentColor }}
    />
    <div
      className="absolute inset-y-1 right-2 w-[3px] rounded-full opacity-75"
      style={{ backgroundColor: accentColor }}
    />
  </div>
));

export const KidsBookCoverOverlay: React.FC<{ accentColor: string }> = memo(({ accentColor }) => (
  <div
    className="pointer-events-none absolute inset-1.5 rounded-sm border-2 opacity-65"
    style={{ borderColor: accentColor }}
    aria-hidden="true"
  />
));

export const KidsBookOrnamentIcon: React.FC<{
  motif: KidsBookMotif;
  fill: string;
  stroke: string;
  className?: string;
}> = memo(({ motif, fill, stroke, className = 'w-4 h-4' }) => {
  if (motif === 'star') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 2.5 L14.9 8.4 L21.4 9.3 L16.7 13.9 L17.8 20.4 L12 17.3 L6.2 20.4 L7.3 13.9 L2.6 9.3 L9.1 8.4 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (motif === 'planet') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10" ry="3.2" fill="none" stroke={fill} strokeWidth="1.6" transform="rotate(-18 12 12)" />
        <circle cx="12" cy="12" r="5.5" fill={fill} stroke={stroke} strokeWidth="1.3" />
      </svg>
    );
  }
  if (motif === 'leaf') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 3 Q20 9 12 21 Q4 9 12 3 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.4"
        />
        <line x1="12" y1="6" x2="12" y2="19" stroke={stroke} strokeWidth="1.2" />
      </svg>
    );
  }
  if (motif === 'bolt') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          points="13.5,2.5 5.5,13 11.5,13 9.5,21.5 18.5,10 12.5,10"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (motif === 'paw') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="7.5" cy="9" r="2.2" fill={fill} stroke={stroke} strokeWidth="1" />
        <circle cx="12" cy="7" r="2.2" fill={fill} stroke={stroke} strokeWidth="1" />
        <circle cx="16.5" cy="9" r="2.2" fill={fill} stroke={stroke} strokeWidth="1" />
        <ellipse cx="12" cy="15.2" rx="5" ry="4" fill={fill} stroke={stroke} strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon
        points="12,3 20,12 12,21 4,12"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
});
