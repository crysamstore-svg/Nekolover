import React, { memo } from 'react';

export type KawaiiBatMotif = 'moon' | 'heart' | 'sparkle' | 'bat';

export interface KawaiiBatBookFinish {
  colorKey: 'lila' | 'verde' | 'amarillo' | 'rosa';
  motif: KawaiiBatMotif;
  spineBackground: string;
  flatBackground: string;
  coverBackground: string;
  spineEdgeBorder: string;
  frameBorderClass: string;
  titleColor: string;
  titleShadow: string;
  percentColor: string;
  dotColor: string;
  iconFill: string;
  iconStroke: string;
}

const MOTIFS: KawaiiBatMotif[] = ['moon', 'heart', 'sparkle', 'bat'];

const hashBookId = (id: string): number => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

type KawaiiBatPalette = Omit<KawaiiBatBookFinish, 'motif'>;

const KAWAII_BAT_PALETTES: KawaiiBatPalette[] = [
  // 0: Lila pastel
  {
    colorKey: 'lila',
    spineBackground:
      'linear-gradient(90deg, #9673d6 0%, #c7aef5 22%, #e3d5ff 40%, #b592eb 72%, #8661c7 100%)',
    flatBackground:
      'linear-gradient(180deg, #aa88e6 0%, #e1d2ff 24%, #bd9cf0 64%, #8863c9 100%)',
    coverBackground:
      'linear-gradient(135deg, #d8c4ff 0%, #b694ec 52%, #815cc2 100%)',
    spineEdgeBorder: 'rgba(243, 232, 255, 0.85)',
    frameBorderClass: 'border-purple-900/25',
    titleColor: '#2e1065',
    titleShadow: '0 1px 0 rgba(255, 255, 255, 0.58)',
    percentColor: '#4c1d95',
    dotColor: '#f5f3ff',
    iconFill: '#fffaff',
    iconStroke: '#5b21b6',
  },
  // 1: Verde pastel
  {
    colorKey: 'verde',
    spineBackground:
      'linear-gradient(90deg, #56b384 0%, #92deb6 22%, #c4f6da 40%, #75cc9d 72%, #48a074 100%)',
    flatBackground:
      'linear-gradient(180deg, #6dc797 0%, #c0f4d6 24%, #82d7a7 64%, #4ba376 100%)',
    coverBackground:
      'linear-gradient(135deg, #b8f2d1 0%, #78ce9f 52%, #44966c 100%)',
    spineEdgeBorder: 'rgba(220, 252, 231, 0.85)',
    frameBorderClass: 'border-emerald-900/25',
    titleColor: '#064e3b',
    titleShadow: '0 1px 0 rgba(255, 255, 255, 0.58)',
    percentColor: '#065f46',
    dotColor: '#ecfdf5',
    iconFill: '#f7fffb',
    iconStroke: '#047857',
  },
  // 2: Amarillo pastel
  {
    colorKey: 'amarillo',
    spineBackground:
      'linear-gradient(90deg, #ddb647 0%, #fae080 22%, #fef4b8 40%, #f1cd62 72%, #cca335 100%)',
    flatBackground:
      'linear-gradient(180deg, #ebc759 0%, #fef2b2 24%, #f4d570 64%, #cfa638 100%)',
    coverBackground:
      'linear-gradient(135deg, #fef0a6 0%, #f0ca5c 52%, #c49727 100%)',
    spineEdgeBorder: 'rgba(254, 249, 195, 0.88)',
    frameBorderClass: 'border-amber-900/25',
    titleColor: '#451a03',
    titleShadow: '0 1px 0 rgba(255, 252, 235, 0.65)',
    percentColor: '#78350f',
    dotColor: '#fffbeb',
    iconFill: '#fffef5',
    iconStroke: '#b45309',
  },
  // 3: Rosa pastel
  {
    colorKey: 'rosa',
    spineBackground:
      'linear-gradient(90deg, #dc78a3 0%, #f9aece 22%, #ffd6e8 40%, #f091ba 72%, #cb6591 100%)',
    flatBackground:
      'linear-gradient(180deg, #ea8cb4 0%, #ffd2e6 24%, #f39cc2 64%, #ce6995 100%)',
    coverBackground:
      'linear-gradient(135deg, #ffcce3 0%, #ef90b9 52%, #c15b88 100%)',
    spineEdgeBorder: 'rgba(252, 231, 243, 0.88)',
    frameBorderClass: 'border-pink-900/25',
    titleColor: '#500724',
    titleShadow: '0 1px 0 rgba(255, 255, 255, 0.58)',
    percentColor: '#831843',
    dotColor: '#fdf2f8',
    iconFill: '#fff7fb',
    iconStroke: '#be185d',
  },
];

/**
 * Pastel lilac, green, yellow, and pink book finishes for the Murci-Gato (kawaii-bat) bookcase.
 * Uses deterministic cycling by shelf order so every row displays all four colors evenly.
 */
export const getKawaiiBatBookFinish = (
  bookId: string,
  orderHint = 0
): KawaiiBatBookFinish => {
  const hash = hashBookId(bookId);
  const safeIndex = Math.abs(orderHint) % KAWAII_BAT_PALETTES.length;
  const palette = KAWAII_BAT_PALETTES[safeIndex];
  const motif = MOTIFS[(hash + Math.abs(orderHint)) % MOTIFS.length];

  return {
    ...palette,
    motif,
  };
};

export const KawaiiBatOrnamentIcon: React.FC<{
  motif: KawaiiBatMotif;
  fill?: string;
  stroke?: string;
  className?: string;
}> = memo(({ motif, fill = '#fffaff', stroke = '#5b21b6', className = 'w-4 h-4' }) => {
  if (motif === 'heart') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 19.5 C7 15.8 4.2 12.6 4.2 9.2 C4.2 6.6 6.2 4.8 8.6 4.8 C10.2 4.8 11.4 5.7 12 6.9 C12.6 5.7 13.8 4.8 15.4 4.8 C17.8 4.8 19.8 6.6 19.8 9.2 C19.8 12.6 17 15.8 12 19.5 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (motif === 'bat') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 15.5 C10.6 14 9 13.8 7.5 14.8 C6.8 13.1 5.2 12.5 3 13 C4.4 9.7 7 8.4 9.5 10.1 L10.2 7.8 L12 9.4 L13.8 7.8 L14.5 10.1 C17 8.4 19.6 9.7 21 13 C18.8 12.5 17.2 13.1 16.5 14.8 C15 13.8 13.4 14 12 15.5 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (motif === 'sparkle') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 3.6 L14.2 9.8 L20.4 12 L14.2 14.2 L12 20.4 L9.8 14.2 L3.6 12 L9.8 9.8 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M15.4 5.2 A6.8 6.8 0 1 0 18.8 15.8 A5.4 5.4 0 1 1 15.4 5.2 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
});

/**
 * Soft pearlescent double raised bands & cute minimal framing for standing Murci-Gato books.
 */
export const KawaiiBatSpineOverlay: React.FC<{
  frameBorderClass: string;
  dotColor: string;
}> = memo(({ frameBorderClass, dotColor }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[5px]">
    <div
      className="absolute inset-0 shadow-[inset_2px_0_4px_rgba(255,255,255,0.62),inset_-3px_0_5px_rgba(38,18,56,0.28),inset_0_-10px_14px_rgba(38,18,56,0.22)]"
    />
    <div
      className={`absolute inset-x-[3px] top-[15px] bottom-[21px] border-x rounded-[2px] ${frameBorderClass}`}
    />
    <div className="kawaii-bat-band-h top-[6px]" />
    <div className="kawaii-bat-band-h top-[10px]" />
    <div className="kawaii-bat-band-h bottom-[18px]" />
    <div className="kawaii-bat-band-h bottom-[22px]" />
    <div
      className="absolute left-1/2 -translate-x-1/2 top-[13px] w-1 h-1 rounded-full"
      style={{ backgroundColor: dotColor }}
    />
    <div
      className="absolute left-1/2 -translate-x-1/2 bottom-[25px] w-1 h-1 rounded-full"
      style={{ backgroundColor: dotColor }}
    />
  </div>
));

/**
 * Soft pearlescent double raised end bands for flat lying Murci-Gato books.
 */
export const KawaiiBatFlatOverlay: React.FC<{
  frameBorderClass: string;
}> = memo(({ frameBorderClass }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5px]">
    <div
      className="absolute inset-0 shadow-[inset_0_2px_3px_rgba(255,255,255,0.62),inset_0_-3px_5px_rgba(38,18,56,0.28)]"
    />
    <div
      className={`absolute inset-y-[3px] left-[16px] right-[16px] border-y rounded-[2px] ${frameBorderClass}`}
    />
    <div className="kawaii-bat-band-v left-[7px]" />
    <div className="kawaii-bat-band-v left-[11px]" />
    <div className="kawaii-bat-band-v right-[7px]" />
    <div className="kawaii-bat-band-v right-[11px]" />
  </div>
));

/**
 * Soft pearlescent embossed framing and left spine crease for front-facing Murci-Gato books.
 */
export const KawaiiBatCoverOverlay: React.FC<{
  frameBorderClass: string;
  dotColor: string;
}> = memo(({ frameBorderClass, dotColor }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-r-md sm:rounded-r-lg rounded-l-sm">
    {/* Glossy hardcover edge shading */}
    <div className="absolute inset-0 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.62),inset_-3px_-4px_8px_rgba(38,18,56,0.26)]" />
    {/* Left embossed hinge / spine groove */}
    <div className="absolute inset-y-0 left-0 w-[5px] sm:w-[7px] bg-gradient-to-r from-[#261238]/30 via-[#261238]/12 to-transparent" />
    <div className="absolute inset-y-0 left-[5px] sm:left-[7px] w-px bg-white/60" />
    <div className="absolute inset-y-0 left-[6px] sm:left-[8px] w-px bg-[#261238]/18" />
    {/* Subtle diagonal pearlescent sheen */}
    <div className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-[#261238]/12" />
    {/* Delicate inner embossed frame */}
    <div
      className={`absolute top-[4px] right-[4px] bottom-[4px] left-[8px] sm:top-[5px] sm:right-[5px] sm:bottom-[5px] sm:left-[10px] border rounded-[3px] ${frameBorderClass}`}
    />
    {/* Tiny pearl corner dots */}
    <span
      className="absolute top-[6px] left-[10px] sm:top-[7px] sm:left-[12px] w-[3px] h-[3px] rounded-full opacity-90"
      style={{ backgroundColor: dotColor }}
    />
    <span
      className="absolute top-[6px] right-[6px] sm:top-[7px] sm:right-[7px] w-[3px] h-[3px] rounded-full opacity-90"
      style={{ backgroundColor: dotColor }}
    />
    <span
      className="absolute bottom-[6px] left-[10px] sm:bottom-[7px] sm:left-[12px] w-[3px] h-[3px] rounded-full opacity-90"
      style={{ backgroundColor: dotColor }}
    />
    <span
      className="absolute bottom-[6px] right-[6px] sm:bottom-[7px] sm:right-[7px] w-[3px] h-[3px] rounded-full opacity-90"
      style={{ backgroundColor: dotColor }}
    />
  </div>
));

