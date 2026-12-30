import React, { memo } from 'react';
import { ShelfBookendId, ShelfDecorPropId } from '../types';

export const isKidsDecorPropId = (id: ShelfDecorPropId): boolean => id.startsWith('kids-');
export const isKidsBookendId = (id: ShelfBookendId): boolean =>
  id === 'kids-rockets' || id === 'kids-owls' || id === 'kids-fairies';

/**
 * Pure CSS/SVG ornaments for Kids Mode.
 * Every SVG uses preserveAspectRatio="xMidYMax meet" and places its solid base
 * flush at the bottom of the viewBox so EVERY ornament rests firmly on the shelf plank
 * with zero floating gap.
 */
export const KidsDecorSvgArt: React.FC<{ id: ShelfDecorPropId; className?: string }> = memo(
  ({ id, className = 'w-full h-full' }) => {
    switch (id) {
      case 'kids-rocket':
        return (
          <svg
            viewBox="0 0 64 72"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="32" cy="70.5" rx="20" ry="1.8" fill="#0f172a" opacity="0.35" />
            <rect x="18" y="65" width="28" height="6" rx="3" fill="#334155" stroke="#0f172a" strokeWidth="1" />
            <polygon points="32,66 24,52 40,52" fill="#fbbf24" />
            <polygon points="32,62 27,52 37,52" fill="#f97316" />
            <path d="M22 46 L11 65 H20 L22 36 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M42 46 L53 65 H44 L42 36 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M32 6 Q46 22 44 50 H20 Q18 22 32 6 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.8" />
            <path d="M32 6 Q39 14 41.5 22 H22.5 Q25 14 32 6 Z" fill="#ef4444" />
            <circle cx="32" cy="34" r="7.5" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="2.2" />
            <circle cx="29.5" cy="31.5" r="2.2" fill="#e0f2fe" />
          </svg>
        );
      case 'kids-dino':
        return (
          <svg
            viewBox="0 0 68 70"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="34" cy="68.2" rx="22" ry="2.2" fill="#14532d" opacity="0.45" />
            <path d="M18 52 Q8 52 10 42 Q14 45 20 44 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.6" />
            <rect x="20" y="54" width="11" height="15" rx="4" fill="#16a34a" stroke="#14532d" strokeWidth="1.6" />
            <rect x="36" y="54" width="11" height="15" rx="4" fill="#16a34a" stroke="#14532d" strokeWidth="1.6" />
            <ellipse cx="33" cy="46" rx="16" ry="15" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" />
            <ellipse cx="36" cy="48" rx="9" ry="10" fill="#bbf7d0" />
            <polygon points="18,30 12,26 19,22" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
            <polygon points="22,20 17,14 25,13" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
            <ellipse cx="40" cy="22" rx="16" ry="13" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" />
            <circle cx="44" cy="19" r="3" fill="#0f172a" />
            <circle cx="45" cy="18" r="1" fill="#ffffff" />
            <path d="M44 26 Q49 28 53 25" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="44" y="42" width="14" height="11" rx="2" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.4" />
            <line x1="51" y1="42" x2="51" y2="53" stroke="#fef08a" strokeWidth="1.4" />
          </svg>
        );
      case 'kids-globe':
        return (
          <svg
            viewBox="0 0 64 73"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="32" cy="71.5" rx="21" ry="1.8" fill="#451a03" opacity="0.35" />
            <rect x="14" y="65" width="36" height="7" rx="3.2" fill="#92400e" stroke="#451a03" strokeWidth="1.4" />
            <rect x="29" y="55" width="6" height="11" fill="#d97706" />
            <path d="M32 10 A24 24 0 1 1 12 46" fill="none" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" />
            <circle cx="32" cy="34" r="19" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="1.8" />
            <path d="M21 26 Q26 20 33 24 Q36 30 28 33 Q22 33 21 26 Z" fill="#4ade80" />
            <path d="M35 37 Q44 33 46 42 Q41 49 33 46 Z" fill="#22c55e" />
            <path d="M18 42 Q22 40 25 46 Q21 50 18 42 Z" fill="#4ade80" />
            <circle cx="24" cy="22" r="3" fill="#e0f2fe" opacity="0.55" />
          </svg>
        );
      case 'kids-owl':
        return (
          <svg
            viewBox="0 0 64 71"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="32" cy="69.6" rx="22" ry="1.8" fill="#451a03" opacity="0.35" />
            <rect x="12" y="64" width="40" height="6" rx="2.6" fill="#78350f" stroke="#451a03" strokeWidth="1" />
            <ellipse cx="26" cy="63" rx="5" ry="3" fill="#f59e0b" />
            <ellipse cx="38" cy="63" rx="5" ry="3" fill="#f59e0b" />
            <ellipse cx="32" cy="41" rx="20" ry="23" fill="#b45309" stroke="#451a03" strokeWidth="1.8" />
            <path d="M15 24 L17 10 L26 20 Z M49 24 L47 10 L38 20 Z" fill="#92400e" stroke="#451a03" strokeWidth="1.5" strokeLinejoin="round" />
            <ellipse cx="32" cy="48" rx="12" ry="13" fill="#fef3c7" />
            <circle cx="24.5" cy="31" r="7.5" fill="#fef9c3" stroke="#1e293b" strokeWidth="2.2" />
            <circle cx="39.5" cy="31" r="7.5" fill="#fef9c3" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="32" y1="31" x2="32" y2="31" stroke="#1e293b" strokeWidth="3" />
            <circle cx="24.5" cy="31" r="3.2" fill="#0f172a" />
            <circle cx="39.5" cy="31" r="3.2" fill="#0f172a" />
            <circle cx="25.8" cy="29.8" r="1.2" fill="#ffffff" />
            <circle cx="40.8" cy="29.8" r="1.2" fill="#ffffff" />
            <polygon points="32,35 28,42 36,42" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
            <polygon points="32,46 24,42 24,50" fill="#ef4444" />
            <polygon points="32,46 40,42 40,50" fill="#ef4444" />
            <circle cx="32" cy="46" r="2.2" fill="#fbbf24" />
          </svg>
        );
      case 'kids-headphones':
        return (
          <svg
            viewBox="0 0 68 69"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="34" cy="67.5" rx="20" ry="1.8" fill="#0f172a" opacity="0.35" />
            <rect x="16" y="62" width="36" height="6" rx="2.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
            <rect x="31.5" y="16" width="5" height="47" fill="#334155" />
            <path d="M16 40 V32 A18 18 0 0 1 52 32 V40" fill="none" stroke="#3b82f6" strokeWidth="7" strokeLinecap="round" />
            <path d="M18 32 A16 16 0 0 1 50 32" fill="none" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
            <rect x="10" y="34" width="12" height="24" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <rect x="46" y="34" width="12" height="24" rx="6" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="16" cy="46" r="3" fill="#38bdf8" />
            <circle cx="52" cy="46" r="3" fill="#fbbf24" />
          </svg>
        );
      case 'kids-trophy':
        return (
          <svg
            viewBox="0 0 64 72"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="32" cy="70.8" rx="22" ry="1.8" fill="#451a03" opacity="0.35" />
            <rect x="13" y="62" width="38" height="9" rx="2.2" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
            <rect x="21" y="65" width="22" height="3.5" rx="1" fill="#fde047" />
            <rect x="28" y="48" width="8" height="15" fill="#eab308" />
            <path d="M18 18 H8 Q6 36 22 38" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <path d="M46 18 H56 Q58 36 42 38" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <path d="M16 12 H48 V30 Q48 50 32 50 Q16 50 16 30 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
            <path d="M32 20 L34.6 25.4 L40.5 26.2 L36.2 30.3 L37.3 36.2 L32 33.4 L26.7 36.2 L27.8 30.3 L23.5 26.2 L29.4 25.4 Z" fill="#fef9c3" stroke="#b45309" strokeWidth="1" />
          </svg>
        );
      case 'kids-plant':
        return (
          <svg
            viewBox="0 0 60 70"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="30" cy="68.8" rx="16" ry="1.8" fill="#451a03" opacity="0.35" />
            <polygon points="15,43 45,43 40,69 20,69" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="12" y="38" width="36" height="7" rx="2.5" fill="#f97316" stroke="#7c2d12" strokeWidth="1.5" />
            <rect x="22" y="13" width="16" height="27" rx="8" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" />
            <path d="M22 27 H16 A4 4 0 0 1 12 23 V19" fill="none" stroke="#22c55e" strokeWidth="6" strokeLinecap="round" />
            <path d="M38 23 H44 A4 4 0 0 0 48 19 V15" fill="none" stroke="#22c55e" strokeWidth="6" strokeLinecap="round" />
            <circle cx="30" cy="10" r="4.5" fill="#f472b6" stroke="#9d174d" strokeWidth="1.1" />
            <circle cx="30" cy="10" r="1.8" fill="#fef08a" />
            <circle cx="27" cy="26" r="1.5" fill="#0f172a" />
            <circle cx="33" cy="26" r="1.5" fill="#0f172a" />
            <path d="M27.5 30 Q30 32.5 32.5 30" fill="none" stroke="#14532d" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );
      case 'kids-telescope':
        return (
          <svg
            viewBox="0 0 68 71"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="34" cy="69.5" rx="20" ry="1.8" fill="#451a03" opacity="0.35" />
            <line x1="34" y1="36" x2="18" y2="69" stroke="#92400e" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="34" y1="36" x2="50" y2="69" stroke="#92400e" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="34" y1="36" x2="34" y2="69" stroke="#b45309" strokeWidth="3.2" strokeLinecap="round" />
            <g transform="rotate(-28 34 28)">
              <rect x="14" y="21" width="38" height="12" rx="3" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.8" />
              <rect x="46" y="18" width="9" height="18" rx="2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
              <rect x="9" y="23" width="6" height="8" rx="1.5" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
            </g>
            <circle cx="34" cy="36" r="4" fill="#fde047" stroke="#78350f" strokeWidth="1.4" />
          </svg>
        );
      case 'kids-gamepad':
        return (
          <svg
            viewBox="0 0 72 60"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="36" cy="58.6" rx="24" ry="1.8" fill="#0f172a" opacity="0.35" />
            <rect x="18" y="52" width="36" height="6.5" rx="2.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1" />
            <rect x="33" y="42" width="6" height="12" fill="#334155" />
            <path
              d="M22 18 H50 Q62 18 64 36 Q66 50 54 50 Q48 50 44 42 H28 Q24 50 18 50 Q6 50 8 36 Q10 18 22 18 Z"
              fill="#334155"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <rect x="19" y="28" width="12" height="4" rx="1.5" fill="#e2e8f0" />
            <rect x="23" y="24" width="4" height="12" rx="1.5" fill="#e2e8f0" />
            <circle cx="46" cy="28" r="3" fill="#f43f5e" />
            <circle cx="53" cy="31" r="3" fill="#38bdf8" />
            <circle cx="46" cy="36" r="3" fill="#4ade80" />
            <circle cx="39" cy="31" r="3" fill="#fbbf24" />
          </svg>
        );
      case 'kids-fairy-house':
        return (
          <svg
            viewBox="0 0 68 72"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="34" cy="69" rx="28" ry="3" fill="#4ade80" stroke="#16a34a" strokeWidth="1" />
            <rect x="20" y="38" width="28" height="31" rx="5" fill="#fef3c7" stroke="#be185d" strokeWidth="1.6" />
            <path d="M27 69 V55 A7 7 0 0 1 41 55 V69 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="1.5" />
            <circle cx="37" cy="60" r="1.6" fill="#fef08a" />
            <path d="M6 42 Q34 4 62 42 Q34 48 6 42 Z" fill="#ec4899" stroke="#9d174d" strokeWidth="1.8" />
            <circle cx="23" cy="27" r="4" fill="#fce7f3" />
            <circle cx="44" cy="24" r="3.4" fill="#fce7f3" />
            <circle cx="34" cy="17" r="2.6" fill="#fef9c3" />
            <circle cx="15" cy="36" r="2.2" fill="#fce7f3" />
            <circle cx="51" cy="35" r="2.5" fill="#fce7f3" />
            <circle cx="16" cy="66.5" r="3.5" fill="#f9a8d4" stroke="#be185d" strokeWidth="0.9" />
            <circle cx="16" cy="66.5" r="1.4" fill="#fef08a" />
            <circle cx="53" cy="66" r="3.8" fill="#e879f9" stroke="#86198f" strokeWidth="0.9" />
            <circle cx="53" cy="66" r="1.4" fill="#fef08a" />
          </svg>
        );
      case 'kids-flower-bouquet':
        return (
          <svg
            viewBox="0 0 66 71"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="33" cy="69.8" rx="19" ry="1.8" fill="#9d174d" opacity="0.28" />
            <path d="M21 43 H45 L49 70 H17 Z" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M19.5 55 H46.5" stroke="#ec4899" strokeWidth="2.5" />
            <line x1="27" y1="43" x2="21" y2="24" stroke="#16a34a" strokeWidth="2.6" />
            <line x1="33" y1="43" x2="34" y2="18" stroke="#16a34a" strokeWidth="2.6" />
            <line x1="39" y1="43" x2="46" y2="26" stroke="#16a34a" strokeWidth="2.6" />
            <ellipse cx="22" cy="34" rx="5.5" ry="2.6" fill="#4ade80" transform="rotate(-30 22 34)" />
            <ellipse cx="44" cy="35" rx="5.5" ry="2.6" fill="#4ade80" transform="rotate(30 44 35)" />
            <circle cx="21" cy="23" r="8" fill="#f472b6" stroke="#9d174d" strokeWidth="1.3" />
            <circle cx="21" cy="23" r="3.5" fill="#fbcfe8" />
            <circle cx="34" cy="17" r="8.5" fill="#ffffff" stroke="#ec4899" strokeWidth="1.3" />
            <circle cx="34" cy="17" r="3.6" fill="#fde047" />
            <circle cx="46" cy="25" r="7.5" fill="#e879f9" stroke="#86198f" strokeWidth="1.2" />
            <circle cx="46" cy="25" r="2.8" fill="#fef08a" />
            <ellipse cx="52" cy="13" rx="4" ry="2.6" fill="#f472b6" transform="rotate(-20 52 13)" />
            <ellipse cx="56" cy="15" rx="3.4" ry="2.2" fill="#f9a8d4" transform="rotate(20 56 15)" />
          </svg>
        );
      case 'kids-butterfly-jar':
        return (
          <svg
            viewBox="0 0 64 71"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="32" cy="69.8" rx="19" ry="1.8" fill="#9d174d" opacity="0.28" />
            <rect x="20" y="10" width="24" height="8" rx="3" fill="#ec4899" stroke="#9d174d" strokeWidth="1.4" />
            <rect x="14" y="18" width="36" height="52" rx="10" fill="#fce7f3" fillOpacity="0.92" stroke="#f472b6" strokeWidth="2" />
            <rect x="18" y="22" width="6" height="38" rx="3" fill="#ffffff" opacity="0.6" />
            <circle cx="33" cy="45" r="11" fill="#f9a8d4" opacity="0.65" />
            <path d="M33 34 L35.2 40 L41 42 L35.2 44 L33 50 L30.8 44 L25 42 L30.8 40 Z" fill="#fef08a" />
            <circle cx="26" cy="30" r="2.2" fill="#e879f9" />
            <circle cx="41" cy="32" r="2" fill="#fef08a" />
            <circle cx="39" cy="56" r="2.4" fill="#ec4899" />
            <circle cx="26" cy="57" r="1.8" fill="#fef9c3" />
          </svg>
        );
      case 'kids-unicorn':
        return (
          <svg
            viewBox="0 0 70 76"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            {/* Solid ceramic figurine base resting flush on shelf */}
            <ellipse cx="35" cy="74.5" rx="22" ry="2" fill="#9d174d" opacity="0.32" />
            <rect x="14" y="68" width="42" height="7" rx="3.2" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
            <path d="M23 54 Q35 60 47 54 L49 69 H21 Z" fill="#fffafd" stroke="#ec4899" strokeWidth="1.6" />
            {/* Golden horn */}
            <polygon points="35,4 29,22 41,22" fill="#fde047" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
            {/* Rainbow mane */}
            <path d="M18 25 Q10 38 16 54 Q22 48 24 38 Z" fill="#f472b6" />
            <path d="M16 32 Q6 45 12 60 Q20 53 22 42 Z" fill="#c084fc" />
            <path d="M22 23 Q14 33 18 42" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            {/* Ears & head */}
            <ellipse cx="26" cy="23" rx="5" ry="9" fill="#fdf2f8" stroke="#be185d" strokeWidth="1.5" transform="rotate(-18 26 23)" />
            <ellipse cx="44" cy="23" rx="5" ry="9" fill="#fdf2f8" stroke="#be185d" strokeWidth="1.5" transform="rotate(18 44 23)" />
            <ellipse cx="35" cy="40" rx="20" ry="19" fill="#ffffff" stroke="#ec4899" strokeWidth="1.8" />
            <path d="M25 37 Q28 33 31 37" fill="none" stroke="#831843" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M39 37 Q42 33 45 37" fill="none" stroke="#831843" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="23" cy="44" rx="3.5" ry="2" fill="#f9a8d4" />
            <ellipse cx="47" cy="44" rx="3.5" ry="2" fill="#f9a8d4" />
            <path d="M32 45 Q35 48 38 45" fill="none" stroke="#be185d" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="29" cy="22" r="3.4" fill="#f472b6" />
            <circle cx="35" cy="21" r="3.8" fill="#e879f9" />
            <circle cx="41" cy="22" r="3.4" fill="#f472b6" />
            <circle cx="35" cy="21" r="1.4" fill="#fef08a" />
          </svg>
        );
      case 'kids-compass':
      default:
        return (
          <svg
            viewBox="0 0 64 71"
            preserveAspectRatio="xMidYMax meet"
            className={className}
            aria-hidden="true"
          >
            <ellipse cx="32" cy="69.8" rx="18" ry="1.8" fill="#451a03" opacity="0.35" />
            <rect x="16" y="64" width="32" height="6" rx="2.8" fill="#78350f" stroke="#451a03" strokeWidth="1" />
            <rect x="29" y="58" width="6" height="7" fill="#d97706" />
            <circle cx="32" cy="12" r="5" fill="none" stroke="#eab308" strokeWidth="2.6" />
            <circle cx="32" cy="38" r="23" fill="#fbbf24" stroke="#78350f" strokeWidth="2.2" />
            <circle cx="32" cy="38" r="17.5" fill="#fefce8" stroke="#b45309" strokeWidth="1.4" />
            <polygon points="32,22 36,38 32,36 28,38" fill="#ef4444" />
            <polygon points="32,54 36,38 32,40 28,38" fill="#2563eb" />
            <circle cx="32" cy="38" r="2.8" fill="#eab308" stroke="#78350f" strokeWidth="1" />
          </svg>
        );
    }
  }
);

export const KidsBookendSvgArt: React.FC<{
  id: 'kids-rockets' | 'kids-owls' | 'kids-fairies';
  side: 'left' | 'right';
  className?: string;
}> = memo(({ id, side, className = 'w-full h-full' }) => {
  const flip = side === 'right';
  return (
    <div className={`${className} flex items-end justify-center ${flip ? '-scale-x-100' : ''}`}>
      {id === 'kids-fairies' ? (
        <svg
          viewBox="0 0 58 82"
          preserveAspectRatio="xMidYMax meet"
          className="w-full h-full drop-shadow-[0_2px_4px_rgba(190,24,93,0.32)]"
          aria-hidden="true"
        >
          <path d="M4 76 H52 V82 H4 Z" fill="#be185d" />
          <path d="M44 16 H50 V78 H44 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="1.4" />
          <path d="M42 46 Q12 10 10 38 Q18 52 42 50 Z" fill="#fce7f3" stroke="#ec4899" strokeWidth="1.8" />
          <path d="M42 50 Q16 54 18 72 Q30 70 42 56 Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="1.6" />
          <circle cx="22" cy="70" r="6" fill="#ec4899" stroke="#fdf2f8" strokeWidth="1.2" />
          <circle cx="22" cy="70" r="2.2" fill="#fef08a" />
          <circle cx="34" cy="72" r="4.5" fill="#e879f9" stroke="#fdf2f8" strokeWidth="1.1" />
          <circle cx="34" cy="72" r="1.6" fill="#fef08a" />
          <path d="M24 34 L25.6 37.8 L29.4 39.4 L25.6 41 L24 44.8 L22.4 41 L18.6 39.4 L22.4 37.8 Z" fill="#fef08a" />
        </svg>
      ) : id === 'kids-rockets' ? (
        <svg
          viewBox="0 0 58 82"
          preserveAspectRatio="xMidYMax meet"
          className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.42)]"
          aria-hidden="true"
        >
          <path d="M4 76 H52 V82 H4 Z" fill="#1e3a8a" />
          <path d="M44 18 H50 V78 H44 Z" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.4" />
          <polygon points="24,74 17,60 31,60" fill="#fbbf24" />
          <path d="M16 54 L8 62 L14 42 Z M32 54 L40 62 L34 42 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.2" />
          <path d="M24 12 Q36 26 34 56 H14 Q12 26 24 12 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.8" />
          <path d="M24 12 Q30 19 32 26 H16 Q18 19 24 12 Z" fill="#f97316" />
          <circle cx="24" cy="39" r="6" fill="#38bdf8" stroke="#1e3a8a" strokeWidth="1.8" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 58 82"
          preserveAspectRatio="xMidYMax meet"
          className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.42)]"
          aria-hidden="true"
        >
          <path d="M4 76 H52 V82 H4 Z" fill="#78350f" />
          <path d="M44 16 H50 V78 H44 Z" fill="#15803d" stroke="#14532d" strokeWidth="1.4" />
          <ellipse cx="25" cy="54" rx="16" ry="22" fill="#b45309" stroke="#451a03" strokeWidth="1.6" />
          <path d="M12 38 L14 25 L22 35 Z M38 38 L36 25 L28 35 Z" fill="#92400e" />
          <ellipse cx="25" cy="60" rx="10" ry="12" fill="#fef3c7" />
          <circle cx="19" cy="45" r="5.5" fill="#fef9c3" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="31" cy="45" r="5.5" fill="#fef9c3" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="19" cy="45" r="2.2" fill="#0f172a" />
          <circle cx="31" cy="45" r="2.2" fill="#0f172a" />
          <polygon points="25,48 22,54 28,54" fill="#f59e0b" />
        </svg>
      )}
    </div>
  );
});
