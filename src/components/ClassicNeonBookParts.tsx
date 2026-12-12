import React, { memo } from 'react';

export type ClassicNeonMotif =
  | 'leaf'
  | 'diamond'
  | 'compass'
  | 'bookmark'
  | 'prism'
  | 'bolt'
  | 'spark'
  | 'orbit';

export interface ClassicNeonBookFinish {
  mode: 'wood' | 'neon';
  motif: ClassicNeonMotif;
  spineBackground: string;
  flatBackground: string;
  coverBackground: string;
  spineEdgeBorder: string;
  frameBorderColor: string;
  bandGradientH: string;
  bandGradientV: string;
  dotColor: string;
  titleColor: string;
  titleShadow: string;
  percentColor: string;
  accentColor: string;
  ribbonGradient: string;
  iconFill: string;
  iconStroke: string;
}

const WOOD_MOTIFS: ClassicNeonMotif[] = ['leaf', 'diamond', 'compass', 'bookmark'];
const NEON_MOTIFS: ClassicNeonMotif[] = ['prism', 'bolt', 'spark', 'orbit'];

const hashBookId = (id: string): number => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

type ClassicNeonPalette = Omit<ClassicNeonBookFinish, 'motif'>;

const BRASS_BAND_H =
  'linear-gradient(90deg, #7c5821 0%, #f1d08a 45%, #c89643 100%)';
const BRASS_BAND_V =
  'linear-gradient(180deg, #7c5821 0%, #f1d08a 45%, #c89643 100%)';

const WOOD_OAK_PALETTES: ClassicNeonPalette[] = [
  // 0: Vintage Burgundy Leather
  {
    mode: 'wood',
    spineBackground:
      'linear-gradient(90deg, #3c101a 0%, #7d2437 24%, #963046 40%, #631a2a 72%, #340d16 100%)',
    flatBackground:
      'linear-gradient(180deg, #4f1623 0%, #922e43 24%, #681c2d 62%, #350d16 100%)',
    coverBackground:
      'linear-gradient(135deg, #943045 0%, #661b2c 52%, #340c15 100%)',
    spineEdgeBorder: 'rgba(241, 208, 138, 0.56)',
    frameBorderColor: 'rgba(241, 208, 138, 0.42)',
    bandGradientH: BRASS_BAND_H,
    bandGradientV: BRASS_BAND_V,
    dotColor: '#f5dc9f',
    titleColor: '#fdf4df',
    titleShadow: '0 1px 2px rgba(24, 5, 10, 0.92)',
    percentColor: '#f3d287',
    accentColor: '#eab308',
    ribbonGradient: 'linear-gradient(180deg, #d97706 0%, #78350f 100%)',
    iconFill: '#f5dc9f',
    iconStroke: '#6b4212',
  },
  // 1: Forest Library Green
  {
    mode: 'wood',
    spineBackground:
      'linear-gradient(90deg, #102b20 0%, #245c44 24%, #317557 40%, #1c4a36 72%, #0e241b 100%)',
    flatBackground:
      'linear-gradient(180deg, #173a2b 0%, #307255 24%, #1e4f3a 62%, #0f261c 100%)',
    coverBackground:
      'linear-gradient(135deg, #317457 0%, #1d4d38 52%, #0e261c 100%)',
    spineEdgeBorder: 'rgba(241, 208, 138, 0.54)',
    frameBorderColor: 'rgba(241, 208, 138, 0.4)',
    bandGradientH: BRASS_BAND_H,
    bandGradientV: BRASS_BAND_V,
    dotColor: '#f5dc9f',
    titleColor: '#f7f4e8',
    titleShadow: '0 1px 2px rgba(6, 20, 14, 0.92)',
    percentColor: '#f3d287',
    accentColor: '#eab308',
    ribbonGradient: 'linear-gradient(180deg, #b91c1c 0%, #7f1d1d 100%)',
    iconFill: '#f5dc9f',
    iconStroke: '#5c3c10',
  },
  // 2: Classic Navy Cloth
  {
    mode: 'wood',
    spineBackground:
      'linear-gradient(90deg, #122138 0%, #274775 24%, #355c94 40%, #1f395e 72%, #0f1b2e 100%)',
    flatBackground:
      'linear-gradient(180deg, #182c4a 0%, #335a90 24%, #213c63 62%, #101d31 100%)',
    coverBackground:
      'linear-gradient(135deg, #365d94 0%, #203b61 52%, #0f1c30 100%)',
    spineEdgeBorder: 'rgba(241, 208, 138, 0.54)',
    frameBorderColor: 'rgba(241, 208, 138, 0.4)',
    bandGradientH: BRASS_BAND_H,
    bandGradientV: BRASS_BAND_V,
    dotColor: '#f5dc9f',
    titleColor: '#f6f7fb',
    titleShadow: '0 1px 2px rgba(8, 15, 28, 0.94)',
    percentColor: '#f3d287',
    accentColor: '#eab308',
    ribbonGradient: 'linear-gradient(180deg, #d97706 0%, #78350f 100%)',
    iconFill: '#f5dc9f',
    iconStroke: '#5c3c10',
  },
  // 3: Warm Cognac Saddle Leather
  {
    mode: 'wood',
    spineBackground:
      'linear-gradient(90deg, #472511 0%, #8f4f27 24%, #ad6434 40%, #723d1d 72%, #3c1f0e 100%)',
    flatBackground:
      'linear-gradient(180deg, #5d3217 0%, #a96132 24%, #794220 62%, #3f210f 100%)',
    coverBackground:
      'linear-gradient(135deg, #ab6233 0%, #77401e 52%, #3d1f0d 100%)',
    spineEdgeBorder: 'rgba(253, 232, 184, 0.58)',
    frameBorderColor: 'rgba(253, 232, 184, 0.42)',
    bandGradientH: BRASS_BAND_H,
    bandGradientV: BRASS_BAND_V,
    dotColor: '#fde8b8',
    titleColor: '#fff7e8',
    titleShadow: '0 1px 2px rgba(34, 15, 5, 0.92)',
    percentColor: '#fde4a8',
    accentColor: '#f59e0b',
    ribbonGradient: 'linear-gradient(180deg, #991b1b 0%, #450a0a 100%)',
    iconFill: '#fde8b8',
    iconStroke: '#6b3610',
  },
];

const DIGITAL_NEON_PALETTES: ClassicNeonPalette[] = [
  // 0: Electric Violet
  {
    mode: 'neon',
    spineBackground:
      'linear-gradient(90deg, #1d0d42 0%, #4c1d95 24%, #6d28d9 40%, #3b1378 72%, #180a36 100%)',
    flatBackground:
      'linear-gradient(180deg, #281259 0%, #6828cc 24%, #411682 62%, #1a0b3a 100%)',
    coverBackground:
      'linear-gradient(135deg, #6d28d9 0%, #3f1580 52%, #170933 100%)',
    spineEdgeBorder: 'rgba(216, 180, 254, 0.72)',
    frameBorderColor: 'rgba(216, 180, 254, 0.5)',
    bandGradientH: 'linear-gradient(90deg, #a855f7 0%, #f3e8ff 50%, #c084fc 100%)',
    bandGradientV: 'linear-gradient(180deg, #a855f7 0%, #f3e8ff 50%, #c084fc 100%)',
    dotColor: '#f3e8ff',
    titleColor: '#faf5ff',
    titleShadow: '0 0 8px rgba(192, 132, 252, 0.55), 0 1px 2px rgba(12, 4, 28, 0.95)',
    percentColor: '#e9d5ff',
    accentColor: '#c084fc',
    ribbonGradient: 'linear-gradient(180deg, #c084fc 0%, #6b21a8 100%)',
    iconFill: '#f3e8ff',
    iconStroke: '#7e22ce',
  },
  // 1: Cyber Cyan
  {
    mode: 'neon',
    spineBackground:
      'linear-gradient(90deg, #08283b 0%, #0e6380 24%, #0891b2 40%, #0b4f68 72%, #061f2e 100%)',
    flatBackground:
      'linear-gradient(180deg, #0b364f 0%, #0d89a8 24%, #0c5670 62%, #072233 100%)',
    coverBackground:
      'linear-gradient(135deg, #0ea5c6 0%, #0b5670 52%, #061e2d 100%)',
    spineEdgeBorder: 'rgba(125, 211, 252, 0.72)',
    frameBorderColor: 'rgba(125, 211, 252, 0.5)',
    bandGradientH: 'linear-gradient(90deg, #06b6d4 0%, #e0f7ff 50%, #38bdf8 100%)',
    bandGradientV: 'linear-gradient(180deg, #06b6d4 0%, #e0f7ff 50%, #38bdf8 100%)',
    dotColor: '#e0f7ff',
    titleColor: '#f0faff',
    titleShadow: '0 0 8px rgba(56, 189, 248, 0.55), 0 1px 2px rgba(3, 18, 28, 0.95)',
    percentColor: '#bae6fd',
    accentColor: '#38bdf8',
    ribbonGradient: 'linear-gradient(180deg, #38bdf8 0%, #0369a1 100%)',
    iconFill: '#e0f7ff',
    iconStroke: '#0284c7',
  },
  // 2: Neon Magenta
  {
    mode: 'neon',
    spineBackground:
      'linear-gradient(90deg, #3b0d30 0%, #8a1c68 24%, #be187d 40%, #6d1552 72%, #2f0926 100%)',
    flatBackground:
      'linear-gradient(180deg, #4e113f 0%, #b51b78 24%, #761759 62%, #320a29 100%)',
    coverBackground:
      'linear-gradient(135deg, #c02684 0%, #761759 52%, #2f0926 100%)',
    spineEdgeBorder: 'rgba(249, 168, 212, 0.72)',
    frameBorderColor: 'rgba(249, 168, 212, 0.5)',
    bandGradientH: 'linear-gradient(90deg, #ec4899 0%, #fce7f3 50%, #f472b6 100%)',
    bandGradientV: 'linear-gradient(180deg, #ec4899 0%, #fce7f3 50%, #f472b6 100%)',
    dotColor: '#fce7f3',
    titleColor: '#fdf2f8',
    titleShadow: '0 0 8px rgba(244, 114, 182, 0.55), 0 1px 2px rgba(28, 4, 22, 0.95)',
    percentColor: '#fbcfe8',
    accentColor: '#f472b6',
    ribbonGradient: 'linear-gradient(180deg, #f472b6 0%, #9d174d 100%)',
    iconFill: '#fce7f3',
    iconStroke: '#be185d',
  },
  // 3: Holographic Mint
  {
    mode: 'neon',
    spineBackground:
      'linear-gradient(90deg, #092e2a 0%, #0f6b5f 24%, #0d9482 40%, #0c544b 72%, #072421 100%)',
    flatBackground:
      'linear-gradient(180deg, #0d3d37 0%, #108c7c 24%, #0d5c52 62%, #082723 100%)',
    coverBackground:
      'linear-gradient(135deg, #10a18f 0%, #0d5c52 52%, #072421 100%)',
    spineEdgeBorder: 'rgba(110, 231, 183, 0.72)',
    frameBorderColor: 'rgba(110, 231, 183, 0.5)',
    bandGradientH: 'linear-gradient(90deg, #10b981 0%, #d1fae5 50%, #34d399 100%)',
    bandGradientV: 'linear-gradient(180deg, #10b981 0%, #d1fae5 50%, #34d399 100%)',
    dotColor: '#d1fae5',
    titleColor: '#ecfdf5',
    titleShadow: '0 0 8px rgba(52, 211, 153, 0.55), 0 1px 2px rgba(4, 22, 19, 0.95)',
    percentColor: '#a7f3d0',
    accentColor: '#34d399',
    ribbonGradient: 'linear-gradient(180deg, #34d399 0%, #047857 100%)',
    iconFill: '#d1fae5',
    iconStroke: '#047857',
  },
];

export const getWoodOakBookFinish = (
  bookId: string,
  orderHint = 0
): ClassicNeonBookFinish => {
  const hash = hashBookId(bookId);
  const safeIndex = Math.abs(orderHint);
  const palette = WOOD_OAK_PALETTES[safeIndex % WOOD_OAK_PALETTES.length];
  const motif = WOOD_MOTIFS[(hash + safeIndex) % WOOD_MOTIFS.length];
  return { ...palette, motif };
};

export const getDigitalNeonBookFinish = (
  bookId: string,
  orderHint = 0
): ClassicNeonBookFinish => {
  const hash = hashBookId(bookId);
  const safeIndex = Math.abs(orderHint);
  const palette = DIGITAL_NEON_PALETTES[safeIndex % DIGITAL_NEON_PALETTES.length];
  const motif = NEON_MOTIFS[(hash + safeIndex) % NEON_MOTIFS.length];
  return { ...palette, motif };
};

export const ClassicNeonOrnamentIcon: React.FC<{
  motif: ClassicNeonMotif;
  fill: string;
  stroke: string;
  className?: string;
}> = memo(({ motif, fill, stroke, className = 'w-4 h-4' }) => {
  if (motif === 'leaf') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M18.5 5.5 C11.5 5.5 6.8 9.2 6.2 17.2 C14.2 16.8 18.5 12.2 18.5 5.5 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M5.5 18.5 L15 9" stroke={stroke} strokeWidth="1.15" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === 'compass') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="8.2" fill="none" stroke={fill} strokeWidth="1.2" />
        <polygon points="12,5 14.3,12 12,19 9.7,12" fill={fill} stroke={stroke} strokeWidth="0.9" />
      </svg>
    );
  }
  if (motif === 'bookmark') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M7 4.8 H17 V19.5 L12 15.8 L7 19.5 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (motif === 'bolt') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          points="13.5,3.5 6.2,13.2 11.4,13.2 10.5,20.5 17.8,10.8 12.6,10.8"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (motif === 'prism') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          points="12,3.8 19.2,12 12,20.2 4.8,12"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <line x1="12" y1="3.8" x2="12" y2="20.2" stroke={stroke} strokeWidth="0.9" />
      </svg>
    );
  }
  if (motif === 'orbit') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <ellipse
          cx="12"
          cy="12"
          rx="8.5"
          ry="4.2"
          transform="rotate(-28 12 12)"
          fill="none"
          stroke={fill}
          strokeWidth="1.25"
        />
        <circle cx="12" cy="12" r="2.7" fill={fill} stroke={stroke} strokeWidth="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 4 L14.4 9.6 L20 12 L14.4 14.4 L12 20 L9.6 14.4 L4 12 L9.6 9.6 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
});

export const ClassicNeonSpineOverlay: React.FC<{
  finish: ClassicNeonBookFinish;
}> = memo(({ finish }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[5px]">
    <div className="absolute inset-0 shadow-[inset_2px_0_4px_rgba(255,255,255,0.28),inset_-3px_0_6px_rgba(0,0,0,0.58),inset_0_-10px_14px_rgba(0,0,0,0.5)]" />
    <div
      className="absolute inset-x-[3px] top-[15px] bottom-[21px] border-x rounded-[2px]"
      style={{ borderColor: finish.frameBorderColor }}
    />
    <div className="absolute inset-x-0 top-[6px] h-[2px] opacity-90" style={{ background: finish.bandGradientH }} />
    <div className="absolute inset-x-0 top-[10px] h-[1.5px] opacity-75" style={{ background: finish.bandGradientH }} />
    <div className="absolute inset-x-0 bottom-[18px] h-[2px] opacity-90" style={{ background: finish.bandGradientH }} />
    <div className="absolute inset-x-0 bottom-[22px] h-[1.5px] opacity-75" style={{ background: finish.bandGradientH }} />
    <div
      className="absolute left-1/2 -translate-x-1/2 top-[13px] w-1 h-1 rotate-45"
      style={{ backgroundColor: finish.dotColor }}
    />
    <div
      className="absolute left-1/2 -translate-x-1/2 bottom-[25px] w-1 h-1 rotate-45"
      style={{ backgroundColor: finish.dotColor }}
    />
  </div>
));

export const ClassicNeonFlatOverlay: React.FC<{
  finish: ClassicNeonBookFinish;
}> = memo(({ finish }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5px]">
    <div className="absolute inset-0 shadow-[inset_0_2px_3px_rgba(255,255,255,0.26),inset_0_-3px_5px_rgba(0,0,0,0.62)]" />
    <div
      className="absolute inset-y-[3px] left-[16px] right-[16px] border-y rounded-[2px]"
      style={{ borderColor: finish.frameBorderColor }}
    />
    <div className="absolute inset-y-0 left-[7px] w-[2px] opacity-90" style={{ background: finish.bandGradientV }} />
    <div className="absolute inset-y-0 left-[11px] w-[1.5px] opacity-75" style={{ background: finish.bandGradientV }} />
    <div className="absolute inset-y-0 right-[7px] w-[2px] opacity-90" style={{ background: finish.bandGradientV }} />
    <div className="absolute inset-y-0 right-[11px] w-[1.5px] opacity-75" style={{ background: finish.bandGradientV }} />
  </div>
));

export const ClassicNeonCoverOverlay: React.FC<{
  finish: ClassicNeonBookFinish;
}> = memo(({ finish }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-r-md sm:rounded-r-lg rounded-l-sm">
    <div className="absolute inset-0 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.28),inset_-3px_-4px_9px_rgba(0,0,0,0.58)]" />
    <div className="absolute inset-y-0 left-0 w-[5px] sm:w-[7px] bg-gradient-to-r from-black/55 via-black/22 to-transparent" />
    <div className="absolute inset-y-0 left-[5px] sm:left-[7px] w-px bg-white/30" />
    <div className="absolute inset-y-0 left-[6px] sm:left-[8px] w-px bg-black/40" />
    <div className="absolute inset-0 bg-gradient-to-br from-white/14 via-transparent to-black/28" />
    <div
      className="absolute top-[4px] right-[4px] bottom-[4px] left-[8px] sm:top-[5px] sm:right-[5px] sm:bottom-[5px] sm:left-[10px] border rounded-[3px]"
      style={{ borderColor: finish.frameBorderColor }}
    />
    <span
      className="absolute top-[6px] left-[10px] sm:top-[7px] sm:left-[12px] w-[3px] h-[3px] rotate-45 opacity-90"
      style={{ backgroundColor: finish.dotColor }}
    />
    <span
      className="absolute top-[6px] right-[6px] sm:top-[7px] sm:right-[7px] w-[3px] h-[3px] rotate-45 opacity-90"
      style={{ backgroundColor: finish.dotColor }}
    />
    <span
      className="absolute bottom-[6px] left-[10px] sm:bottom-[7px] sm:left-[12px] w-[3px] h-[3px] rotate-45 opacity-90"
      style={{ backgroundColor: finish.dotColor }}
    />
    <span
      className="absolute bottom-[6px] right-[6px] sm:bottom-[7px] sm:right-[7px] w-[3px] h-[3px] rotate-45 opacity-90"
      style={{ backgroundColor: finish.dotColor }}
    />
  </div>
));
