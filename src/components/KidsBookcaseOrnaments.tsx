import React, { memo } from 'react';
import { ShelfStyle } from '../types';

/* ==========================================================================
   1. KIDS TREEHOUSE — WARM HONEY CEDAR, WOODLAND OWL & LEAF ACCENTS
   ========================================================================== */

export const KidsTreehouseCrownCrest: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[28px] sm:h-[36px]"
    aria-hidden="true"
  >
    <div className="bookcase-pediment-treehouse flex items-center justify-center">
      <svg
        viewBox="0 0 210 44"
        className="w-[144px] sm:w-[186px] h-[30px] sm:h-[38px] -mt-[12px] sm:-mt-[15px] drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id="thLeaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="thWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="55%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        {/* Symmetrical woodland leaf sprays */}
        <path d="M84 26 Q62 12 42 22 Q58 31 84 26 Z" fill="url(#thLeaf)" stroke="#14532d" strokeWidth="1.2" />
        <path d="M126 26 Q148 12 168 22 Q152 31 126 26 Z" fill="url(#thLeaf)" stroke="#14532d" strokeWidth="1.2" />
        <path d="M58 29 Q40 28 28 36 Q46 39 58 29 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
        <path d="M152 29 Q170 28 182 36 Q164 39 152 29 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
        {/* Wooden crest shield */}
        <path
          d="M105 4 L126 12 L124 34 Q105 42 86 34 L84 12 Z"
          fill="#fef3c7"
          stroke="url(#thWood)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Cute geometric owl icon */}
        <circle cx="105" cy="23" r="10" fill="#92400e" />
        <path d="M97 16 L99 11 L103 15 Z M113 16 L111 11 L107 15 Z" fill="#78350f" />
        <circle cx="101" cy="21" r="3.4" fill="#fef9c3" />
        <circle cx="109" cy="21" r="3.4" fill="#fef9c3" />
        <circle cx="101" cy="21" r="1.6" fill="#1e293b" />
        <circle cx="109" cy="21" r="1.6" fill="#1e293b" />
        <polygon points="105,23 103,26.5 107,26.5" fill="#f59e0b" />
      </svg>
    </div>
  </div>
));

export const KidsTreehousePilasters: React.FC = memo(() => (
  <>
    {(['left', 'right'] as const).map((side) => (
      <div
        key={side}
        className={`pointer-events-none select-none hidden sm:flex absolute top-[36px] z-30 flex-col items-center gap-1.5 ${
          side === 'left' ? 'left-[14px]' : 'right-[14px]'
        } w-[22px]`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 22 44" className="w-full h-11 drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]">
          <path d="M11 4 Q20 12 11 22 Q2 12 11 4 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.2" />
          <line x1="11" y1="7" x2="11" y2="20" stroke="#14532d" strokeWidth="1" />
          <circle cx="11" cy="28" r="4.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
          <path d="M7 26 Q11 22 15 26" fill="#78350f" />
          <circle cx="11" cy="38" r="2.2" fill="#fde68a" />
        </svg>
      </div>
    ))}
  </>
));

export const KidsTreehouseBottomApron: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none relative z-20 flex items-start justify-between px-6 sm:px-12 -mt-[2px]"
    aria-hidden="true"
  >
    <div className="bookcase-foot-treehouse" />
    <div className="bookcase-apron-treehouse">
      <svg viewBox="0 0 96 18" className="w-20 h-4">
        <line x1="6" y1="9" x2="36" y2="9" stroke="#fde68a" strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M48 3 Q55 9 48 15 Q41 9 48 3 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
        <line x1="60" y1="9" x2="90" y2="9" stroke="#fde68a" strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </div>
    <div className="bookcase-foot-treehouse" />
  </div>
));

/* ==========================================================================
   2. KIDS GALAXY — MIDNIGHT BLUE, RINGED SATURN & STARLIGHT GOLD
   ========================================================================== */

export const KidsGalaxyCrownCrest: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[28px] sm:h-[36px]"
    aria-hidden="true"
  >
    <div className="bookcase-pediment-galaxy flex items-center justify-center">
      <svg
        viewBox="0 0 210 44"
        className="w-[144px] sm:w-[190px] h-[30px] sm:h-[38px] -mt-[12px] sm:-mt-[15px] drop-shadow-[0_3px_8px_rgba(56,189,248,0.4)]"
      >
        <defs>
          <linearGradient id="gxGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id="gxPlanet" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="55%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </radialGradient>
        </defs>
        {/* Starry constellation rules */}
        <line x1="18" y1="24" x2="74" y2="24" stroke="url(#gxGold)" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="136" y1="24" x2="192" y2="24" stroke="url(#gxGold)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M40 16 L41.8 20.2 L46 22 L41.8 23.8 L40 28 L38.2 23.8 L34 22 L38.2 20.2 Z" fill="#fde047" />
        <path d="M170 16 L171.8 20.2 L176 22 L171.8 23.8 L170 28 L168.2 23.8 L164 22 L168.2 20.2 Z" fill="#fde047" />
        <circle cx="24" cy="24" r="2.2" fill="#7dd3fc" />
        <circle cx="186" cy="24" r="2.2" fill="#7dd3fc" />
        {/* Ringed Saturn centerpiece */}
        <ellipse cx="105" cy="23" rx="22" ry="6.5" fill="none" stroke="#fbbf24" strokeWidth="2.4" transform="rotate(-14 105 23)" opacity="0.92" />
        <circle cx="105" cy="23" r="12" fill="url(#gxPlanet)" stroke="#fde047" strokeWidth="1.4" />
        <path d="M84 26 Q105 32 126 19" fill="none" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  </div>
));

export const KidsGalaxyPilasters: React.FC = memo(() => (
  <>
    {(['left', 'right'] as const).map((side) => (
      <div
        key={side}
        className={`pointer-events-none select-none hidden sm:flex absolute top-[36px] z-30 flex-col items-center ${
          side === 'left' ? 'left-[14px]' : 'right-[14px]'
        } w-[20px]`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 20 48" className="w-full h-12">
          <path d="M10 2 L12 8 L18 10 L12 12 L10 18 L8 12 L2 10 L8 8 Z" fill="#fde047" />
          <line x1="10" y1="20" x2="10" y2="36" stroke="#7dd3fc" strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="10" cy="40" r="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
        </svg>
      </div>
    ))}
  </>
));

export const KidsGalaxyBottomApron: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none relative z-20 flex items-start justify-between px-6 sm:px-12 -mt-[2px]"
    aria-hidden="true"
  >
    <div className="bookcase-foot-galaxy" />
    <div className="bookcase-apron-galaxy">
      <svg viewBox="0 0 96 18" className="w-20 h-4">
        <line x1="6" y1="9" x2="36" y2="9" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.2" />
        <path d="M48 2 L50.5 7 L56 9 L50.5 11 L48 16 L45.5 11 L40 9 L45.5 7 Z" fill="#fde047" />
        <line x1="60" y1="9" x2="90" y2="9" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.2" />
      </svg>
    </div>
    <div className="bookcase-foot-galaxy bookcase-foot-flip" />
  </div>
));

/* ==========================================================================
   3. KIDS ARCADE — COBALT, TANGERINE POP & LIGHTNING SHIELD
   ========================================================================== */

export const KidsArcadeCrownCrest: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[28px] sm:h-[36px]"
    aria-hidden="true"
  >
    <div className="bookcase-pediment-arcade flex items-center justify-center">
      <svg
        viewBox="0 0 210 44"
        className="w-[144px] sm:w-[186px] h-[30px] sm:h-[38px] -mt-[12px] sm:-mt-[15px] drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]"
      >
        <rect x="20" y="19" width="54" height="8" rx="4" fill="#fb923c" stroke="#1e3a8a" strokeWidth="1.6" />
        <rect x="136" y="19" width="54" height="8" rx="4" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.6" />
        <circle cx="34" cy="23" r="2.2" fill="#fef08a" />
        <circle cx="176" cy="23" r="2.2" fill="#fef08a" />
        {/* Hero comic shield + lightning bolt */}
        <path
          d="M105 4 L124 10 L121 30 Q105 41 89 30 L86 10 Z"
          fill="#f97316"
          stroke="#fef08a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <polygon points="107,10 96,24 104,24 101,34 114,19 106,19" fill="#fef08a" stroke="#7c2d12" strokeWidth="0.9" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
));

export const KidsArcadePilasters: React.FC = memo(() => (
  <>
    {(['left', 'right'] as const).map((side) => (
      <div
        key={side}
        className={`pointer-events-none select-none hidden sm:flex absolute top-[36px] z-30 flex-col items-center ${
          side === 'left' ? 'left-[14px]' : 'right-[14px]'
        } w-[18px]`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 18 42" className="w-full h-10">
          <rect x="4" y="4" width="10" height="10" rx="2.5" fill="#fb923c" stroke="#fef08a" strokeWidth="1.2" />
          <rect x="4" y="18" width="10" height="10" rx="2.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
          <circle cx="9" cy="35" r="2.8" fill="#fde047" />
        </svg>
      </div>
    ))}
  </>
));

export const KidsArcadeBottomApron: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none relative z-20 flex items-start justify-between px-6 sm:px-12 -mt-[2px]"
    aria-hidden="true"
  >
    <div className="bookcase-foot-arcade" />
    <div className="bookcase-apron-arcade">
      <svg viewBox="0 0 96 18" className="w-20 h-4">
        <rect x="8" y="6" width="24" height="6" rx="3" fill="#38bdf8" />
        <polygon points="48,2 53,9 48,16 43,9" fill="#fde047" stroke="#c2410c" strokeWidth="1" />
        <rect x="64" y="6" width="24" height="6" rx="3" fill="#fb923c" />
      </svg>
    </div>
    <div className="bookcase-foot-arcade" />
  </div>
));

export const KidsFairyCrownCrest: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[28px] sm:h-[34px]"
    aria-hidden="true"
  >
    <div className="bookcase-pediment-fairy flex items-center justify-center">
      <svg viewBox="0 0 210 38" className="w-[146px] sm:w-[180px] h-[28px] sm:h-[34px] -mt-[8px] sm:-mt-[10px]">
        {/* Gold floral filigree garlands */}
        <path d="M12 28 Q38 14 70 25" fill="none" stroke="#eab308" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M198 28 Q172 14 140 25" fill="none" stroke="#eab308" strokeWidth="2.4" strokeLinecap="round" />
        {/* Side pink & white blossoms with gold centers */}
        <circle cx="30" cy="20" r="4.6" fill="#f9a8d4" stroke="#eab308" strokeWidth="1.2" />
        <circle cx="30" cy="20" r="1.8" fill="#fef08a" />
        <circle cx="52" cy="18" r="4.2" fill="#ffffff" stroke="#eab308" strokeWidth="1.2" />
        <circle cx="52" cy="18" r="1.6" fill="#f472b6" />
        <circle cx="158" cy="18" r="4.2" fill="#ffffff" stroke="#eab308" strokeWidth="1.2" />
        <circle cx="158" cy="18" r="1.6" fill="#f472b6" />
        <circle cx="180" cy="20" r="4.6" fill="#f9a8d4" stroke="#eab308" strokeWidth="1.2" />
        <circle cx="180" cy="20" r="1.8" fill="#fef08a" />
        {/* Pearl white & gold fairy wings */}
        <path d="M105 22 Q78 0 72 18 Q84 26 105 24 Z" fill="#ffffff" stroke="#eab308" strokeWidth="1.6" />
        <path d="M105 22 Q132 0 138 18 Q126 26 105 24 Z" fill="#ffffff" stroke="#eab308" strokeWidth="1.6" />
        <path d="M105 24 Q84 28 84 34 Q96 34 105 26 Z" fill="#fce7f3" stroke="#eab308" strokeWidth="1.3" />
        <path d="M105 24 Q126 28 126 34 Q114 34 105 26 Z" fill="#fce7f3" stroke="#eab308" strokeWidth="1.3" />
        {/* Central pink & gold star medallion */}
        <circle cx="105" cy="19" r="7.2" fill="#f472b6" stroke="#eab308" strokeWidth="1.8" />
        <path d="M105 13.5 L106.6 17.4 L110.5 19 L106.6 20.6 L105 24.5 L103.4 20.6 L99.5 19 L103.4 17.4 Z" fill="#fef9c3" />
      </svg>
    </div>
  </div>
));

export const KidsFairyPilasters: React.FC = memo(() => (
  <>
    {(['left', 'right'] as const).map((side) => (
      <div
        key={side}
        className={`pointer-events-none select-none hidden sm:flex absolute top-[38px] z-30 flex-col items-center gap-2 ${
          side === 'left' ? 'left-[13px]' : 'right-[13px]'
        } w-[18px]`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 18 48" className="w-full h-12">
          <path d="M9 2 Q15 10 9 46" fill="none" stroke="#eab308" strokeWidth="1.6" />
          <circle cx="9" cy="10" r="4.4" fill="#f9a8d4" stroke="#eab308" strokeWidth="1.1" />
          <circle cx="9" cy="10" r="1.6" fill="#fef9c3" />
          <ellipse cx="4.5" cy="22" rx="3.2" ry="1.8" fill="#ffffff" stroke="#eab308" strokeWidth="0.8" transform="rotate(-25 4.5 22)" />
          <circle cx="11" cy="30" r="3.8" fill="#ffffff" stroke="#eab308" strokeWidth="1.1" />
          <circle cx="11" cy="30" r="1.4" fill="#f472b6" />
          <circle cx="8.5" cy="42" r="2.4" fill="#fde047" />
        </svg>
      </div>
    ))}
  </>
));

export const KidsFairyBottomApron: React.FC = memo(() => (
  <div
    className="pointer-events-none select-none relative z-20 flex items-start justify-between px-6 sm:px-12 -mt-[2px]"
    aria-hidden="true"
  >
    <div className="bookcase-foot-fairy" />
    <div className="bookcase-apron-fairy">
      <svg viewBox="0 0 96 18" className="w-20 h-4">
        <path d="M8 9 Q28 4 42 9" fill="none" stroke="#eab308" strokeWidth="1.5" />
        <path d="M54 9 Q68 4 88 9" fill="none" stroke="#eab308" strokeWidth="1.5" />
        <circle cx="24" cy="9" r="3.2" fill="#f9a8d4" stroke="#eab308" strokeWidth="0.9" />
        <circle cx="24" cy="9" r="1.2" fill="#ffffff" />
        <path d="M48 2 L50 6.5 L54.5 8.5 L50 10.5 L48 15 L46 10.5 L41.5 8.5 L46 6.5 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.9" />
        <circle cx="72" cy="9" r="3.2" fill="#f9a8d4" stroke="#eab308" strokeWidth="0.9" />
        <circle cx="72" cy="9" r="1.2" fill="#ffffff" />
      </svg>
    </div>
    <div className="bookcase-foot-fairy" />
  </div>
));

export const KidsShelfFrontInlay: React.FC<{ style: ShelfStyle }> = memo(({ style }) => {
  if (style === 'kids-fairy') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[150px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 34 12" className="w-7 h-3 shrink-0">
          <line x1="1" y1="6" x2="10" y2="6" stroke="#ca8a04" strokeWidth="1.2" />
          <circle cx="17" cy="6" r="3.8" fill="#f9a8d4" stroke="#ca8a04" strokeWidth="1.1" />
          <circle cx="17" cy="6" r="1.5" fill="#ffffff" />
          <line x1="24" y1="6" x2="33" y2="6" stroke="#ca8a04" strokeWidth="1.2" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }
  if (style === 'kids-treehouse') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[140px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 26 12" className="w-6 h-2.5 shrink-0">
          <path d="M13 1 Q20 6 13 11 Q6 6 13 1 Z" fill="#86efac" stroke="#14532d" strokeWidth="1" />
          <line x1="2" y1="6" x2="6" y2="6" stroke="#fde68a" strokeWidth="1.2" />
          <line x1="20" y1="6" x2="24" y2="6" stroke="#fde68a" strokeWidth="1.2" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }
  if (style === 'kids-galaxy') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[150px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 28 12" className="w-6 h-2.5 shrink-0">
          <path d="M14 1 L15.8 4.4 L19.5 6 L15.8 7.6 L14 11 L12.2 7.6 L8.5 6 L12.2 4.4 Z" fill="#fde047" />
          <circle cx="3.5" cy="6" r="1.4" fill="#7dd3fc" />
          <circle cx="24.5" cy="6" r="1.4" fill="#7dd3fc" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }
  // kids-arcade
  return (
    <div className="flex items-center gap-2 flex-1 max-w-[150px]" aria-hidden="true">
      <span className="bookcase-plank-groove" />
      <svg viewBox="0 0 30 10" className="w-6 h-2.5 shrink-0">
        <rect x="2" y="3" width="7" height="4" rx="2" fill="#38bdf8" />
        <polygon points="15,1 19,5 15,9 11,5" fill="#fde047" stroke="#c2410c" strokeWidth="0.9" />
        <rect x="21" y="3" width="7" height="4" rx="2" fill="#fb923c" />
      </svg>
      <span className="bookcase-plank-groove" />
    </div>
  );
});
