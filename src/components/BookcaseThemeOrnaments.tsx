import React, { memo, useId } from 'react';

/* ==========================================================================
   1. FANTASY FILIGREE GOLD & AQUA CRYSTAL BOOKCASE ORNAMENTS
   ========================================================================== */

/**
 * Ornate baroque golden filigree crest with a glowing faceted aqua crystal jewel
 * centered atop the curved Fantasy Gold bookcase.
 */
export const FantasyGoldCrownCrest: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      className="pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 z-30 w-[230px] sm:w-[310px] md:w-[350px] h-[66px] sm:h-[82px] md:h-[92px] flex items-end justify-center drop-shadow-[0_10px_18px_rgba(0,0,0,0.68)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 380 112" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`fgGold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="35%" stopColor="#eab308" />
            <stop offset="72%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <linearGradient id={`fgPatina-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#99f6e4" />
            <stop offset="55%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
          <radialGradient id={`fgCrystal-${uid}`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="32%" stopColor="#bae6fd" />
            <stop offset="68%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>
        </defs>

        {/* Backing scrolled baroque arch pediment */}
        <path
          d="M28 106 C64 98 86 78 122 52 C148 34 166 12 190 6 C214 12 232 34 258 52 C294 78 316 98 352 106 L342 111 L38 111 Z"
          fill={`url(#fgPatina-${uid})`}
          stroke={`url(#fgGold-${uid})`}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Carved golden scroll filigree arms */}
        <path
          d="M46 104 C74 96 92 78 118 66 C132 60 142 68 136 78 C131 86 118 84 120 75"
          fill="none"
          stroke={`url(#fgGold-${uid})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M334 104 C306 96 288 78 262 66 C248 60 238 68 244 78 C249 86 262 84 260 75"
          fill="none"
          stroke={`url(#fgGold-${uid})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M112 96 C128 74 148 48 190 20 C232 48 252 74 268 96"
          fill="none"
          stroke={`url(#fgGold-${uid})`}
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Central golden bezel halo */}
        <ellipse
          cx="190"
          cy="62"
          rx="32"
          ry="40"
          fill="#134e4a"
          stroke={`url(#fgGold-${uid})`}
          strokeWidth="5"
        />

        {/* Glowing Aqua Faceted Crystal Diamond */}
        <polygon
          points="190,28 211,56 190,94 169,56"
          fill={`url(#fgCrystal-${uid})`}
          stroke="#e0f2fe"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon points="190,28 211,56 190,62" fill="#e0f2fe" opacity="0.55" />
        <polygon points="190,28 169,56 190,62" fill="#ffffff" opacity="0.7" />
        <polygon points="190,94 211,56 190,62" fill="#0284c7" opacity="0.55" />

        {/* Small lower accent diamond */}
        <polygon
          points="190,96 198,104 190,111 182,104"
          fill={`url(#fgCrystal-${uid})`}
          stroke={`url(#fgGold-${uid})`}
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
});

/**
 * Cascading top-left botanical emerald ivy & crisp white daisy blossoms.
 */
export const FantasyGoldBotanicalVine: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const WhiteDaisy: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({
    x,
    y,
    scale = 1,
    rot = 0,
  }) => (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
        <ellipse
          key={ang}
          cx="0"
          cy="-9"
          rx="4"
          ry="7.5"
          transform={`rotate(${ang})`}
          fill="#fffef7"
          stroke="#e5e7eb"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="0" cy="0" r="4.8" fill="#f59e0b" stroke="#b45309" strokeWidth="0.8" />
      <circle cx="-1.2" cy="-1.2" r="1.4" fill="#fef3c7" opacity="0.85" />
    </g>
  );

  const EmeraldLeaf: React.FC<{ x: number; y: number; scale?: number; rot?: number; dark?: boolean }> = ({
    x,
    y,
    scale = 1,
    rot = 0,
    dark = false,
  }) => (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d="M0 14 C-10 6 -12 -6 0 -14 C12 -6 10 6 0 14 Z"
        fill={dark ? `url(#fgLeafDark-${uid})` : `url(#fgLeafBright-${uid})`}
        stroke="#064e3b"
        strokeWidth="0.9"
      />
      <path d="M0 -11 L0 11" stroke="#bbf7d0" strokeOpacity="0.45" strokeWidth="0.9" />
    </g>
  );

  return (
    <div
      className="pointer-events-none select-none absolute top-4 sm:top-6 -left-2 sm:-left-4 z-30 w-[108px] sm:w-[144px] md:w-[162px] h-[220px] sm:h-[280px] md:h-[315px] drop-shadow-[0_10px_16px_rgba(0,0,0,0.62)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 310" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`fgLeafBright-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="55%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id={`fgLeafDark-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="60%" stopColor="#166534" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>

        {/* Trailing Vine Stems */}
        <path d="M98 22 Q56 44 38 96 Q24 148 34 218 Q38 258 28 292" fill="none" stroke="#166534" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M84 36 Q52 72 56 128 Q62 178 48 226" fill="none" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
        <path d="M112 20 Q126 52 108 88" fill="none" stroke="#166534" strokeWidth="1.9" strokeLinecap="round" />

        {/* Foliage Cluster */}
        <EmeraldLeaf x={92} y={24} scale={1.15} rot={-38} dark />
        <EmeraldLeaf x={66} y={32} scale={1.2} rot={-62} />
        <EmeraldLeaf x={118} y={32} scale={1.0} rot={28} dark />
        <EmeraldLeaf x={44} y={54} scale={1.25} rot={-48} dark />
        <EmeraldLeaf x={78} y={56} scale={1.1} rot={16} />
        <EmeraldLeaf x={32} y={88} scale={1.1} rot={-22} />
        <EmeraldLeaf x={58} y={92} scale={1.05} rot={32} dark />
        <EmeraldLeaf x={106} y={76} scale={0.95} rot={42} />
        <EmeraldLeaf x={26} y={134} scale={1.0} rot={-18} dark />
        <EmeraldLeaf x={52} y={142} scale={0.9} rot={22} />
        <EmeraldLeaf x={32} y={182} scale={0.95} rot={-26} />
        <EmeraldLeaf x={48} y={208} scale={0.85} rot={28} dark />
        <EmeraldLeaf x={32} y={248} scale={0.9} rot={-12} />
        <EmeraldLeaf x={28} y={284} scale={0.8} rot={10} dark />

        {/* Crisp White Star-Daisy Blossoms */}
        <WhiteDaisy x={84} y={26} scale={1.05} rot={12} />
        <WhiteDaisy x={56} y={56} scale={1.15} rot={-18} />
        <WhiteDaisy x={106} y={48} scale={0.88} rot={25} />
        <WhiteDaisy x={38} y={102} scale={0.92} rot={8} />
        <WhiteDaisy x={74} y={78} scale={0.82} rot={-30} />
      </svg>
    </div>
  );
});

/**
 * Baroque golden carved apron & lion-paw feet with central faceted aqua jewel.
 */
export const FantasyGoldBottomApron: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const PawFoot: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
    <svg
      viewBox="0 0 92 54"
      className={`w-16 sm:w-20 md:w-24 h-9 sm:h-11 md:h-12 drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)] ${
        flip ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`fgFoot-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>
      <path
        d="M12 0 H82 L76 26 C73 39 64 49 48 50 L20 50 C10 50 7 40 13 30 C16 25 14 14 12 0 Z"
        fill={`url(#fgFoot-${uid})`}
        stroke="#fef08a"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
      <path d="M26 30 Q36 22 48 30 M20 48 V39 M34 49 V38 M48 49 V39" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );

  return (
    <div
      className="pointer-events-none select-none relative z-20 flex items-start justify-between px-4 sm:px-10 md:px-16 -mt-1.5"
      aria-hidden="true"
    >
      <PawFoot />
      <svg viewBox="0 0 180 56" className="w-28 sm:w-40 md:w-48 h-9 sm:h-12 -mt-0.5 drop-shadow-[0_8px_12px_rgba(0,0,0,0.8)]">
        <defs>
          <linearGradient id={`fgApron-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <radialGradient id={`fgApronGem-${uid}`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>
        </defs>
        <path
          d="M6 2 H174 C156 18 134 30 90 52 C46 30 24 18 6 2 Z"
          fill={`url(#fgApron-${uid})`}
          stroke="#fef08a"
          strokeOpacity="0.65"
          strokeWidth="1.6"
        />
        <polygon
          points="90,8 104,24 90,42 76,24"
          fill={`url(#fgApronGem-${uid})`}
          stroke="#e0f2fe"
          strokeWidth="1.4"
        />
      </svg>
      <PawFoot flip />
    </div>
  );
});

/* ==========================================================================
   2. DARK ROMANCE GOTHIC OBSIDIAN & CRIMSON ROSE BOOKCASE ORNAMENTS
   ========================================================================== */

/**
 * Carved obsidian gothic filigree crown with a glowing ruby heart crystal,
 * twin corner spires/finials, and dripping black pillar candles top-right.
 */
export const DarkGothicCrownCrest: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-0 z-30 h-[72px] sm:h-[90px] md:h-[100px] flex items-end justify-between px-3 sm:px-8 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      {/* Left Gothic Finial Spire */}
      <svg viewBox="0 0 68 96" className="w-11 sm:w-14 md:w-16 h-16 sm:h-20 overflow-visible">
        <defs>
          <linearGradient id={`dgObsidianL-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3f3b43" />
            <stop offset="55%" stopColor="#1b181d" />
            <stop offset="100%" stopColor="#09070a" />
          </linearGradient>
        </defs>
        <path
          d="M22 94 L24 44 L34 8 L44 44 L46 94 Z"
          fill={`url(#dgObsidianL-${uid})`}
          stroke="#71717a"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <rect x="16" y="64" width="36" height="8" rx="3" fill="#18141a" stroke="#52525b" strokeWidth="1" />
        <circle cx="34" cy="40" r="4" fill="#9f1239" stroke="#fda4af" strokeWidth="0.8" />
      </svg>

      {/* Center Cathedral Crimson-Heart Crest */}
      <svg viewBox="0 0 280 108" className="w-[180px] sm:w-[240px] md:w-[270px] h-full overflow-visible">
        <defs>
          <linearGradient id={`dgFrame-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3f3a42" />
            <stop offset="50%" stopColor="#1c181f" />
            <stop offset="100%" stopColor="#0b080d" />
          </linearGradient>
          <radialGradient id={`dgRuby-${uid}`} cx="36%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#fecdd3" />
            <stop offset="35%" stopColor="#e11d48" />
            <stop offset="78%" stopColor="#881337" />
            <stop offset="100%" stopColor="#4c0519" />
          </radialGradient>
        </defs>
        <path
          d="M14 104 C56 96 86 74 114 42 C128 26 135 12 140 4 C145 12 152 26 166 42 C194 74 224 96 266 104 Z"
          fill={`url(#dgFrame-${uid})`}
          stroke="#7f7178"
          strokeOpacity="0.55"
          strokeWidth="2.5"
        />
        {/* Filigree thorny arches */}
        <path d="M44 96 C78 86 106 58 140 24 C174 58 202 86 236 96" fill="none" stroke="#a1a1aa" strokeOpacity="0.45" strokeWidth="2.2" />
        <path d="M74 92 C98 84 110 66 140 42 C170 66 182 84 206 92" fill="none" stroke="#9f1239" strokeOpacity="0.6" strokeWidth="2" />

        {/* Central Obsidian Frame + Faceted Ruby Heart */}
        <path
          d="M140 94 C112 78 102 58 112 44 C121 32 135 37 140 45 C145 37 159 32 168 44 C178 58 168 78 140 94 Z"
          fill="#09070a"
          stroke="#a1a1aa"
          strokeOpacity="0.65"
          strokeWidth="2.5"
        />
        <path
          d="M140 88 C118 75 110 59 118 48 C125 39 135 44 140 50 C145 44 155 39 162 48 C170 59 162 75 140 88 Z"
          fill={`url(#dgRuby-${uid})`}
          stroke="#fda4af"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        <ellipse cx="131" cy="54" rx="4.5" ry="2.6" transform="rotate(-24 131 54)" fill="#ffffff" opacity="0.65" />
      </svg>

      {/* Right Corner Twin Black Candles + Gothic Finial */}
      <svg viewBox="0 0 96 104" className="w-16 sm:w-20 md:w-22 h-18 sm:h-24 overflow-visible">
        <defs>
          <radialGradient id={`dgFlame-${uid}`} cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#fde047" />
            <stop offset="75%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`dgWax-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#09070a" />
            <stop offset="48%" stopColor="#27242b" />
            <stop offset="100%" stopColor="#09070a" />
          </linearGradient>
        </defs>

        {/* Right Gothic Spire behind candles */}
        <path d="M58 102 L62 56 L72 24 L82 56 L86 102 Z" fill="#18141a" stroke="#52525b" strokeWidth="1.2" />

        {/* Candle Glow Halos */}
        <circle cx="24" cy="34" r="16" fill={`url(#dgFlame-${uid})`} opacity="0.55" />
        <circle cx="48" cy="18" r="18" fill={`url(#dgFlame-${uid})`} opacity="0.6" />

        {/* Shorter Left Black Pillar Candle */}
        <rect x="14" y="48" width="20" height="54" rx="3" fill={`url(#dgWax-${uid})`} stroke="#52525b" strokeOpacity="0.55" strokeWidth="1" />
        <path d="M16 48 Q20 58 24 51 Q28 60 32 49" fill="#9f1239" opacity="0.7" />
        <path d="M24 24 C29 33 29 41 24 44 C19 41 19 33 24 24 Z" fill="#fde047" stroke="#f97316" strokeWidth="0.9" />
        <ellipse cx="24" cy="37" rx="2.2" ry="4" fill="#ffffff" opacity="0.9" />

        {/* Taller Right Black Pillar Candle */}
        <rect x="37" y="30" width="22" height="72" rx="3" fill={`url(#dgWax-${uid})`} stroke="#71717a" strokeOpacity="0.55" strokeWidth="1" />
        <path d="M39 30 Q43 44 47 34 Q52 46 57 32" fill="#9f1239" opacity="0.75" />
        <path d="M48 6 C53 16 53 25 48 28 C43 25 43 16 48 6 Z" fill="#fde047" stroke="#f97316" strokeWidth="0.9" />
        <ellipse cx="48" cy="20" rx="2.3" ry="4.4" fill="#ffffff" opacity="0.95" />
      </svg>
    </div>
  );
});

/**
 * Velvet crimson rose garlands & dark obsidian thorns draping the left and right bookcase pillars.
 */
export const DarkGothicRoseVines: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const VelvetRose: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <circle cx="0" cy="0" r="17" fill={`url(#dgRoseBase-${uid})`} stroke="#4c0519" strokeWidth="1.2" />
      <path d="M-12 -3 C-10 -13 10 -13 12 -2 C12 7 -4 14 -12 -3 Z" fill="#be123c" />
      <path d="M-8 -4 C-5 -10 6 -9 8 -2 C7 4 -5 7 -8 -4 Z" fill="#e11d48" />
      <path d="M-4 -2 C-2 -6 4 -6 5 -1 C4 3 -3 3 -4 -2 Z" fill="#881337" />
      <path d="M-5 -7 Q0 -10 5 -7" fill="none" stroke="#fda4af" strokeOpacity="0.45" strokeWidth="1" />
    </g>
  );

  const DarkLeaf: React.FC<{ x: number; y: number; rot?: number; scale?: number }> = ({
    x,
    y,
    rot = 0,
    scale = 1,
  }) => (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      <path d="M0 12 C-8 5 -9 -5 0 -12 C9 -5 8 5 0 12 Z" fill="#18141c" stroke="#3f3f46" strokeWidth="0.9" />
      <path d="M0 -9 L0 9" stroke="#71717a" strokeOpacity="0.45" strokeWidth="0.8" />
    </g>
  );

  return (
    <>
      {/* Left Pillar Crimson Rose & Thorn Cascade */}
      <div
        className="pointer-events-none select-none absolute top-10 sm:top-12 -left-2 sm:-left-3.5 z-30 w-[76px] sm:w-[98px] h-[270px] sm:h-[340px] drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 90 320" className="w-full h-full overflow-visible">
          <defs>
            <radialGradient id={`dgRoseBase-${uid}`} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#e11d48" />
              <stop offset="55%" stopColor="#881337" />
              <stop offset="100%" stopColor="#3b0718" />
            </radialGradient>
          </defs>
          <path d="M26 10 Q14 90 22 175 Q16 245 28 308" fill="none" stroke="#27272a" strokeWidth="2.4" strokeLinecap="round" />
          <DarkLeaf x={44} y={24} rot={42} scale={1.1} />
          <DarkLeaf x={16} y={56} rot={-36} scale={1.0} />
          <DarkLeaf x={40} y={78} rot={48} scale={0.95} />
          <DarkLeaf x={14} y={136} rot={-40} scale={1.05} />
          <DarkLeaf x={36} y={178} rot={32} scale={0.95} />
          <DarkLeaf x={16} y={242} rot={-32} scale={1.0} />
          <DarkLeaf x={34} y={286} rot={35} scale={0.95} />

          <VelvetRose x={34} y={32} scale={1.05} />
          <VelvetRose x={20} y={84} scale={0.78} />
          <VelvetRose x={22} y={156} scale={0.86} />
          <VelvetRose x={24} y={266} scale={0.84} />
        </svg>
      </div>

      {/* Right Pillar Crimson Roses & Hanging Ruby Heart Charm */}
      <div
        className="pointer-events-none select-none absolute top-16 sm:top-20 -right-2 sm:-right-3.5 z-30 w-[72px] sm:w-[92px] h-[250px] sm:h-[320px] drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 90 300" className="w-full h-full overflow-visible">
          <path d="M64 12 Q74 88 66 168 Q72 225 60 286" fill="none" stroke="#27272a" strokeWidth="2.4" strokeLinecap="round" />
          <DarkLeaf x={48} y={38} rot={-42} scale={0.95} />
          <DarkLeaf x={74} y={82} rot={36} scale={1.0} />
          <DarkLeaf x={50} y={142} rot={-34} scale={1.05} />
          <DarkLeaf x={72} y={210} rot={34} scale={0.95} />

          <VelvetRose x={60} y={108} scale={0.92} />
          <VelvetRose x={64} y={232} scale={0.88} />

          {/* Hanging Crimson Heart Charm */}
          <line x1="68" y1="126" x2="68" y2="152" stroke="#a1a1aa" strokeWidth="1.2" />
          <path
            d="M68 172 C59 165 56 157 60 152 C63 149 67 151 68 154 C69 151 73 149 76 152 C80 157 77 165 68 172 Z"
            fill="#9f1239"
            stroke="#a1a1aa"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    </>
  );
});

/**
 * Carved obsidian cabriole feet with dangling ruby crystal heart ornament.
 */
export const DarkGothicBottomApron: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const CabrioleFoot: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
    <svg
      viewBox="0 0 84 62"
      className={`w-14 sm:w-18 md:w-20 h-10 sm:h-12 md:h-14 drop-shadow-[0_10px_14px_rgba(0,0,0,0.92)] ${
        flip ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`dgFoot-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3f3b43" />
          <stop offset="55%" stopColor="#1b181f" />
          <stop offset="100%" stopColor="#09070a" />
        </linearGradient>
      </defs>
      <path
        d="M8 0 H74 C60 16 44 26 38 42 C35 50 32 58 24 58 C17 58 14 52 18 46 C22 41 24 32 16 18 Z"
        fill={`url(#dgFoot-${uid})`}
        stroke="#71717a"
        strokeOpacity="0.48"
        strokeWidth="1.4"
      />
    </svg>
  );

  return (
    <div
      className="pointer-events-none select-none relative z-20 flex items-start justify-between px-6 sm:px-14 md:px-20 -mt-1.5"
      aria-hidden="true"
    >
      <CabrioleFoot />
      <svg viewBox="0 0 120 48" className="w-24 sm:w-32 h-8 sm:h-10 -mt-0.5 drop-shadow-[0_8px_12px_rgba(0,0,0,0.9)]">
        <path
          d="M6 2 H114 C94 14 78 18 60 22 C42 18 26 14 6 2 Z"
          fill="#18141c"
          stroke="#71717a"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <path
          d="M60 44 C49 36 45 27 50 21 C54 17 58 19 60 23 C62 19 66 17 70 21 C75 27 71 36 60 44 Z"
          fill="#9f1239"
          stroke="#fda4af"
          strokeOpacity="0.7"
          strokeWidth="1.3"
        />
      </svg>
      <CabrioleFoot flip />
    </div>
  );
});
