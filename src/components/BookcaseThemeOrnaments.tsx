import React, { memo } from 'react';
import { ShelfStyle } from '../types';
import { KidsShelfFrontInlay } from './KidsBookcaseOrnaments';

/* ==========================================================================
   1. WOOD OAK — CLASSIC STUDY LIBRARY (ANTIQUE BRASS HARDWARE & INDEX PLAQUE)
   ========================================================================== */

export const WoodOakCrownCrest: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[24px] sm:h-[30px]"
      aria-hidden="true"
    >
      <div className="bookcase-pediment-oak flex items-center justify-center">
        <svg viewBox="0 0 180 34" className="w-[122px] sm:w-[154px] h-[24px] sm:h-[30px] -mt-[8px] sm:-mt-[10px] drop-shadow-[0_3px_5px_rgba(0,0,0,0.6)]">
          <defs>
            <linearGradient id="oakBrass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="48%" stopColor="#d4a04a" />
              <stop offset="100%" stopColor="#7c5218" />
            </linearGradient>
          </defs>
          {/* Decorative brass laurel rule */}
          <line x1="16" y1="22" x2="62" y2="22" stroke="url(#oakBrass)" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
          <line x1="118" y1="22" x2="164" y2="22" stroke="url(#oakBrass)" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
          <circle cx="13" cy="22" r="2" fill="url(#oakBrass)" />
          <circle cx="167" cy="22" r="2" fill="url(#oakBrass)" />
          {/* Classic brass-framed library emblem */}
          <rect x="68" y="9" width="44" height="22" rx="4" fill="#2b190d" stroke="url(#oakBrass)" strokeWidth="1.5" />
          {/* Open book engraving */}
          <path
            d="M90 15.5 C86.5 13.8 81.5 14 78.5 15.4 V24.5 C81.5 23.2 86.5 23.3 90 25 C93.5 23.3 98.5 23.2 101.5 24.5 V15.4 C98.5 14 93.5 13.8 90 15.5 Z"
            fill="none"
            stroke="url(#oakBrass)"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <line x1="90" y1="15.5" x2="90" y2="25" stroke="url(#oakBrass)" strokeWidth="1.1" />
        </svg>
      </div>
    </div>
  );
});

export const WoodOakBottomApron: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none relative z-10 flex items-start justify-between px-6 sm:px-12 md:px-16 -mt-[2px]"
      aria-hidden="true"
    >
      <div className="bookcase-foot-oak">
        <span className="bookcase-foot-oak-shoe" />
      </div>
      <div className="bookcase-apron-oak">
        <span className="bookcase-apron-oak-plate" />
      </div>
      <div className="bookcase-foot-oak">
        <span className="bookcase-foot-oak-shoe" />
      </div>
    </div>
  );
});

/* ==========================================================================
   2. DIGITAL NEON — CONTEMPORARY GALLERY (BRUSHED ALUMINUM & LIGHT DIFFUSER)
   ========================================================================== */

export const DigitalNeonCrownCrest: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[22px] sm:h-[26px]"
      aria-hidden="true"
    >
      <div className="bookcase-pediment-neon flex items-center justify-center">
        <svg viewBox="0 0 180 28" className="w-[128px] sm:w-[168px] h-[20px] sm:h-[24px] -mt-[4px]">
          <defs>
            <linearGradient id="neonBar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0" />
              <stop offset="30%" stopColor="#67e8f9" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#f0abfc" />
              <stop offset="100%" stopColor="#f0abfc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="12" y1="15" x2="72" y2="15" stroke="url(#neonBar)" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="108" y1="15" x2="168" y2="15" stroke="url(#neonBar)" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="90,5 100,15 90,25 80,15" fill="#170d2e" stroke="url(#neonBar)" strokeWidth="1.6" />
          <polygon points="90,10 95,15 90,20 85,15" fill="#e0f2fe" opacity="0.9" />
        </svg>
      </div>
    </div>
  );
});

export const DigitalNeonBottomApron: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none relative z-10 flex items-start justify-between px-6 sm:px-12 md:px-16 -mt-[2px]"
      aria-hidden="true"
    >
      <div className="bookcase-foot-neon" />
      <div className="bookcase-apron-neon">
        <span className="bookcase-apron-neon-strip" />
      </div>
      <div className="bookcase-foot-neon" />
    </div>
  );
});

/* ==========================================================================
   3. FANTASY GOLD — ROYAL MAHOGANY, GILT SCROLLWORK & AQUAMARINE CABOCHON
   ========================================================================== */

export const FantasyGoldCrownCrest: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-center h-[30px] sm:h-[38px]"
      aria-hidden="true"
    >
      <div className="bookcase-pediment-mahogany flex items-center justify-center">
        <span className="bookcase-pediment-mahogany-step" />
        <svg
          viewBox="0 0 210 46"
          className="w-[146px] sm:w-[192px] h-[34px] sm:h-[42px] -mt-[14px] sm:-mt-[17px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.72)]"
        >
          <defs>
            <linearGradient id="fgBrass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>
            <radialGradient id="fgAqua" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#7dd3fc" />
              <stop offset="76%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#082f49" />
            </radialGradient>
          </defs>
          {/* Symmetrical gilded classical filigree scroll arms */}
          <path
            d="M84 31 C68 25 56 17 40 24 C32 27 25 27 18 22 M44 23 C49 16 58 17 57 24"
            fill="none"
            stroke="url(#fgBrass)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M126 31 C142 25 154 17 170 24 C178 27 185 27 192 22 M166 23 C161 16 152 17 153 24"
            fill="none"
            stroke="url(#fgBrass)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Small laurel leaf flourishes */}
          <circle cx="14" cy="21" r="2.2" fill="url(#fgBrass)" />
          <circle cx="196" cy="21" r="2.2" fill="url(#fgBrass)" />
          {/* Mahogany & gold central keystone bezel */}
          <path d="M90 12 L105 4 L120 12 L117 36 H93 Z" fill="#2d1508" stroke="url(#fgBrass)" strokeWidth="2" strokeLinejoin="round" />
          {/* Faceted aquamarine jewel */}
          <polygon points="105,11 114,22 105,33 96,22" fill="url(#fgAqua)" stroke="#e0f2fe" strokeWidth="1" strokeLinejoin="round" />
          <polygon points="105,11 114,22 105,23" fill="#e0f2fe" opacity="0.48" />
          <polygon points="105,11 96,22 105,23" fill="#ffffff" opacity="0.62" />
        </svg>
      </div>
    </div>
  );
});

/**
 * Symmetrical gilded corner brackets mounted flush on the wide upper mahogany pilasters.
 */
export const FantasyGoldBotanicalVine: React.FC = memo(() => {
  const GiltCorner: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
    <div
      className={`pointer-events-none select-none hidden sm:flex absolute top-[38px] z-30 items-center justify-center w-[24px] h-[42px] ${
        side === 'left' ? 'left-[18px]' : 'right-[18px]'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 44" className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.68)]">
        <path
          d="M12 2 L19 10 L12 18 L5 10 Z"
          fill="#2d1508"
          stroke="#eab308"
          strokeWidth="1.4"
        />
        <polygon points="12,6 15.5,10 12,14 8.5,10" fill="#38bdf8" stroke="#fef9c3" strokeWidth="0.6" />
        <path d="M12 18 V32 M7 24 Q12 29 17 24" fill="none" stroke="#eab308" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
        <circle cx="12" cy="36" r="2.2" fill="#eab308" />
      </svg>
    </div>
  );

  return (
    <>
      <GiltCorner side="left" />
      <GiltCorner side="right" />
    </>
  );
});

export const FantasyGoldBottomApron: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none relative z-20 flex items-start justify-between px-5 sm:px-10 md:px-16 -mt-[2px]"
      aria-hidden="true"
    >
      <div className="bookcase-foot-mahogany" />
      <div className="bookcase-apron-mahogany">
        <svg viewBox="0 0 96 18" className="w-18 sm:w-22 h-3.5 sm:h-4">
          <line x1="6" y1="9" x2="36" y2="9" stroke="#eab308" strokeOpacity="0.65" strokeWidth="1.1" />
          <polygon points="48,3 54,9 48,15 42,9" fill="#38bdf8" stroke="#fef08a" strokeWidth="1.1" />
          <line x1="60" y1="9" x2="90" y2="9" stroke="#eab308" strokeOpacity="0.65" strokeWidth="1.1" />
        </svg>
      </div>
      <div className="bookcase-foot-mahogany bookcase-foot-flip" />
    </div>
  );
});

/* ==========================================================================
   4. DARK GOTHIC — EBONY OAK, PEWTER CATHEDRAL TRACERY & RUBY CLASP
   ========================================================================== */

export const DarkGothicCrownCrest: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 flex items-end justify-between px-4 sm:px-8 h-[32px] sm:h-[40px]"
      aria-hidden="true"
    >
      {/* Left compact gothic finial cap */}
      <span className="bookcase-finial-ebony flex items-start justify-center">
        <svg viewBox="0 0 24 22" className="w-4 h-4 -mt-2.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
          <path d="M12 1 L17 12 L14 21 H10 L7 12 Z" fill="#241e28" stroke="#a1a1aa" strokeWidth="1" />
          <circle cx="12" cy="11" r="1.8" fill="#e11d48" />
        </svg>
      </span>

      {/* Center cathedral lancet pediment with tarnished-pewter tracery & ruby diamond */}
      <div className="bookcase-pediment-ebony flex items-center justify-center">
        <span className="bookcase-pediment-ebony-arch" />
        <svg
          viewBox="0 0 180 42"
          className="w-[128px] sm:w-[168px] h-[30px] sm:h-[38px] -mt-[8px] sm:-mt-[10px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]"
        >
          <defs>
            <linearGradient id="dgPewter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e4e4e7" />
              <stop offset="50%" stopColor="#71717a" />
              <stop offset="100%" stopColor="#27272a" />
            </linearGradient>
            <radialGradient id="dgRubyCut" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#ffe4e6" />
              <stop offset="38%" stopColor="#e11d48" />
              <stop offset="80%" stopColor="#881337" />
              <stop offset="100%" stopColor="#4c0519" />
            </radialGradient>
          </defs>
          {/* Symmetrical gothic tracery arches */}
          <path
            d="M28 34 Q54 22 76 18 M152 34 Q126 22 104 18"
            fill="none"
            stroke="url(#dgPewter)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Lancet frame */}
          <path d="M90 3 Q105 14 108 32 H72 Q75 14 90 3 Z" fill="#120e15" stroke="url(#dgPewter)" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Faceted crimson ruby emblem */}
          <polygon points="90,12 99,22 90,32 81,22" fill="url(#dgRubyCut)" stroke="#fda4af" strokeWidth="0.9" strokeLinejoin="round" />
          <polygon points="90,12 81,22 90,22" fill="#ffffff" opacity="0.38" />
        </svg>
      </div>

      {/* Right compact gothic finial cap */}
      <span className="bookcase-finial-ebony flex items-start justify-center">
        <svg viewBox="0 0 24 22" className="w-4 h-4 -mt-2.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
          <path d="M12 1 L17 12 L14 21 H10 L7 12 Z" fill="#241e28" stroke="#a1a1aa" strokeWidth="1" />
          <circle cx="12" cy="11" r="1.8" fill="#e11d48" />
        </svg>
      </span>
    </div>
  );
});

/**
 * Symmetrical tarnished-pewter gothic rosette medallions flush on the upper side pilasters.
 */
export const DarkGothicRoseVines: React.FC = memo(() => {
  const PewterRosette: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
    <div
      className={`pointer-events-none select-none hidden sm:flex absolute top-[40px] z-30 items-center justify-center w-[22px] h-[40px] ${
        side === 'left' ? 'left-[18px]' : 'right-[18px]'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 22 42" className="w-full h-full drop-shadow-[0_2px_5px_rgba(0,0,0,0.85)]">
        <polygon points="11,2 19,10 11,18 3,10" fill="#17131a" stroke="#a1a1aa" strokeWidth="1.2" />
        <circle cx="11" cy="10" r="3" fill="#be123c" stroke="#fda4af" strokeWidth="0.6" />
        <line x1="11" y1="18" x2="11" y2="31" stroke="#a1a1aa" strokeOpacity="0.65" strokeWidth="1" />
        <polygon points="11,31 14.5,35.5 11,40 7.5,35.5" fill="#9f1239" stroke="#a1a1aa" strokeWidth="0.9" />
      </svg>
    </div>
  );

  return (
    <>
      <PewterRosette side="left" />
      <PewterRosette side="right" />
    </>
  );
});

export const DarkGothicBottomApron: React.FC = memo(() => {
  return (
    <div
      className="pointer-events-none select-none relative z-20 flex items-start justify-between px-5 sm:px-10 md:px-16 -mt-[2px]"
      aria-hidden="true"
    >
      <div className="bookcase-foot-ebony" />
      <div className="bookcase-apron-ebony">
        <svg viewBox="0 0 92 18" className="w-18 sm:w-22 h-3.5 sm:h-4">
          <line x1="6" y1="9" x2="35" y2="9" stroke="#a1a1aa" strokeOpacity="0.55" strokeWidth="1" />
          <polygon points="46,3 52,9 46,15 40,9" fill="#be123c" stroke="#a1a1aa" strokeWidth="1" />
          <line x1="57" y1="9" x2="86" y2="9" stroke="#a1a1aa" strokeOpacity="0.55" strokeWidth="1" />
        </svg>
      </div>
      <div className="bookcase-foot-ebony bookcase-foot-flip" />
    </div>
  );
});

/* ==========================================================================
   5. UNIFIED SHELF-FRONT HARDWARE INLAY (TIDY SIGNATURE CENTERPIECE PER THEME)
   ========================================================================== */

export const ShelfFrontCenterInlay: React.FC<{ style: ShelfStyle }> = memo(({ style }) => {
  if (
    style === 'kids-treehouse' ||
    style === 'kids-galaxy' ||
    style === 'kids-arcade' ||
    style === 'kids-fairy'
  ) {
    return <KidsShelfFrontInlay style={style} />;
  }

  if (style === 'kawaii-bat') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[140px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 28 12" className="w-6 h-2.5 shrink-0 opacity-85">
          <path d="M10 6 Q5 2 1 5 Q4 8 8 8 Z M18 6 Q23 2 27 5 Q24 8 20 8 Z" fill="#c4b5fd" />
          <path d="M15.2 2.2 A3.8 3.8 0 1 0 15.5 9.6 A3 3 0 1 1 15.2 2.2 Z" fill="#f3e8ff" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }

  if (style === 'fantasy-gold') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[140px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 28 12" className="w-6 h-2.5 shrink-0 opacity-90">
          <line x1="1" y1="6" x2="9" y2="6" stroke="#eab308" strokeWidth="1" />
          <polygon points="14,1.5 18.5,6 14,10.5 9.5,6" fill="#38bdf8" stroke="#fef08a" strokeWidth="1" />
          <line x1="19" y1="6" x2="27" y2="6" stroke="#eab308" strokeWidth="1" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }

  if (style === 'dark-gothic') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[140px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 28 12" className="w-6 h-2.5 shrink-0 opacity-90">
          <line x1="1" y1="6" x2="9" y2="6" stroke="#a1a1aa" strokeWidth="1" />
          <polygon points="14,1.5 18.5,6 14,10.5 9.5,6" fill="#be123c" stroke="#d4d4d8" strokeWidth="1" />
          <line x1="19" y1="6" x2="27" y2="6" stroke="#a1a1aa" strokeWidth="1" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }

  if (style === 'digital-neon') {
    return (
      <div className="flex items-center gap-2 flex-1 max-w-[160px]" aria-hidden="true">
        <span className="bookcase-plank-groove" />
        <svg viewBox="0 0 30 10" className="w-6 h-2 shrink-0 opacity-90">
          <line x1="1" y1="5" x2="10" y2="5" stroke="#67e8f9" strokeWidth="1.2" />
          <polygon points="15,1.5 18.5,5 15,8.5 11.5,5" fill="#e0f2fe" stroke="#f0abfc" strokeWidth="0.9" />
          <line x1="20" y1="5" x2="29" y2="5" stroke="#f0abfc" strokeWidth="1.2" />
        </svg>
        <span className="bookcase-plank-groove" />
      </div>
    );
  }

  // wood-oak classic antique brass inlay bar
  return (
    <div className="flex items-center gap-2 flex-1 max-w-[130px]" aria-hidden="true">
      <span className="bookcase-plank-groove" />
      <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#855a25] via-[#f5dc8f] to-[#855a25] opacity-75 shrink-0" />
      <span className="bookcase-plank-groove" />
    </div>
  );
});

/**
 * Flush tiny vertical rivet / trim ticks along the outer bookcase pillars for wood-oak and digital-neon.
 */
export const SimplePilasterAccents: React.FC<{ style: ShelfStyle }> = memo(({ style }) => {
  if (style !== 'wood-oak' && style !== 'digital-neon') return null;

  const isNeon = style === 'digital-neon';
  return (
    <>
      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          className={`pointer-events-none select-none hidden sm:flex absolute top-[34px] z-30 flex-col items-center gap-1 ${
            side === 'left' ? 'left-[14px]' : 'right-[14px]'
          } w-[18px]`}
          aria-hidden="true"
        >
          {isNeon ? (
            <>
              <span className="w-[2px] h-5 rounded-full bg-gradient-to-b from-cyan-300 via-white to-fuchsia-300 opacity-75" />
              <span className="w-1.5 h-1.5 rotate-45 bg-cyan-200 opacity-85" />
            </>
          ) : (
            <>
              <span className="w-2.5 h-2.5 rounded-full border border-[#d4a04a]/75 bg-[#2b190d] flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-[#f5dc8f]/85" />
              </span>
              <span className="w-[1px] h-4 bg-[#d4a04a]/45" />
            </>
          )}
        </div>
      ))}
    </>
  );
});
