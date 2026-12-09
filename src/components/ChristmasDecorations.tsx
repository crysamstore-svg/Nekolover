import React, { memo, useId, useMemo } from 'react';

interface SnowFlakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
  isCrystal: boolean;
  blurPx: number;
}

/**
 * Ambient seasonal snowfall overlay.
 * - Uses pointer-events: none so it never intercepts taps, clicks, or scrolling.
 * - Uses transform/opacity only (GPU-composited).
 * - Automatically hidden inside OLED night mode and prefers-reduced-motion via CSS.
 */
export const SnowfallOverlay: React.FC<{ enabled: boolean }> = memo(({ enabled }) => {
  const flakes = useMemo<SnowFlakeSpec[]>(() => {
    const count = 24;
    return Array.from({ length: count }, (_, idx) => {
      // Deterministic pseudo-random distribution so hydration/renders never jitter
      const seedA = ((idx * 37 + 13) % 100) / 100;
      const seedB = ((idx * 53 + 29) % 100) / 100;
      const seedC = ((idx * 71 + 7) % 100) / 100;
      const isCrystal = idx % 3 === 0;
      return {
        id: idx,
        leftPct: Math.round((idx / count) * 96 + seedA * 4),
        sizePx: isCrystal ? 11 + Math.round(seedB * 7) : 4 + Math.round(seedB * 5),
        durationSec: 11 + Math.round(seedC * 10),
        delaySec: -(Math.round((seedA * 18) * 10) / 10),
        driftPx: Math.round((seedB - 0.5) * 44),
        opacity: isCrystal ? 0.55 + seedA * 0.25 : 0.4 + seedC * 0.35,
        isCrystal,
        blurPx: !isCrystal && idx % 4 === 1 ? 1 : 0,
      };
    });
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="neko-snow-overlay fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
      aria-hidden="true"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="neko-snowflake"
          style={
            {
              left: `${flake.leftPct}%`,
              width: `${flake.sizePx}px`,
              height: `${flake.sizePx}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.durationSec}s`,
              animationDelay: `${flake.delaySec}s`,
              filter: flake.blurPx ? `blur(${flake.blurPx}px)` : undefined,
              '--snow-drift': `${flake.driftPx}px`,
            } as React.CSSProperties
          }
        >
          {flake.isCrystal ? (
            <svg viewBox="0 0 24 24" className="w-full h-full fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round">
              <path d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17" />
              <path d="M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5" />
            </svg>
          ) : (
            <span className="block w-full h-full rounded-full bg-current shadow-[0_0_6px_currentColor]" />
          )}
        </span>
      ))}
    </div>
  );
});

/**
 * Cute plush Santa hat resting gently on the corner of the NekoLover app icon.
 */
export const HeaderLogoSantaHat: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 40 32"
      className="pointer-events-none select-none absolute -top-2 -right-1.5 w-6 h-5 sm:w-7 sm:h-6 z-20 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] rotate-[14deg]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`santaCap-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="45%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#9f1239" />
        </linearGradient>
      </defs>
      {/* Curved crimson velvet cap */}
      <path
        d="M5 23 C8 10 18 4 30 9 C32 10 34 13 33 16 C28 13 24 14 25 23 Z"
        fill={`url(#santaCap-${uid})`}
        stroke="#881337"
        strokeWidth="1"
      />
      {/* Fluffy pom-pom */}
      <circle cx="33" cy="14" r="4.2" fill="#fffaf0" stroke="#e2e8f0" strokeWidth="0.8" />
      {/* Plush white cuff trim */}
      <rect x="3" y="21" width="24" height="7" rx="3.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
    </svg>
  );
});

/**
 * Delicate fairy lights string running cleanly along the bottom border of the Header
 * without increasing sticky header height.
 */
export const HeaderChristmasGarland: React.FC = memo(() => {
  const bulbs = [
    { x: 32, y: 8, color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.7)', phase: 'a' },
    { x: 96, y: 11, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.7)', phase: 'b' },
    { x: 164, y: 7, color: '#34d399', glow: 'rgba(52, 211, 153, 0.65)', phase: 'a' },
    { x: 236, y: 11, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.7)', phase: 'b' },
    { x: 312, y: 8, color: '#fde047', glow: 'rgba(253, 224, 71, 0.7)', phase: 'a' },
    { x: 388, y: 11, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.7)', phase: 'b' },
    { x: 464, y: 7, color: '#34d399', glow: 'rgba(52, 211, 153, 0.65)', phase: 'a' },
    { x: 540, y: 11, color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.7)', phase: 'b' },
    { x: 616, y: 8, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.7)', phase: 'a' },
    { x: 692, y: 11, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.7)', phase: 'b' },
    { x: 768, y: 8, color: '#fde047', glow: 'rgba(253, 224, 71, 0.7)', phase: 'a' },
    { x: 844, y: 11, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.7)', phase: 'b' },
    { x: 920, y: 7, color: '#34d399', glow: 'rgba(52, 211, 153, 0.65)', phase: 'a' },
    { x: 996, y: 11, color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.7)', phase: 'b' },
    { x: 1072, y: 8, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.7)', phase: 'a' },
    { x: 1148, y: 10, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.7)', phase: 'b' },
  ];

  return (
    <div
      className="pointer-events-none select-none absolute left-0 right-0 -bottom-[9px] h-[14px] z-20 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 16"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <path
          d="M0 3 Q32 9 64 4 T128 4 T192 4 T256 4 T320 4 T384 4 T448 4 T512 4 T576 4 T640 4 T704 4 T768 4 T832 4 T896 4 T960 4 T1024 4 T1088 4 T1152 4 T1200 3"
          fill="none"
          stroke="rgba(167, 243, 208, 0.4)"
          strokeWidth="1.2"
        />
        {bulbs.map((b, i) => (
          <g key={i} className={b.phase === 'a' ? 'christmas-twinkle-a' : 'christmas-twinkle-b'}>
            <rect x={b.x - 1.5} y={b.y - 4.5} width="3" height="2.6" rx="0.6" fill="#334155" />
            <circle cx={b.x} cy={b.y} r="5.5" fill={b.glow} opacity="0.35" />
            <ellipse cx={b.x} cy={b.y} rx="2.7" ry="3.6" fill={b.color} />
            <circle cx={b.x - 0.8} cy={b.y - 1.1} r="0.9" fill="#ffffff" opacity="0.85" />
          </g>
        ))}
      </svg>
    </div>
  );
});

/**
 * Festive evergreen pine garland, holly berries, frosted snow trim, and twinkling fairy bulbs
 * draping gracefully across the bookcase crown without obstructing centered theme crests.
 */
export const BookcaseChristmasGarland: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const PineSwagSide: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
    <svg
      viewBox="0 0 210 58"
      className={`w-[39%] sm:w-[37%] max-w-[260px] h-10 sm:h-12 md:h-14 overflow-visible drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)] ${
        flip ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`pineA-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="55%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#052e16" />
        </linearGradient>
        <linearGradient id={`pineB-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="65%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <radialGradient id={`ornRed-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fecdd3" />
          <stop offset="35%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id={`ornGold-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="40%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
      </defs>

      {/* Lush pine bough base curve */}
      <path
        d="M4 12 C46 28 118 32 198 16"
        fill="none"
        stroke={`url(#pineA-${uid})`}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M10 14 C52 27 116 30 192 17"
        fill="none"
        stroke={`url(#pineB-${uid})`}
        strokeWidth="6"
        strokeDasharray="6 5"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Frosted snow highlights along upper needles */}
      <path
        d="M14 8 C44 18 78 21 108 20"
        fill="none"
        stroke="#f8fafc"
        strokeWidth="2.4"
        strokeDasharray="10 12"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M126 19 C150 18 172 15 190 12"
        fill="none"
        stroke="#f8fafc"
        strokeWidth="2.2"
        strokeDasharray="8 10"
        strokeLinecap="round"
        opacity="0.68"
      />

      {/* Crimson satin bow near corner */}
      <g transform="translate(22, 17) rotate(-10)">
        <path d="M0 0 C-11 -9 -15 4 -2 4 Z" fill="#e11d48" stroke="#881337" strokeWidth="0.9" />
        <path d="M0 0 C11 -9 15 4 2 4 Z" fill="#e11d48" stroke="#881337" strokeWidth="0.9" />
        <path d="M-2 3 L-7 15 L-1 13 Z" fill="#be123c" />
        <path d="M2 3 L7 15 L1 13 Z" fill="#be123c" />
        <circle cx="0" cy="1" r="2.8" fill="#fb7185" stroke="#881337" strokeWidth="0.8" />
      </g>

      {/* Hanging ornaments & holly berries */}
      <g>
        <line x1="68" y1="24" x2="68" y2="33" stroke="#fde047" strokeWidth="1" />
        <circle cx="68" cy="39" r="6.2" fill={`url(#ornGold-${uid})`} />
        <circle cx="66" cy="36.8" r="1.6" fill="#ffffff" opacity="0.75" />

        <line x1="126" y1="25" x2="126" y2="35" stroke="#fde047" strokeWidth="1" />
        <circle cx="126" cy="41.5" r="6.8" fill={`url(#ornRed-${uid})`} />
        <circle cx="124" cy="39.2" r="1.7" fill="#ffffff" opacity="0.75" />

        {/* Holly Berry clusters */}
        <circle cx="96" cy="24" r="2.5" fill="#e11d48" />
        <circle cx="101" cy="25.5" r="2.3" fill="#be123c" />
        <circle cx="98" cy="20.5" r="2.2" fill="#fb7185" />

        <circle cx="164" cy="21" r="2.4" fill="#e11d48" />
        <circle cx="169" cy="22.5" r="2.2" fill="#fb7185" />
      </g>

      {/* Twinkling fairy bulbs */}
      <g className="christmas-twinkle-a">
        <circle cx="46" cy="21" r="5" fill="rgba(253, 224, 71, 0.45)" />
        <circle cx="46" cy="21" r="2.4" fill="#fef08a" />
      </g>
      <g className="christmas-twinkle-b">
        <circle cx="84" cy="27" r="5" fill="rgba(125, 211, 252, 0.45)" />
        <circle cx="84" cy="27" r="2.3" fill="#bae6fd" />
      </g>
      <g className="christmas-twinkle-a">
        <circle cx="112" cy="25" r="5" fill="rgba(251, 113, 133, 0.45)" />
        <circle cx="112" cy="25" r="2.4" fill="#fda4af" />
      </g>
      <g className="christmas-twinkle-b">
        <circle cx="148" cy="24" r="5" fill="rgba(253, 224, 71, 0.45)" />
        <circle cx="148" cy="24" r="2.4" fill="#fef08a" />
      </g>
      <g className="christmas-twinkle-a">
        <circle cx="182" cy="18" r="4.5" fill="rgba(110, 231, 183, 0.45)" />
        <circle cx="182" cy="18" r="2.2" fill="#6ee7b7" />
      </g>
    </svg>
  );

  return (
    <div
      className="pointer-events-none select-none absolute top-0 inset-x-1 sm:inset-x-3 z-25 flex items-start justify-between"
      aria-hidden="true"
    >
      <PineSwagSide />
      <PineSwagSide flip />
    </div>
  );
});
