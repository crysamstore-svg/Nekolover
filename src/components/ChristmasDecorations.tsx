import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';

interface SnowFlakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
  kind: 'crystal' | 'dot' | 'sparkle';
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
    const count = 34;
    return Array.from({ length: count }, (_, idx) => {
      const seedA = ((idx * 37 + 13) % 100) / 100;
      const seedB = ((idx * 53 + 29) % 100) / 100;
      const seedC = ((idx * 71 + 7) % 100) / 100;
      const kind: SnowFlakeSpec['kind'] =
        idx % 4 === 0 ? 'crystal' : idx % 7 === 0 ? 'sparkle' : 'dot';
      return {
        id: idx,
        leftPct: Math.round((idx / count) * 96 + seedA * 4),
        sizePx:
          kind === 'crystal'
            ? 11 + Math.round(seedB * 7)
            : kind === 'sparkle'
            ? 9 + Math.round(seedB * 4)
            : 4 + Math.round(seedB * 5),
        durationSec: 10 + Math.round(seedC * 11),
        delaySec: -(Math.round((seedA * 18) * 10) / 10),
        driftPx: Math.round((seedB - 0.5) * 48),
        opacity: kind === 'crystal' ? 0.58 + seedA * 0.25 : 0.42 + seedC * 0.36,
        kind,
        blurPx: kind === 'dot' && idx % 4 === 1 ? 1 : 0,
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
          {flake.kind === 'crystal' ? (
            <svg viewBox="0 0 24 24" className="w-full h-full fill-none stroke-current" strokeWidth="1.7" strokeLinecap="round">
              <path d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17" />
              <path d="M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5" />
            </svg>
          ) : flake.kind === 'sparkle' ? (
            <svg viewBox="0 0 20 20" className="w-full h-full fill-current">
              <path d="M10 1 L12.2 7.8 L19 10 L12.2 12.2 L10 19 L7.8 12.2 L1 10 L7.8 7.8 Z" />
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
      <path
        d="M5 23 C8 10 18 4 30 9 C32 10 34 13 33 16 C28 13 24 14 25 23 Z"
        fill={`url(#santaCap-${uid})`}
        stroke="#881337"
        strokeWidth="1"
      />
      <circle cx="33" cy="14" r="4.2" fill="#fffaf0" stroke="#e2e8f0" strokeWidth="0.8" />
      <rect x="3" y="21" width="24" height="7" rx="3.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.8" />
    </svg>
  );
});

/**
 * Richer twinkling fairy lights string running cleanly along the bottom border of the Header
 * without increasing sticky header height.
 */
export const HeaderChristmasGarland: React.FC = memo(() => {
  const bulbs = [
    { x: 24, y: 9, color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.72)', phase: 'a' },
    { x: 74, y: 12, color: '#e11d48', glow: 'rgba(225, 29, 72, 0.72)', phase: 'b' },
    { x: 124, y: 8, color: '#10b981', glow: 'rgba(16, 185, 129, 0.7)', phase: 'c' },
    { x: 174, y: 12, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.72)', phase: 'a' },
    { x: 224, y: 8, color: '#fde047', glow: 'rgba(253, 224, 71, 0.75)', phase: 'b' },
    { x: 274, y: 12, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.72)', phase: 'c' },
    { x: 324, y: 8, color: '#10b981', glow: 'rgba(16, 185, 129, 0.7)', phase: 'a' },
    { x: 374, y: 12, color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.72)', phase: 'b' },
    { x: 424, y: 8, color: '#e11d48', glow: 'rgba(225, 29, 72, 0.72)', phase: 'c' },
    { x: 474, y: 12, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.72)', phase: 'a' },
    { x: 524, y: 8, color: '#fde047', glow: 'rgba(253, 224, 71, 0.75)', phase: 'b' },
    { x: 574, y: 12, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.72)', phase: 'c' },
    { x: 624, y: 8, color: '#10b981', glow: 'rgba(16, 185, 129, 0.7)', phase: 'a' },
    { x: 674, y: 12, color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.72)', phase: 'b' },
    { x: 724, y: 8, color: '#e11d48', glow: 'rgba(225, 29, 72, 0.72)', phase: 'c' },
    { x: 774, y: 12, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.72)', phase: 'a' },
    { x: 824, y: 8, color: '#fde047', glow: 'rgba(253, 224, 71, 0.75)', phase: 'b' },
    { x: 874, y: 12, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.72)', phase: 'c' },
    { x: 924, y: 8, color: '#10b981', glow: 'rgba(16, 185, 129, 0.7)', phase: 'a' },
    { x: 974, y: 12, color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.72)', phase: 'b' },
    { x: 1024, y: 8, color: '#e11d48', glow: 'rgba(225, 29, 72, 0.72)', phase: 'c' },
    { x: 1074, y: 12, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.72)', phase: 'a' },
    { x: 1124, y: 8, color: '#fde047', glow: 'rgba(253, 224, 71, 0.75)', phase: 'b' },
    { x: 1174, y: 11, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.72)', phase: 'c' },
  ];

  return (
    <div
      className="pointer-events-none select-none absolute left-0 right-0 -bottom-[11px] h-[16px] z-20 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <path
          d="M0 3 Q25 10 50 4 T100 4 T150 4 T200 4 T250 4 T300 4 T350 4 T400 4 T450 4 T500 4 T550 4 T600 4 T650 4 T700 4 T750 4 T800 4 T850 4 T900 4 T950 4 T1000 4 T1050 4 T1100 4 T1150 4 T1200 3"
          fill="none"
          stroke="rgba(22, 101, 52, 0.72)"
          strokeWidth="1.5"
        />
        {bulbs.map((b, i) => (
          <g
            key={i}
            className={
              b.phase === 'a'
                ? 'christmas-twinkle-a'
                : b.phase === 'b'
                ? 'christmas-twinkle-b'
                : 'christmas-twinkle-c'
            }
          >
            <rect x={b.x - 1.6} y={b.y - 4.8} width="3.2" height="2.8" rx="0.7" fill="#1e293b" />
            <circle cx={b.x} cy={b.y} r="6.5" fill={b.glow} opacity="0.45" />
            <ellipse cx={b.x} cy={b.y} rx="3" ry="4" fill={b.color} />
            <circle cx={b.x - 0.8} cy={b.y - 1.2} r="1" fill="#ffffff" opacity="0.9" />
          </g>
        ))}
      </svg>
    </div>
  );
});

/**
 * Festive evergreen pine garland, frosted icicles, holly berries, baubles, and twinkling lights
 * draping gracefully across the bookcase crown without obstructing centered theme crests.
 */
export const BookcaseChristmasGarland: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');

  const PineSwagSide: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
    <svg
      viewBox="0 0 210 66"
      className={`w-[39%] sm:w-[37%] max-w-[270px] h-11 sm:h-14 md:h-16 overflow-visible drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)] ${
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
        <linearGradient id={`iceGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#bae6fd" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Frosted glass icicles along top edge */}
      <path d="M12 4 L18 4 L15 19 Z" fill={`url(#iceGrad-${uid})`} />
      <path d="M52 10 L57 10 L54.5 23 Z" fill={`url(#iceGrad-${uid})`} />
      <path d="M140 16 L145 16 L142.5 29 Z" fill={`url(#iceGrad-${uid})`} />
      <path d="M174 12 L178 12 L176 23 Z" fill={`url(#iceGrad-${uid})`} />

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
        opacity="0.75"
      />
      <path
        d="M126 19 C150 18 172 15 190 12"
        fill="none"
        stroke="#f8fafc"
        strokeWidth="2.2"
        strokeDasharray="8 10"
        strokeLinecap="round"
        opacity="0.7"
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
        <line x1="68" y1="24" x2="68" y2="34" stroke="#fde047" strokeWidth="1" />
        <circle cx="68" cy="40.5" r="6.4" fill={`url(#ornGold-${uid})`} />
        <circle cx="66" cy="38.2" r="1.6" fill="#ffffff" opacity="0.8" />

        <line x1="126" y1="25" x2="126" y2="36" stroke="#fde047" strokeWidth="1" />
        <circle cx="126" cy="42.5" r="7" fill={`url(#ornRed-${uid})`} />
        <circle cx="124" cy="40.2" r="1.8" fill="#ffffff" opacity="0.8" />

        {/* Hanging golden star */}
        <line x1="160" y1="22" x2="160" y2="32" stroke="#fde047" strokeWidth="1" />
        <path
          d="M160 32 L162.4 37.2 L168 38 L164 41.8 L165 47.4 L160 44.6 L155 47.4 L156 41.8 L152 38 L157.6 37.2 Z"
          fill="#fde047"
          stroke="#b45309"
          strokeWidth="0.8"
        />

        {/* Holly Berry clusters */}
        <circle cx="96" cy="24" r="2.5" fill="#e11d48" />
        <circle cx="101" cy="25.5" r="2.3" fill="#be123c" />
        <circle cx="98" cy="20.5" r="2.2" fill="#fb7185" />

        <circle cx="184" cy="19" r="2.4" fill="#e11d48" />
        <circle cx="189" cy="20.5" r="2.2" fill="#fb7185" />
      </g>

      {/* Extra twinkling fairy bulbs */}
      <g className="christmas-twinkle-a">
        <circle cx="38" cy="19" r="6.5" fill="rgba(253, 224, 71, 0.55)" />
        <circle cx="38" cy="19" r="2.7" fill="#fef08a" />
      </g>
      <g className="christmas-twinkle-b">
        <circle cx="56" cy="23" r="6" fill="rgba(251, 113, 133, 0.55)" />
        <circle cx="56" cy="23" r="2.5" fill="#fda4af" />
      </g>
      <g className="christmas-twinkle-c">
        <circle cx="84" cy="27" r="6" fill="rgba(125, 211, 252, 0.55)" />
        <circle cx="84" cy="27" r="2.5" fill="#bae6fd" />
      </g>
      <g className="christmas-twinkle-a">
        <circle cx="112" cy="25" r="6" fill="rgba(251, 113, 133, 0.55)" />
        <circle cx="112" cy="25" r="2.6" fill="#fda4af" />
      </g>
      <g className="christmas-twinkle-b">
        <circle cx="144" cy="24" r="6.5" fill="rgba(253, 224, 71, 0.55)" />
        <circle cx="144" cy="24" r="2.7" fill="#fef08a" />
      </g>
      <g className="christmas-twinkle-c">
        <circle cx="172" cy="20" r="6" fill="rgba(110, 231, 183, 0.55)" />
        <circle cx="172" cy="20" r="2.4" fill="#6ee7b7" />
      </g>
      <g className="christmas-twinkle-a">
        <circle cx="195" cy="16" r="5.5" fill="rgba(125, 211, 252, 0.55)" />
        <circle cx="195" cy="16" r="2.3" fill="#bae6fd" />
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

/**
 * Vertical twinkling Christmas light strand spiraling down the left & right bookcase pillars.
 */
export const BookcasePillarLights: React.FC<{ side: 'left' | 'right' }> = memo(({ side }) => {
  const bulbs = [
    { topPct: 6, color: '#fde047', glow: 'rgba(253, 224, 71, 0.72)', phase: 'a', offset: 25 },
    { topPct: 16, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.72)', phase: 'b', offset: 72 },
    { topPct: 26, color: '#34d399', glow: 'rgba(52, 211, 153, 0.68)', phase: 'c', offset: 30 },
    { topPct: 36, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.72)', phase: 'a', offset: 76 },
    { topPct: 46, color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.72)', phase: 'b', offset: 24 },
    { topPct: 56, color: '#f472b6', glow: 'rgba(244, 114, 182, 0.72)', phase: 'c', offset: 74 },
    { topPct: 66, color: '#34d399', glow: 'rgba(52, 211, 153, 0.68)', phase: 'a', offset: 28 },
    { topPct: 76, color: '#fb7185', glow: 'rgba(251, 113, 133, 0.72)', phase: 'b', offset: 72 },
    { topPct: 86, color: '#fde047', glow: 'rgba(253, 224, 71, 0.72)', phase: 'c', offset: 26 },
    { topPct: 95, color: '#7dd3fc', glow: 'rgba(125, 211, 252, 0.72)', phase: 'a', offset: 70 },
  ];

  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-visible z-20"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 400"
        preserveAspectRatio="none"
        className={`w-full h-full overflow-visible ${side === 'right' ? '-scale-x-100' : ''}`}
      >
        <path
          d="M6 10 Q20 35 6 65 T6 125 T6 185 T6 245 T6 305 T6 365 T12 395"
          fill="none"
          stroke="rgba(34, 197, 94, 0.5)"
          strokeWidth="1.4"
        />
      </svg>
      {bulbs.map((b, idx) => (
        <span
          key={idx}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
            b.phase === 'a'
              ? 'christmas-twinkle-a'
              : b.phase === 'b'
              ? 'christmas-twinkle-b'
              : 'christmas-twinkle-c'
          }`}
          style={{
            top: `${b.topPct}%`,
            left: `${side === 'right' ? 100 - b.offset : b.offset}%`,
            width: '7px',
            height: '7px',
            backgroundColor: b.color,
            boxShadow: `0 0 8px 2px ${b.glow}`,
          }}
        />
      ))}
    </div>
  );
});

/**
 * Draped warm & multicolor fairy lights underneath each shelf plank.
 */
export const ShelfPlankLights: React.FC = memo(() => {
  const bulbs = [
    { x: 35, y: 11, c: '#fde047', g: 'rgba(253, 224, 71, 0.75)', p: 'a' },
    { x: 95, y: 14, c: '#fb7185', g: 'rgba(251, 113, 133, 0.75)', p: 'b' },
    { x: 155, y: 10, c: '#34d399', g: 'rgba(52, 211, 153, 0.72)', p: 'c' },
    { x: 215, y: 14, c: '#7dd3fc', g: 'rgba(125, 211, 252, 0.75)', p: 'a' },
    { x: 275, y: 10, c: '#fbbf24', g: 'rgba(251, 191, 36, 0.75)', p: 'b' },
    { x: 335, y: 14, c: '#f472b6', g: 'rgba(244, 114, 182, 0.75)', p: 'c' },
    { x: 395, y: 10, c: '#34d399', g: 'rgba(52, 211, 153, 0.72)', p: 'a' },
    { x: 455, y: 14, c: '#fde047', g: 'rgba(253, 224, 71, 0.75)', p: 'b' },
    { x: 515, y: 10, c: '#fb7185', g: 'rgba(251, 113, 133, 0.75)', p: 'c' },
    { x: 575, y: 14, c: '#7dd3fc', g: 'rgba(125, 211, 252, 0.75)', p: 'a' },
    { x: 635, y: 10, c: '#fbbf24', g: 'rgba(251, 191, 36, 0.75)', p: 'b' },
    { x: 695, y: 14, c: '#f472b6', g: 'rgba(244, 114, 182, 0.75)', p: 'c' },
    { x: 755, y: 11, c: '#34d399', g: 'rgba(52, 211, 153, 0.72)', p: 'a' },
  ];

  return (
    <div
      className="pointer-events-none select-none absolute inset-x-1 top-0 h-[20px] z-10 overflow-visible"
      aria-hidden="true"
    >
      <svg viewBox="0 0 790 22" preserveAspectRatio="none" className="w-full h-full overflow-visible">
        <path
          d="M0 2 Q35 12 65 4 T125 4 T185 4 T245 4 T305 4 T365 4 T425 4 T485 4 T545 4 T605 4 T665 4 T725 4 T790 2"
          fill="none"
          stroke="rgba(22, 101, 52, 0.65)"
          strokeWidth="1.2"
        />
        {bulbs.map((b, i) => (
          <g
            key={i}
            className={
              b.p === 'a'
                ? 'christmas-twinkle-a'
                : b.p === 'b'
                ? 'christmas-twinkle-b'
                : 'christmas-twinkle-c'
            }
          >
            <circle cx={b.x} cy={b.y} r="7" fill={b.g} opacity="0.4" />
            <ellipse cx={b.x} cy={b.y} rx="2.6" ry="3.5" fill={b.c} />
            <circle cx={b.x - 0.7} cy={b.y - 1.1} r="0.85" fill="#ffffff" opacity="0.88" />
          </g>
        ))}
      </svg>
    </div>
  );
});

/**
 * Interactive crystal Snow Globe ("Bola de Nieve").
 * Tap or click to shake the globe and stir up a swirling snowstorm inside!
 */
export const ChristmasSnowGlobe: React.FC<{
  variant: 'neko-tree' | 'gothic-castle';
}> = memo(({ variant }) => {
  const uid = useId().replace(/:/g, '');
  const [shaking, setShaking] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleShake = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
    setBubble(
      variant === 'neko-tree'
        ? '❄️ ¡Nieve mágica sobre el arbolito Neko!'
        : '🌙 ¡Ventisca en el castillo navideño!'
    );
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setShaking(false);
      setBubble(null);
    }, 2400);
  };

  return (
    <button
      type="button"
      onClick={handleShake}
      title="Toca para agitar la bola de nieve"
      aria-label={
        variant === 'neko-tree'
          ? 'Agitar bola de nieve con arbolito y gatito'
          : 'Agitar bola de nieve con castillo nocturno'
      }
      className="relative group flex flex-col items-center justify-end cursor-pointer focus:outline-none select-none shrink-0 active:scale-95 transition-transform"
    >
      {bubble && (
        <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-xl bg-black/85 border border-sky-300/60 text-[10px] font-bold text-sky-100 shadow-xl z-30">
          {bubble}
        </span>
      )}

      <div className={shaking ? 'neko-globe-shake' : 'group-hover:-translate-y-0.5 transition-transform'}>
        <svg viewBox="0 0 110 124" className="w-[62px] sm:w-[78px] md:w-[86px] h-[70px] sm:h-[88px] md:h-[96px] overflow-visible drop-shadow-[0_8px_14px_rgba(0,0,0,0.72)]">
          <defs>
            <radialGradient id={`globeGlass-${uid}`} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor={variant === 'neko-tree' ? '#1e3a5f' : '#2e1065'} />
              <stop offset="55%" stopColor={variant === 'neko-tree' ? '#0f172a' : '#170a2e'} />
              <stop offset="100%" stopColor="#050814" />
            </radialGradient>
            <linearGradient id={`globeBase-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="28%" stopColor="#b45309" />
              <stop offset="52%" stopColor="#fef08a" />
              <stop offset="76%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id={`globePlum-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e1b2e" />
              <stop offset="50%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#181224" />
            </linearGradient>
            <clipPath id={`globeClip-${uid}`}>
              <circle cx="55" cy="48" r="39" />
            </clipPath>
          </defs>

          {/* Outer crystal aura */}
          <circle cx="55" cy="48" r="41" fill="rgba(186, 230, 253, 0.14)" />

          {/* Crystal Sphere */}
          <circle
            cx="55"
            cy="48"
            r="39"
            fill={`url(#globeGlass-${uid})`}
            stroke="#bae6fd"
            strokeOpacity="0.72"
            strokeWidth="2"
          />

          {/* Miniature scene clipped inside sphere */}
          <g clipPath={`url(#globeClip-${uid})`}>
            {/* Stars inside dome */}
            <circle cx="32" cy="26" r="1.1" fill="#fef08a" opacity="0.85" />
            <circle cx="76" cy="24" r="1.2" fill="#e0f2fe" opacity="0.9" />
            <circle cx="44" cy="18" r="0.9" fill="#ffffff" opacity="0.8" />
            <circle cx="67" cy="33" r="1" fill="#fef08a" opacity="0.85" />

            {/* Snow bank floor inside globe */}
            <path d="M12 72 Q35 64 55 68 Q75 64 98 72 L98 92 L12 92 Z" fill="#f8fafc" />
            <path d="M12 74 Q36 69 56 72 Q78 68 98 74" fill="none" stroke="#bae6fd" strokeWidth="1.5" />

            {variant === 'neko-tree' ? (
              <g>
                {/* Mini Christmas tree */}
                <rect x="46" y="61" width="6" height="8" fill="#78350f" />
                <polygon points="49,30 33,50 65,50" fill="#15803d" />
                <polygon points="49,22 36,40 62,40" fill="#16a34a" />
                <polygon points="49,15 39,30 59,30" fill="#22c55e" />
                {/* Tree star & baubles */}
                <circle cx="49" cy="14" r="3" fill="#fde047" />
                <circle cx="44" cy="36" r="2" fill="#fb7185" />
                <circle cx="55" cy="43" r="2" fill="#fde047" />
                <circle cx="41" cy="47" r="2" fill="#38bdf8" />
                {/* Cozy Black Kitty sitting beside the tree */}
                <g transform="translate(69, 61)">
                  <ellipse cx="0" cy="4" rx="5.5" ry="6" fill="#0f172a" />
                  <circle cx="0" cy="-3" r="4.8" fill="#0f172a" />
                  <polygon points="-4,-5 -4,-10 -0.5,-7" fill="#0f172a" />
                  <polygon points="4,-5 4,-10 0.5,-7" fill="#0f172a" />
                  <circle cx="-1.7" cy="-3" r="0.9" fill="#fde047" />
                  <circle cx="1.7" cy="-3" r="0.9" fill="#fde047" />
                  {/* Tiny red scarf */}
                  <rect x="-4" y="0.5" width="8" height="2" rx="1" fill="#e11d48" />
                </g>
              </g>
            ) : (
              <g>
                {/* Glowing Crescent Moon */}
                <path d="M74 22 A9 9 0 1 0 83 34 A7 7 0 1 1 74 22 Z" fill="#fef08a" opacity="0.95" />
                {/* Snowy Gothic Castle Towers */}
                <rect x="34" y="46" width="12" height="24" fill="#312e81" />
                <polygon points="33,46 40,32 47,46" fill="#be123c" />
                <rect x="48" y="38" width="15" height="32" fill="#3b0764" />
                <polygon points="46,38 55.5,20 65,38" fill="#9f1239" />
                <rect x="64" y="48" width="11" height="22" fill="#312e81" />
                <polygon points="63,48 69.5,35 76,48" fill="#be123c" />
                {/* Glowing warm windows */}
                <rect x="38.5" y="52" width="3" height="5" rx="1" fill="#fde047" />
                <rect x="53.5" y="45" width="4" height="7" rx="1.5" fill="#fde047" />
                <rect x="68" y="54" width="3" height="5" rx="1" fill="#fde047" />
                {/* Snow frosting on roofs */}
                <path d="M46 38 L55.5 20 L65 38" fill="none" stroke="#f8fafc" strokeWidth="1.6" />
              </g>
            )}

            {/* Swirling snowflakes inside sphere (animated faster when shaken) */}
            <g className={shaking ? 'neko-globe-swirl-fast' : 'neko-globe-swirl'}>
              <circle cx="28" cy="36" r="1.7" fill="#ffffff" />
              <circle cx="38" cy="52" r="1.4" fill="#e0f2fe" />
              <circle cx="52" cy="28" r="1.6" fill="#ffffff" />
              <circle cx="64" cy="42" r="1.8" fill="#ffffff" />
              <circle cx="78" cy="54" r="1.5" fill="#e0f2fe" />
              <circle cx="46" cy="58" r="1.4" fill="#ffffff" />
              <circle cx="60" cy="22" r="1.3" fill="#ffffff" />
              <circle cx="33" cy="44" r="1.2" fill="#bae6fd" />
            </g>
          </g>

          {/* Glossy curved glass reflection highlight */}
          <path
            d="M27 36 C30 21 42 15 56 15"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.65"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="34" cy="24" r="2.2" fill="#ffffff" opacity="0.7" />

          {/* Ornate Pedestal Base */}
          <path
            d="M26 84 H84 L90 105 C90 110 74 114 55 114 C36 114 20 110 20 105 Z"
            fill={variant === 'neko-tree' ? `url(#globeBase-${uid})` : `url(#globePlum-${uid})`}
            stroke="#fde047"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          <rect
            x="24"
            y="82"
            width="62"
            height="7"
            rx="3.5"
            fill={variant === 'neko-tree' ? '#78350f' : '#2e1065'}
            stroke="#fde047"
            strokeOpacity="0.7"
            strokeWidth="1"
          />
          {/* Engraved brass plaque */}
          <rect x="40" y="95" width="30" height="9" rx="2.5" fill="#fef08a" stroke="#92400e" strokeWidth="1" />
          <circle cx="55" cy="99.5" r="2" fill="#e11d48" />
        </svg>
      </div>
    </button>
  );
});

/**
 * Interactive Dark-Kawaii / Gothic Krampus Mascot Ornament!
 * Curved ebony horns wrapped in fairy lights, crimson velvet coat with plush white fur trim,
 * glowing amber eyes, golden jingle bell & candy cane.
 */
export const KrampusMascotOrnament: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');
  const [quoteIdx, setQuoteIdx] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const krampusQuotes = [
    '👹 Krampus: ¿Terminaste tus libros o te traigo carbón literario?',
    '🔔 ¡Felices lecturas oscuras y navideñas, NekoLover!',
    '🎄 Hasta Krampus lee Dark Romance junto a la chimenea.',
    '❄️ Mis cuernos también tienen luces navideñas este diciembre.',
  ];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuoteIdx((prev) => (prev === null ? 0 : (prev + 1) % krampusQuotes.length));
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setQuoteIdx(null), 2800);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      title="Toca a Krampus Navideño"
      aria-label="Krampus navideño decorativo"
      className="relative group flex flex-col items-center justify-end cursor-pointer focus:outline-none select-none shrink-0 active:scale-95 transition-transform"
    >
      {quoteIdx !== null && (
        <span className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-xl bg-black/90 border border-rose-400/65 text-[10px] font-bold text-rose-100 shadow-2xl z-30">
          {krampusQuotes[quoteIdx]}
        </span>
      )}

      <svg
        viewBox="0 0 120 132"
        className="w-[70px] sm:w-[88px] md:w-[96px] h-[78px] sm:h-[98px] md:h-[106px] overflow-visible drop-shadow-[0_8px_15px_rgba(0,0,0,0.78)] group-hover:-translate-y-0.5 transition-transform"
      >
        <defs>
          <linearGradient id={`krFur-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3f2e3e" />
            <stop offset="60%" stopColor="#1f1622" />
            <stop offset="100%" stopColor="#0c080f" />
          </linearGradient>
          <linearGradient id={`krCoat-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e11d48" />
            <stop offset="55%" stopColor="#9f1239" />
            <stop offset="100%" stopColor="#4c0519" />
          </linearGradient>
          <linearGradient id={`krHorn-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#71717a" />
            <stop offset="55%" stopColor="#27272a" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
        </defs>

        {/* Pedestal / Snow Base */}
        <ellipse cx="60" cy="122" rx="34" ry="7" fill="#0f172a" stroke="#e11d48" strokeOpacity="0.6" strokeWidth="1.3" />
        <ellipse cx="60" cy="119" rx="29" ry="5" fill="#f8fafc" opacity="0.9" />

        {/* Crimson Velvet Coat & Fur Collar */}
        <path
          d="M32 117 L40 72 C44 63 76 63 80 72 L88 117 Z"
          fill={`url(#krCoat-${uid})`}
          stroke="#4c0519"
          strokeWidth="1.4"
        />
        {/* White fluffy coat hem & center fur */}
        <rect x="30" y="110" width="60" height="9" rx="4.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.9" />
        <rect x="56" y="74" width="8" height="38" rx="3" fill="#f8fafc" />
        {/* Belt & Gold Buckle */}
        <rect x="38" y="92" width="44" height="7" rx="2" fill="#09090b" />
        <rect x="54" y="90.5" width="12" height="10" rx="2" fill="#fde047" stroke="#92400e" strokeWidth="1" />

        {/* Curved Ram Horns */}
        <path
          d="M44 37 C28 24 14 14 20 5 C25 -1 35 7 31 16 C28 22 36 28 48 33 Z"
          fill={`url(#krHorn-${uid})`}
          stroke="#a1a1aa"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <path
          d="M76 37 C92 24 106 14 100 5 C95 -1 85 7 89 16 C92 22 84 28 72 33 Z"
          fill={`url(#krHorn-${uid})`}
          stroke="#a1a1aa"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        {/* Fairy light bulbs wrapped on Krampus horns! */}
        <g className="christmas-twinkle-a">
          <circle cx="24" cy="11" r="4.5" fill="rgba(253, 224, 71, 0.5)" />
          <circle cx="24" cy="11" r="2.2" fill="#fde047" />
          <circle cx="96" cy="11" r="4.5" fill="rgba(56, 189, 248, 0.5)" />
          <circle cx="96" cy="11" r="2.2" fill="#7dd3fc" />
        </g>
        <g className="christmas-twinkle-b">
          <circle cx="34" cy="23" r="4.5" fill="rgba(251, 113, 133, 0.55)" />
          <circle cx="34" cy="23" r="2.2" fill="#fb7185" />
          <circle cx="86" cy="23" r="4.5" fill="rgba(52, 211, 153, 0.55)" />
          <circle cx="86" cy="23" r="2.2" fill="#34d399" />
        </g>

        {/* Krampus Head + Fluffy Ears */}
        <path d="M36 44 L25 38 L34 54 Z" fill={`url(#krFur-${uid})`} />
        <path d="M84 44 L95 38 L86 54 Z" fill={`url(#krFur-${uid})`} />
        <ellipse cx="60" cy="49" rx="22" ry="20" fill={`url(#krFur-${uid})`} stroke="#71717a" strokeOpacity="0.4" strokeWidth="1.3" />

        {/* Cute Tilt Santa Hat nestled between the horns */}
        <path d="M47 32 C50 18 65 15 73 25 L68 33 Z" fill="#e11d48" stroke="#881337" strokeWidth="1" />
        <circle cx="74" cy="26" r="3.4" fill="#ffffff" />
        <rect x="44" y="30" width="26" height="6" rx="3" fill="#ffffff" />

        {/* Fluffy White Beard & Collar */}
        <path
          d="M42 54 C40 69 49 78 60 79 C71 78 80 69 78 54 C72 60 66 57 60 62 C54 57 48 60 42 54 Z"
          fill="#f1f5f9"
          stroke="#cbd5e1"
          strokeWidth="0.9"
        />

        {/* Expressive Glowing Golden Eyes & Mischievous Grin */}
        <ellipse cx="51" cy="48" rx="4.2" ry="3.2" fill="#09090b" />
        <circle cx="51.5" cy="48" r="2.2" fill="#fde047" />
        <circle cx="50.5" cy="47.2" r="0.8" fill="#ffffff" />

        <ellipse cx="69" cy="48" rx="4.2" ry="3.2" fill="#09090b" />
        <circle cx="68.5" cy="48" r="2.2" fill="#fde047" />
        <circle cx="67.5" cy="47.2" r="0.8" fill="#ffffff" />

        {/* Little Fang Smile & Tongue */}
        <path d="M53 56 Q60 61 67 56" fill="none" stroke="#09090b" strokeWidth="1.6" strokeLinecap="round" />
        <polygon points="55,57.2 56.8,57.2 55.9,60" fill="#ffffff" />
        <polygon points="63.2,57.2 65,57.2 64.1,60" fill="#ffffff" />

        {/* Golden Jingle Bell & Candy Cane in Hands */}
        <g transform="translate(33, 86)">
          <circle cx="0" cy="0" r="5" fill="#1f1622" />
          <circle cx="-2" cy="7" r="5.2" fill="#fde047" stroke="#92400e" strokeWidth="1" />
          <circle cx="-2" cy="8.5" r="1.2" fill="#78350f" />
        </g>
        <g transform="translate(88, 72) rotate(14)">
          <path d="M4 28 V8 C4 1 13 1 13 8" fill="none" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" />
          <path
            d="M4 28 V8 C4 1 13 1 13 8"
            fill="none"
            stroke="#e11d48"
            strokeWidth="4.2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <circle cx="3" cy="17" r="4.5" fill="#1f1622" />
        </g>
      </svg>
    </button>
  );
});

/**
 * Glowing snowy miniature Christmas Tree with star topper, ornaments & gifts at its base.
 */
export const ChristmasMiniTree: React.FC = memo(() => {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="pointer-events-none select-none shrink-0 flex items-end justify-center" aria-hidden="true">
      <svg viewBox="0 0 110 132" className="w-[62px] sm:w-[78px] md:w-[86px] h-[72px] sm:h-[90px] md:h-[98px] overflow-visible drop-shadow-[0_8px_14px_rgba(0,0,0,0.72)]">
        <defs>
          <linearGradient id={`treePine-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>

        {/* Star glow */}
        <circle cx="55" cy="14" r="13" fill="rgba(253, 224, 71, 0.35)" className="christmas-twinkle-a" />

        {/* Wooden Trunk & Snow Skirt */}
        <rect x="49" y="102" width="12" height="17" rx="2" fill="#78350f" />
        <ellipse cx="55" cy="120" rx="34" ry="7" fill="#e11d48" stroke="#fef08a" strokeWidth="1.2" />

        {/* Layered Pine Branches */}
        <path d="M55 46 L17 104 Q55 112 93 104 Z" fill={`url(#treePine-${uid})`} stroke="#052e16" strokeWidth="1.2" />
        <path d="M55 30 L24 78 Q55 85 86 78 Z" fill={`url(#treePine-${uid})`} stroke="#052e16" strokeWidth="1.2" />
        <path d="M55 16 L32 54 Q55 60 78 54 Z" fill={`url(#treePine-${uid})`} stroke="#052e16" strokeWidth="1.2" />

        {/* Frosted snow tips */}
        <path d="M35 52 Q55 57 75 52" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" opacity="0.85" />
        <path d="M27 77 Q55 83 83 77" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="7 7" strokeLinecap="round" opacity="0.85" />
        <path d="M20 103 Q55 110 90 103" fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="8 7" strokeLinecap="round" opacity="0.85" />

        {/* Twinkling Garland Lights & Ornaments */}
        <g className="christmas-twinkle-a">
          <circle cx="48" cy="40" r="3" fill="#fde047" />
          <circle cx="67" cy="64" r="3.2" fill="#fb7185" />
          <circle cx="38" cy="92" r="3.4" fill="#7dd3fc" />
          <circle cx="72" cy="95" r="3.2" fill="#fde047" />
        </g>
        <g className="christmas-twinkle-b">
          <circle cx="61" cy="45" r="3" fill="#7dd3fc" />
          <circle cx="43" cy="68" r="3.2" fill="#fde047" />
          <circle cx="56" cy="86" r="3.4" fill="#fb7185" />
          <circle cx="53" cy="60" r="3" fill="#f472b6" />
        </g>

        {/* Golden Star Topper */}
        <path
          d="M55 4 L58.2 11.4 L66 12.2 L60.2 17.6 L61.8 25.4 L55 21.4 L48.2 25.4 L49.8 17.6 L44 12.2 L51.8 11.4 Z"
          fill="#fef08a"
          stroke="#d97706"
          strokeWidth="1"
        />

        {/* Mini Gift Boxes under the Tree */}
        <g transform="translate(22, 106)">
          <rect x="0" y="0" width="16" height="14" rx="2" fill="#e11d48" stroke="#881337" strokeWidth="0.9" />
          <rect x="6.5" y="0" width="3" height="14" fill="#fde047" />
          <rect x="0" y="5.5" width="16" height="3" fill="#fde047" />
        </g>
        <g transform="translate(74, 108)">
          <rect x="0" y="0" width="14" height="12" rx="2" fill="#7c3aed" stroke="#4c1d95" strokeWidth="0.9" />
          <rect x="5.5" y="0" width="3" height="12" fill="#f9a8d4" />
          <rect x="0" y="4.5" width="14" height="3" fill="#f9a8d4" />
        </g>
      </svg>
    </div>
  );
});

/**
 * Festive Holiday Mantel / Ledge at the bottom of the bookcase interior:
 * Houses two interactive Snow Globes, glowing Christmas Tree, interactive Krampus,
 * hanging Christmas stockings & extra twinkling plank lights across every shelf style.
 */
export const ChristmasHolidayShelfLedge: React.FC = memo(() => {
  return (
    <div className="conventional-shelf-row relative z-20 mt-4">
      <div className="bookcase-books-layer">
        <div className="flex items-end justify-around sm:justify-evenly gap-1 sm:gap-4 px-2 sm:px-6 pt-3 pb-0.5 min-h-[116px] sm:min-h-[132px]">
          <ChristmasSnowGlobe variant="neko-tree" />
          <ChristmasMiniTree />
          <KrampusMascotOrnament />
          <ChristmasSnowGlobe variant="gothic-castle" />
        </div>
      </div>

      {/* Holiday Mantel Plank with Hanging Stockings + Twinkling Lights */}
      <div className="bookcase-plank-wrap relative" aria-hidden="true">
        <div className="bookcase-plank-top" />
        <div className="bookcase-plank-front">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300/80" />
          <span className="text-[8px] font-mono tracking-widest uppercase text-amber-200/95">
            ❄️ 🎄 👹 🔮 ❄️
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-300/80" />
        </div>
        <div className="bookcase-plank-brackets relative">
          <div className="bookcase-plank-shadow" />
          <ShelfPlankLights />
          {/* Hanging Christmas Stockings */}
          <div className="pointer-events-none absolute inset-x-4 sm:inset-x-10 top-0.5 flex items-start justify-between z-20">
            {[
              { bg: '#e11d48', heel: '#fde047', tilt: '-rotate-6' },
              { bg: '#7c3aed', heel: '#f9a8d4', tilt: 'rotate-3' },
              { bg: '#16a34a', heel: '#fde047', tilt: '-rotate-3 hidden sm:block' },
              { bg: '#be123c', heel: '#bae6fd', tilt: 'rotate-6' },
            ].map((s, idx) => (
              <svg key={idx} viewBox="0 0 28 34" className={`w-5 sm:w-6 h-6 sm:h-7 drop-shadow-[0_3px_4px_rgba(0,0,0,0.6)] ${s.tilt}`}>
                <path d="M8 6 H19 V20 C24 22 25 29 19 31 C12 32 7 29 7 24 V6 Z" fill={s.bg} stroke="#1f2937" strokeWidth="0.8" />
                <path d="M18 21 C23 22 24 28 19 30 C16 29 15 24 18 21 Z" fill={s.heel} opacity="0.9" />
                <rect x="6" y="2" width="15" height="6" rx="2.5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" />
              </svg>
            ))}
          </div>
          <div className="bookcase-bracket-left" />
          <div className="bookcase-bracket-right" />
        </div>
      </div>
    </div>
  );
});
