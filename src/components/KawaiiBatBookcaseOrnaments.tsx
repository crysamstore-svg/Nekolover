import React, { memo, useId } from 'react';

/**
 * Peeking Kawaii Bat-Cat perched on top of the arched matte plum bookcase.
 */
export const KawaiiBatCrownCompanion: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  return (
    <div
      className="pointer-events-none select-none absolute top-0 left-1/2 -translate-x-1/2 z-30 w-[205px] sm:w-[264px] md:w-[294px] h-[68px] sm:h-[86px] md:h-[96px] flex items-end justify-center drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 360 124" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`batBody-${uid}`} cx="48%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#58486c" />
            <stop offset="55%" stopColor="#2c2238" />
            <stop offset="100%" stopColor="#16101e" />
          </radialGradient>
          <linearGradient id={`batWing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4c3e5e" />
            <stop offset="55%" stopColor="#271e33" />
            <stop offset="100%" stopColor="#140e1c" />
          </linearGradient>
          <linearGradient id={`batEarInner-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e5a9c8" />
            <stop offset="100%" stopColor="#8d5575" />
          </linearGradient>
          <radialGradient id={`batEyeIris-${uid}`} cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#f3b89b" />
            <stop offset="45%" stopColor="#865872" />
            <stop offset="85%" stopColor="#24182d" />
            <stop offset="100%" stopColor="#120c18" />
          </radialGradient>
        </defs>

        {/* Left Bat Wing */}
        <g>
          <path
            d="M126 84 C98 58 64 52 18 76 C22 86 24 94 14 102 C38 98 48 103 52 110 C68 101 82 103 90 110 C104 101 116 102 128 104 Z"
            fill={`url(#batWing-${uid})`}
            stroke="#64517b"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M124 85 C94 69 58 68 25 83" fill="none" stroke="#6d5886" strokeWidth="2.2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M118 89 C92 84 68 89 53 107" fill="none" stroke="#5b4870" strokeWidth="1.8" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M121 94 C102 93 93 98 90 107" fill="none" stroke="#5b4870" strokeWidth="1.6" strokeOpacity="0.5" strokeLinecap="round" />
        </g>

        {/* Right Bat Wing */}
        <g>
          <path
            d="M234 84 C262 58 296 52 342 76 C338 86 336 94 346 102 C322 98 312 103 308 110 C292 101 278 103 270 110 C256 101 244 102 232 104 Z"
            fill={`url(#batWing-${uid})`}
            stroke="#64517b"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M236 85 C266 69 302 68 335 83" fill="none" stroke="#6d5886" strokeWidth="2.2" strokeOpacity="0.55" strokeLinecap="round" />
          <path d="M242 89 C268 84 292 89 307 107" fill="none" stroke="#5b4870" strokeWidth="1.8" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M239 94 C258 93 267 98 270 107" fill="none" stroke="#5b4870" strokeWidth="1.6" strokeOpacity="0.5" strokeLinecap="round" />
        </g>

        {/* Left & Right Cat Ears */}
        <path
          d="M126 56 C122 30 128 15 137 14 C146 14 157 26 164 42 Z"
          fill={`url(#batBody-${uid})`}
          stroke="#6b5882"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path d="M133 50 C131 33 135 23 140 23 C145 23 152 32 156 44 Z" fill={`url(#batEarInner-${uid})`} opacity="0.88" />

        <path
          d="M234 56 C238 30 232 15 223 14 C214 14 203 26 196 42 Z"
          fill={`url(#batBody-${uid})`}
          stroke="#6b5882"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path d="M227 50 C229 33 225 23 220 23 C215 23 208 32 204 44 Z" fill={`url(#batEarInner-${uid})`} opacity="0.88" />

        {/* Peeking Round Head Resting on Arch */}
        <path
          d="M121 76 C121 44 146 33 180 33 C214 33 239 44 239 76 C239 98 220 113 180 113 C140 113 121 98 121 76 Z"
          fill={`url(#batBody-${uid})`}
          stroke="#725f8a"
          strokeOpacity="0.5"
          strokeWidth="1.6"
        />

        {/* Soft Top Head Rim Highlight */}
        <path
          d="M142 44 Q180 35 218 44"
          fill="none"
          stroke="#c4b5fd"
          strokeOpacity="0.28"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Cute Glossy Kawaii Eyes */}
        <g>
          {/* Left Eye */}
          <circle cx="151" cy="77" r="14" fill="#120c18" />
          <circle cx="151" cy="77.5" r="12.5" fill={`url(#batEyeIris-${uid})`} />
          <circle cx="151" cy="75" r="8.2" fill="#120c18" opacity="0.72" />
          <circle cx="145.5" cy="71" r="4" fill="#ffffff" />
          <circle cx="156" cy="83.5" r="1.8" fill="#fef3c7" opacity="0.85" />

          {/* Right Eye */}
          <circle cx="209" cy="77" r="14" fill="#120c18" />
          <circle cx="209" cy="77.5" r="12.5" fill={`url(#batEyeIris-${uid})`} />
          <circle cx="209" cy="75" r="8.2" fill="#120c18" opacity="0.72" />
          <circle cx="203.5" cy="71" r="4" fill="#ffffff" />
          <circle cx="214" cy="83.5" r="1.8" fill="#fef3c7" opacity="0.85" />
        </g>

        {/* Blush Cheeks */}
        <ellipse cx="137" cy="91" rx="7.5" ry="4" fill="#f472b6" opacity="0.45" />
        <ellipse cx="223" cy="91" rx="7.5" ry="4" fill="#f472b6" opacity="0.45" />

        {/* Tiny Kitty Nose & Smile */}
        <polygon points="178,84 182,84 180,86.5" fill="#e9d5ff" opacity="0.85" />
        <path
          d="M174 88 Q177 92 180 88 Q183 92 186 88"
          fill="none"
          stroke="#e9d5ff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        />
      </svg>
    </div>
  );
});

/**
 * Top-left matte plum Cat Planter with trailing purple heart-shaped ivy vines.
 */
export const KawaiiBatHangingPlanter: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const HeartLeaf: React.FC<{
    x: number;
    y: number;
    scale?: number;
    rotate?: number;
    tone?: 'bright' | 'mid' | 'deep';
  }> = ({ x, y, scale = 1, rotate = 0, tone = 'mid' }) => {
    const grad =
      tone === 'bright'
        ? `url(#leafBright-${uid})`
        : tone === 'deep'
        ? `url(#leafDeep-${uid})`
        : `url(#leafMid-${uid})`;
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
        <path
          d="M0 13 C-10 6 -15 -3 -9 -10 C-4 -15 0 -10 0 -7 C0 -10 4 -15 9 -10 C15 -3 10 6 0 13 Z"
          fill={grad}
          stroke="#d8b4fe"
          strokeOpacity="0.38"
          strokeWidth="0.9"
        />
        <path d="M0 -6 L0 10" stroke="#e9d5ff" strokeOpacity="0.4" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <div
      className="pointer-events-none select-none absolute top-6 sm:top-8 md:top-9 -left-1.5 sm:-left-3 z-30 w-[92px] sm:w-[124px] md:w-[140px] h-[210px] sm:h-[276px] md:h-[306px] drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 140 300" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`potPlum-${uid}`} cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#584470" />
            <stop offset="60%" stopColor="#2b1f3b" />
            <stop offset="100%" stopColor="#160f20" />
          </radialGradient>
          <linearGradient id={`leafBright-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="60%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#3b0764" />
          </linearGradient>
          <linearGradient id={`leafMid-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="65%" stopColor="#581c87" />
            <stop offset="100%" stopColor="#2e1065" />
          </linearGradient>
          <linearGradient id={`leafDeep-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6b21a8" />
            <stop offset="70%" stopColor="#3b0764" />
            <stop offset="100%" stopColor="#1e1035" />
          </linearGradient>
        </defs>

        {/* Trailing Vine Stems */}
        <path d="M55 68 Q30 112 24 166 Q19 216 33 272" fill="none" stroke="#581c87" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M72 72 Q54 118 52 168 Q51 206 43 240" fill="none" stroke="#6b21a8" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M88 68 Q94 114 82 152" fill="none" stroke="#4c1d95" strokeWidth="2" strokeLinecap="round" />

        {/* Crown Bush Leaves above the Pot */}
        <HeartLeaf x={48} y={32} scale={1.05} rotate={-28} tone="deep" />
        <HeartLeaf x={76} y={24} scale={1.1} rotate={12} tone="mid" />
        <HeartLeaf x={102} y={38} scale={0.95} rotate={40} tone="deep" />
        <HeartLeaf x={34} y={52} scale={1.15} rotate={-52} tone="mid" />
        <HeartLeaf x={64} y={44} scale={1.2} rotate={-8} tone="bright" />
        <HeartLeaf x={92} y={50} scale={1.05} rotate={24} tone="bright" />

        {/* Matte Plum Cat-Face Planter Pot */}
        <g transform="translate(38, 52)">
          <path
            d="M6 12 C4 2 62 2 60 12 L56 38 C54 52 12 52 10 38 Z"
            fill={`url(#potPlum-${uid})`}
            stroke="#7e5ea3"
            strokeOpacity="0.45"
            strokeWidth="1.4"
          />
          <ellipse cx="33" cy="11" rx="27" ry="6" fill="#211730" stroke="#7e5ea3" strokeOpacity="0.35" strokeWidth="1" />
          {/* Cute Pastel Cat Silhouette Emblem on Pot */}
          <g transform="translate(33, 30)">
            <polygon points="-9,-4 -10,-12 -3,-7" fill="#c084fc" />
            <polygon points="9,-4 10,-12 3,-7" fill="#c084fc" />
            <ellipse cx="0" cy="0" rx="10.5" ry="8" fill="#c084fc" />
            <circle cx="-4" cy="-0.5" r="1.3" fill="#241636" />
            <circle cx="4" cy="-0.5" r="1.3" fill="#241636" />
            <path d="M-2 2.5 Q0 4.5 2 2.5" fill="none" stroke="#241636" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </g>

        {/* Cascading Trailing Purple Heart Leaves */}
        <HeartLeaf x={32} y={96} scale={1.15} rotate={-32} tone="bright" />
        <HeartLeaf x={64} y={102} scale={1.0} rotate={18} tone="mid" />
        <HeartLeaf x={90} y={106} scale={0.95} rotate={34} tone="deep" />
        <HeartLeaf x={22} y={136} scale={1.25} rotate={-16} tone="mid" />
        <HeartLeaf x={52} y={138} scale={1.05} rotate={20} tone="bright" />
        <HeartLeaf x={82} y={146} scale={0.85} rotate={12} tone="mid" />
        <HeartLeaf x={28} y={178} scale={1.2} rotate={-22} tone="bright" />
        <HeartLeaf x={50} y={188} scale={0.95} rotate={15} tone="deep" />
        <HeartLeaf x={22} y={220} scale={1.05} rotate={-10} tone="mid" />
        <HeartLeaf x={44} y={236} scale={0.9} rotate={24} tone="bright" />
        <HeartLeaf x={34} y={272} scale={1.0} rotate={-4} tone="bright" />
      </svg>
    </div>
  );
});

/**
 * Two chunky rounded plum feet protruding under the bottom corners, each with a lavender heart.
 */
export const KawaiiBatCabinetFeet: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const FootSvg: React.FC = () => (
    <svg viewBox="0 0 88 52" className="w-16 sm:w-20 md:w-24 h-9 sm:h-11 md:h-12 drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)]" aria-hidden="true">
      <defs>
        <radialGradient id={`footPlum-${uid}`} cx="42%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#4c3c60" />
          <stop offset="58%" stopColor="#261c34" />
          <stop offset="100%" stopColor="#120c1a" />
        </radialGradient>
        <linearGradient id={`footHeart-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <path
        d="M8 0 H80 L73 32 C70 45 58 49 44 49 C30 49 18 45 15 32 Z"
        fill={`url(#footPlum-${uid})`}
        stroke="#6a5485"
        strokeOpacity="0.4"
        strokeWidth="1.4"
      />
      {/* Embossed Pastel Lavender Heart */}
      <path
        d="M44 37 C36 31 32 25 36 20 C39 17 43 19 44 21.5 C45 19 49 17 52 20 C56 25 52 31 44 37 Z"
        fill={`url(#footHeart-${uid})`}
        stroke="#f3e8ff"
        strokeOpacity="0.55"
        strokeWidth="0.9"
      />
    </svg>
  );

  return (
    <div
      className="pointer-events-none select-none flex items-start justify-between px-8 sm:px-16 md:px-24 -mt-1.5 relative z-10"
      aria-hidden="true"
    >
      <FootSvg />
      <FootSvg />
    </div>
  );
});
