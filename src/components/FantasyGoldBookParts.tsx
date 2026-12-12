import React, { memo } from 'react';

export type FantasyGoldMotif = 'starburst' | 'crystal' | 'blossom' | 'crown';

export interface FantasyGoldBookFinish {
  isLightParchment: boolean;
  motif: FantasyGoldMotif;
  spineBackground: string;
  flatBackground: string;
  coverBackground: string;
  spineEdgeBorder: string;
  titleColor: string;
  titleShadow: string;
  percentColor: string;
  accentColor: string;
}

const MOTIFS: FantasyGoldMotif[] = ['starburst', 'crystal', 'blossom', 'crown'];

const hashBookId = (id: string): number => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

type FantasyPalette = Omit<FantasyGoldBookFinish, 'motif'>;

const FANTASY_PALETTES: FantasyPalette[] = [
  // 0: Enchanted Aqua Teal
  {
    isLightParchment: false,
    spineBackground:
      'linear-gradient(90deg, #164e5c 0%, #3794a6 22%, #55b9c9 38%, #267485 70%, #134450 100%)',
    flatBackground:
      'linear-gradient(180deg, #216878 0%, #52b5c4 24%, #2b7b8c 62%, #144754 100%)',
    coverBackground:
      'linear-gradient(135deg, #53b7c7 0%, #287586 52%, #12414d 100%)',
    spineEdgeBorder: 'rgba(253, 224, 71, 0.58)',
    titleColor: '#fff9ea',
    titleShadow: '0 1px 2px rgba(7, 30, 38, 0.92)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
  },
  // 1: Warm Cream Parchment Ivory
  {
    isLightParchment: true,
    spineBackground:
      'linear-gradient(90deg, #bfa788 0%, #efe1cc 22%, #fcf5e8 40%, #dcc7aa 72%, #b59b7c 100%)',
    flatBackground:
      'linear-gradient(180deg, #d8c2a4 0%, #fbf3e5 24%, #e2ceb3 62%, #b89e7e 100%)',
    coverBackground:
      'linear-gradient(135deg, #fbf3e5 0%, #e4d1b7 52%, #b79c7b 100%)',
    spineEdgeBorder: 'rgba(202, 138, 4, 0.65)',
    titleColor: '#452814',
    titleShadow: '0 1px 0 rgba(255, 252, 244, 0.7)',
    percentColor: '#78350f',
    accentColor: '#b45309',
  },
  // 2: Amethyst Orchid Lavender
  {
    isLightParchment: false,
    spineBackground:
      'linear-gradient(90deg, #56326b 0%, #9b67b3 22%, #be8bd4 38%, #7d4a96 70%, #4b2a5e 100%)',
    flatBackground:
      'linear-gradient(180deg, #6f4187 0%, #b986cf 24%, #86529e 62%, #4d2c61 100%)',
    coverBackground:
      'linear-gradient(135deg, #ba87d0 0%, #7d4a96 52%, #49285c 100%)',
    spineEdgeBorder: 'rgba(253, 224, 71, 0.56)',
    titleColor: '#fff9ef',
    titleShadow: '0 1px 2px rgba(38, 14, 52, 0.9)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
  },
  // 3: Blush Coral Rose
  {
    isLightParchment: false,
    spineBackground:
      'linear-gradient(90deg, #873a4c 0%, #cf7486 22%, #eb99a9 38%, #b3596b 70%, #7a3142 100%)',
    flatBackground:
      'linear-gradient(180deg, #a64d60 0%, #e894a4 24%, #c26578 62%, #7d3344 100%)',
    coverBackground:
      'linear-gradient(135deg, #e793a3 0%, #b45a6c 52%, #783041 100%)',
    spineEdgeBorder: 'rgba(254, 240, 138, 0.58)',
    titleColor: '#fff9ef',
    titleShadow: '0 1px 2px rgba(66, 17, 29, 0.9)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
  },
  // 4: Celestial Sapphire Blue
  {
    isLightParchment: false,
    spineBackground:
      'linear-gradient(90deg, #213c6b 0%, #4a72ad 22%, #6e9ad6 38%, #35588f 70%, #1c335c 100%)',
    flatBackground:
      'linear-gradient(180deg, #2d4e82 0%, #6893cf 24%, #3c6299 62%, #1d355e 100%)',
    coverBackground:
      'linear-gradient(135deg, #6b96d2 0%, #375a91 52%, #1b3158 100%)',
    spineEdgeBorder: 'rgba(253, 224, 71, 0.56)',
    titleColor: '#fffaf0',
    titleShadow: '0 1px 2px rgba(10, 22, 48, 0.92)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
  },
  // 5: Soft Sage Seafoam
  {
    isLightParchment: false,
    spineBackground:
      'linear-gradient(90deg, #3c6360 0%, #6ba19c 22%, #92c7c2 38%, #548782 70%, #345754 100%)',
    flatBackground:
      'linear-gradient(180deg, #4b7874 0%, #8ec2bd 24%, #5c918c 62%, #365956 100%)',
    coverBackground:
      'linear-gradient(135deg, #8ec3be 0%, #558883 52%, #325451 100%)',
    spineEdgeBorder: 'rgba(253, 224, 71, 0.58)',
    titleColor: '#fffbf2',
    titleShadow: '0 1px 2px rgba(16, 40, 38, 0.9)',
    percentColor: '#fef08a',
    accentColor: '#fde047',
  },
];

/**
 * Pastel jewel & cream parchment leather finishes with champagne-gold filigree,
 * cycling evenly by displayed shelf order across spines, flat stacks, and front covers.
 */
export const getFantasyGoldBookFinish = (
  bookId: string,
  orderHint = 0
): FantasyGoldBookFinish => {
  const hash = hashBookId(bookId);
  const safeIndex = Math.abs(orderHint);
  const paletteIndex = safeIndex % FANTASY_PALETTES.length;
  const palette = FANTASY_PALETTES[paletteIndex];
  const motif = MOTIFS[(hash + safeIndex) % MOTIFS.length];

  return {
    ...palette,
    motif,
  };
};

export const FantasyGoldOrnamentIcon: React.FC<{
  motif: FantasyGoldMotif;
  className?: string;
}> = memo(({ motif, className = 'w-4 h-4' }) => {
  if (motif === 'crystal') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          points="12,3.5 17.5,10.5 12,20.5 6.5,10.5"
          fill="#7dd3fc"
          stroke="#f59e0b"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon points="12,3.5 17.5,10.5 12,12" fill="#e0f2fe" opacity="0.85" />
        <polygon points="12,20.5 17.5,10.5 12,12" fill="#0284c7" opacity="0.55" />
      </svg>
    );
  }

  if (motif === 'blossom') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="12"
            cy="7"
            rx="2.3"
            ry="4"
            transform={`rotate(${deg} 12 12)`}
            fill="#fffef5"
            stroke="#d97706"
            strokeWidth="0.7"
          />
        ))}
        <circle cx="12" cy="12" r="2.6" fill="#fbbf24" stroke="#92400e" strokeWidth="0.7" />
      </svg>
    );
  }

  if (motif === 'crown') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M4.5 16.5 L6.4 8.5 L10 12 L12 6.5 L14 12 L17.6 8.5 L19.5 16.5 Z"
          fill="#fde047"
          stroke="#92400e"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <rect x="5" y="16.5" width="14" height="2.2" rx="1" fill="#f59e0b" />
        <circle cx="12" cy="13.4" r="1.6" fill="#38bdf8" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 3.5 L14.1 9.9 L20.5 12 L14.1 14.1 L12 20.5 L9.9 14.1 L3.5 12 L9.9 9.9 Z"
        fill="#fef08a"
        stroke="#b45309"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.8" fill="#7dd3fc" />
    </svg>
  );
});

/**
 * Champagne gold double raised bands & filigree framing for standing Fantasy books.
 */
export const FantasyGoldSpineOverlay: React.FC<{ isLightParchment: boolean }> = memo(
  ({ isLightParchment }) => (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[5px]">
      <div
        className="absolute inset-0"
        style={{
          boxShadow: isLightParchment
            ? 'inset 2px 0 4px rgba(255, 255, 255, 0.55), inset -3px 0 5px rgba(102, 70, 32, 0.35), inset 0 -10px 14px rgba(92, 58, 22, 0.25)'
            : 'inset 2px 0 4px rgba(255, 255, 255, 0.25), inset -3px 0 6px rgba(0, 0, 0, 0.45), inset 0 -10px 14px rgba(0, 0, 0, 0.42)',
        }}
      />

      {/* Subtle golden filigree border lines */}
      <div
        className={`absolute inset-x-[3px] top-[15px] bottom-[21px] border-x rounded-[2px] ${
          isLightParchment ? 'border-amber-700/35' : 'border-amber-200/40'
        }`}
      />

      {/* Top double raised gold bands */}
      <div className="fantasy-gold-band-h top-[6px]" />
      <div className="fantasy-gold-band-h top-[10px]" />

      {/* Bottom double raised gold bands */}
      <div className="fantasy-gold-band-h bottom-[18px]" />
      <div className="fantasy-gold-band-h bottom-[22px]" />

      {/* Gilded filigree diamond dots */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[13px] w-1 h-1 rotate-45 bg-[#fef08a]" />
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[25px] w-1 h-1 rotate-45 bg-[#fef08a]" />
    </div>
  )
);

/**
 * Champagne gold double raised end bands & filigree border for flat lying Fantasy books.
 */
export const FantasyGoldFlatOverlay: React.FC<{ isLightParchment: boolean }> = memo(
  ({ isLightParchment }) => (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5px]">
      <div
        className="absolute inset-0"
        style={{
          boxShadow: isLightParchment
            ? 'inset 0 2px 3px rgba(255, 255, 255, 0.55), inset 0 -3px 5px rgba(96, 62, 24, 0.35)'
            : 'inset 0 2px 3px rgba(255, 255, 255, 0.25), inset 0 -3px 5px rgba(0, 0, 0, 0.48)',
        }}
      />

      <div
        className={`absolute inset-y-[3px] left-[16px] right-[16px] border-y rounded-[2px] ${
          isLightParchment ? 'border-amber-700/35' : 'border-amber-200/40'
        }`}
      />

      {/* Left double raised gold bands */}
      <div className="fantasy-gold-band-v left-[7px]" />
      <div className="fantasy-gold-band-v left-[11px]" />

      {/* Right double raised gold bands */}
      <div className="fantasy-gold-band-v right-[7px]" />
      <div className="fantasy-gold-band-v right-[11px]" />
    </div>
  )
);

/**
 * Champagne gold filigree framing and left hinge groove for front-facing Fantasy Gold books.
 */
export const FantasyGoldCoverOverlay: React.FC<{ isLightParchment: boolean }> = memo(
  ({ isLightParchment }) => (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-r-md sm:rounded-r-lg rounded-l-sm">
      <div
        className="absolute inset-0"
        style={{
          boxShadow: isLightParchment
            ? 'inset 2px 2px 5px rgba(255, 255, 255, 0.6), inset -3px -4px 8px rgba(96, 62, 24, 0.35)'
            : 'inset 2px 2px 5px rgba(255, 255, 255, 0.28), inset -3px -4px 9px rgba(0, 0, 0, 0.5)',
        }}
      />
      <div
        className={`absolute inset-y-0 left-0 w-[5px] sm:w-[7px] bg-gradient-to-r ${
          isLightParchment
            ? 'from-[#5c3b16]/32 via-[#5c3b16]/12 to-transparent'
            : 'from-black/48 via-black/18 to-transparent'
        }`}
      />
      <div className="absolute inset-y-0 left-[5px] sm:left-[7px] w-px bg-[#fef08a]/55" />
      <div className="absolute inset-y-0 left-[6px] sm:left-[8px] w-px bg-black/28" />
      <div className="absolute inset-0 bg-gradient-to-br from-white/18 via-transparent to-black/18" />
      <div
        className={`absolute top-[4px] right-[4px] bottom-[4px] left-[8px] sm:top-[5px] sm:right-[5px] sm:bottom-[5px] sm:left-[10px] border rounded-[3px] ${
          isLightParchment ? 'border-amber-700/42' : 'border-amber-200/48'
        }`}
      />
      <span
        className={`absolute top-[6px] left-[10px] sm:top-[7px] sm:left-[12px] w-[3px] h-[3px] rotate-45 ${
          isLightParchment ? 'bg-amber-700/80' : 'bg-[#fef08a]'
        }`}
      />
      <span
        className={`absolute top-[6px] right-[6px] sm:top-[7px] sm:right-[7px] w-[3px] h-[3px] rotate-45 ${
          isLightParchment ? 'bg-amber-700/80' : 'bg-[#fef08a]'
        }`}
      />
      <span
        className={`absolute bottom-[6px] left-[10px] sm:bottom-[7px] sm:left-[12px] w-[3px] h-[3px] rotate-45 ${
          isLightParchment ? 'bg-amber-700/80' : 'bg-[#fef08a]'
        }`}
      />
      <span
        className={`absolute bottom-[6px] right-[6px] sm:bottom-[7px] sm:right-[7px] w-[3px] h-[3px] rotate-45 ${
          isLightParchment ? 'bg-amber-700/80' : 'bg-[#fef08a]'
        }`}
      />
    </div>
  )
);

