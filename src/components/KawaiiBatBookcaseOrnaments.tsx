import React, { memo } from 'react';

/**
 * Refined satin-plum architectural pediment crowned with a symmetrical carved
 * bat-wing silhouette & crescent moon medallion in soft lavender-silver.
 * Compact, balanced, and strictly flush with the crown molding.
 */
export const KawaiiBatCrownCompanion: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[28px] sm:h-[36px]"
      aria-hidden="true"
    >
      <div className="bookcase-pediment-plum flex items-center justify-center">
        <span className="bookcase-pediment-plum-ridge" />
        {/* Symmetrical carved bat-wing crest with subtle crescent moon & star */}
        <svg
          viewBox="0 0 180 42"
          className="w-[126px] sm:w-[162px] h-[30px] sm:h-[38px] -mt-[12px] sm:-mt-[15px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]"
        >
          <defs>
            <linearGradient id="kbWingMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ede9fe" />
              <stop offset="48%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#4c3568" />
            </linearGradient>
            <linearGradient id="kbWingDark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b4375" />
              <stop offset="100%" stopColor="#261a36" />
            </linearGradient>
          </defs>
          {/* Left sculpted bat wing */}
          <path
            d="M74 28 C60 19 42 15 18 22 C24 27 25 32 19 35 C34 32 42 35 47 38 C56 33 65 34 74 35 Z"
            fill="url(#kbWingDark)"
            stroke="url(#kbWingMetal)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Right sculpted bat wing */}
          <path
            d="M106 28 C120 19 138 15 162 22 C156 27 155 32 161 35 C146 32 138 35 133 38 C124 33 115 34 106 35 Z"
            fill="url(#kbWingDark)"
            stroke="url(#kbWingMetal)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Wing interior ribbing */}
          <path d="M72 29 C56 23 39 24 26 29 M108 29 C124 23 141 24 154 29" fill="none" stroke="#c4b5fd" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
          {/* Center arched medallion backing */}
          <ellipse cx="90" cy="24" rx="15" ry="15" fill="#251933" stroke="url(#kbWingMetal)" strokeWidth="1.8" />
          {/* Subtle crescent moon */}
          <path
            d="M94 14 A10 10 0 1 0 96 32 A7.6 7.6 0 1 1 94 14 Z"
            fill="url(#kbWingMetal)"
          />
          {/* Tiny four-point companion star */}
          <path
            d="M95.5 18 L96.6 21 L99.6 22.1 L96.6 23.2 L95.5 26.2 L94.4 23.2 L91.4 22.1 L94.4 21 Z"
            fill="#f5f3ff"
          />
          {/* Flanking cornice star studs */}
          <circle cx="9" cy="31" r="1.8" fill="#d8b4fe" opacity="0.8" />
          <circle cx="171" cy="31" r="1.8" fill="#d8b4fe" opacity="0.8" />
        </svg>
      </div>
    </div>
  );
});

/**
 * Symmetrical flush satin-lavender corner medallions hugging the outer upper
 * pilasters — neat hardware accents that never cover or crowd book spines.
 */
export const KawaiiBatHangingPlanter: React.FC = memo(() => {
  const CornerRosette: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
    <div
      className={`pointer-events-none select-none hidden sm:flex absolute top-[34px] z-30 items-center justify-center w-[22px] h-[38px] ${
        side === 'left' ? 'left-[18px]' : 'right-[18px]'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 22 40" className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
        <rect x="4" y="2" width="14" height="14" rx="7" fill="#2c1f3d" stroke="#c4b5fd" strokeWidth="1.2" />
        <path d="M12.5 5.2 A4 4 0 1 0 13 12.6 A3.1 3.1 0 1 1 12.5 5.2 Z" fill="#e9d5ff" />
        <line x1="11" y1="16" x2="11" y2="28" stroke="#c4b5fd" strokeOpacity="0.65" strokeWidth="1" />
        <path d="M11 28 L12.3 31.3 L15.6 32.6 L12.3 33.9 L11 37.2 L9.7 33.9 L6.4 32.6 L9.7 31.3 Z" fill="#e9d5ff" opacity="0.9" />
      </svg>
    </div>
  );

  return (
    <>
      <CornerRosette side="left" />
      <CornerRosette side="right" />
    </>
  );
});

/**
 * Solid lathe-turned plum-wood bun feet with a neat central crescent-inlaid scalloped apron.
 */
export const KawaiiBatCabinetFeet: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none relative z-10 flex items-start justify-between px-6 sm:px-12 md:px-16 -mt-[2px]"
      aria-hidden="true"
    >
      <div className="bookcase-foot-plum">
        <span className="bookcase-foot-neck" />
      </div>
      <div className="bookcase-apron-plum">
        <svg viewBox="0 0 88 18" className="w-16 sm:w-20 h-3.5 sm:h-4">
          <line x1="4" y1="9" x2="31" y2="9" stroke="#c4b5fd" strokeOpacity="0.5" strokeWidth="1" />
          <path d="M46.5 3.5 A5.5 5.5 0 1 0 47 13.8 A4.3 4.3 0 1 1 46.5 3.5 Z" fill="#e9d5ff" />
          <circle cx="51" cy="8.8" r="1.2" fill="#f5f3ff" />
          <line x1="57" y1="9" x2="84" y2="9" stroke="#c4b5fd" strokeOpacity="0.5" strokeWidth="1" />
        </svg>
      </div>
      <div className="bookcase-foot-plum">
        <span className="bookcase-foot-neck" />
      </div>
    </div>
  );
});
