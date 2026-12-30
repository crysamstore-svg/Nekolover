import React, { memo, useState, useEffect } from 'react';
import { ShelfStyle } from '../types';
import { sanitizeImageUrl } from '../utils/sanitizeHtml';

const hashId = (str: string): number => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Full-cover SVG storybook illustrations for Kids Mode books that do not have
 * an uploaded or embedded cover image. Pure CSS/SVG (no photo cutouts).
 */
export const KidsBookCoverArt: React.FC<{
  style: ShelfStyle;
  bookId: string;
  orderIndex: number;
  className?: string;
}> = memo(({ style, bookId, orderIndex, className = 'w-full h-full' }) => {
  const variant = (hashId(bookId) + Math.abs(orderIndex)) % 4;
  const uid = `${style}-${variant}`;

  if (style === 'kids-fairy') {
    if (variant === 0) {
      // Fairy Castle on Pink Clouds
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff0f6" />
              <stop offset="48%" stopColor="#f9a8d4" />
              <stop offset="100%" stopColor="#db2777" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="92" cy="30" r="14" fill="#fef08a" opacity="0.92" />
          <circle cx="98" cy="26" r="12" fill="#fce7f3" opacity="0.88" />
          {/* Sparkles */}
          <path d="M24 28 L26 34 L32 36 L26 38 L24 44 L22 38 L16 36 L22 34 Z" fill="#fef9c3" />
          <path d="M62 18 L63.5 22 L67.5 23.5 L63.5 25 L62 29 L60.5 25 L56.5 23.5 L60.5 22 Z" fill="#ffffff" />
          {/* Fairy Castle */}
          <rect x="40" y="64" width="40" height="54" rx="2" fill="#fffafd" stroke="#eab308" strokeWidth="1.8" />
          <rect x="26" y="76" width="16" height="42" fill="#fce7f3" stroke="#eab308" strokeWidth="1.5" />
          <rect x="78" y="76" width="16" height="42" fill="#fce7f3" stroke="#eab308" strokeWidth="1.5" />
          <polygon points="60,34 36,65 84,65" fill="#ec4899" stroke="#eab308" strokeWidth="1.6" />
          <polygon points="34,54 22,77 46,77" fill="#f472b6" stroke="#eab308" strokeWidth="1.4" />
          <polygon points="86,54 74,77 98,77" fill="#f472b6" stroke="#eab308" strokeWidth="1.4" />
          <path d="M51 118 V96 A9 9 0 0 1 69 96 V118 Z" fill="#facc15" stroke="#be185d" strokeWidth="1.4" />
          <circle cx="60" cy="78" r="5" fill="#fef08a" stroke="#be185d" strokeWidth="1.2" />
          <rect x="31" y="88" width="6" height="9" rx="3" fill="#fef08a" />
          <rect x="83" y="88" width="6" height="9" rx="3" fill="#fef08a" />
          {/* Clouds */}
          <path d="M0 120 Q16 106 32 118 Q48 104 68 116 Q88 104 106 118 Q114 112 120 118 V180 H0 Z" fill="#fff5fa" />
          <path d="M0 132 Q24 120 48 130 Q78 118 120 132 V180 H0 Z" fill="#fbcfe8" opacity="0.72" />
        </svg>
      );
    }
    if (variant === 1) {
      // Enchanted Flower Garden & Golden Butterfly
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#fbcfe8" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="60" cy="64" r="34" fill="#fef9c3" opacity="0.7" />
          <circle cx="60" cy="64" r="22" fill="#ffffff" opacity="0.65" />
          {/* Golden butterfly */}
          <g transform="translate(60 58)">
            <ellipse cx="-14" cy="-6" rx="14" ry="10" fill="#ec4899" stroke="#fde047" strokeWidth="1.8" transform="rotate(-18 -14 -6)" />
            <ellipse cx="14" cy="-6" rx="14" ry="10" fill="#ec4899" stroke="#fde047" strokeWidth="1.8" transform="rotate(18 14 -6)" />
            <ellipse cx="-10" cy="8" rx="9" ry="7" fill="#f9a8d4" stroke="#eab308" strokeWidth="1.5" />
            <ellipse cx="10" cy="8" rx="9" ry="7" fill="#f9a8d4" stroke="#eab308" strokeWidth="1.5" />
            <rect x="-2.5" y="-12" width="5" height="24" rx="2.5" fill="#92400e" />
            <circle cx="-13" cy="-7" r="3" fill="#fef08a" />
            <circle cx="13" cy="-7" r="3" fill="#fef08a" />
          </g>
          {/* Floating flowers */}
          <g transform="translate(26 98)">
            <circle cx="0" cy="-6" r="6" fill="#ffffff" />
            <circle cx="6" cy="-2" r="6" fill="#ffffff" />
            <circle cx="4" cy="5" r="6" fill="#ffffff" />
            <circle cx="-4" cy="5" r="6" fill="#ffffff" />
            <circle cx="-6" cy="-2" r="6" fill="#ffffff" />
            <circle cx="0" cy="0" r="4.5" fill="#facc15" />
          </g>
          <g transform="translate(94 94) scale(0.9)">
            <circle cx="0" cy="-6" r="6" fill="#fdf2f8" />
            <circle cx="6" cy="-2" r="6" fill="#fdf2f8" />
            <circle cx="4" cy="5" r="6" fill="#fdf2f8" />
            <circle cx="-4" cy="5" r="6" fill="#fdf2f8" />
            <circle cx="-6" cy="-2" r="6" fill="#fdf2f8" />
            <circle cx="0" cy="0" r="4.5" fill="#eab308" />
          </g>
          <path d="M0 118 Q60 98 120 118 V180 H0 Z" fill="#f9a8d4" />
          <path d="M0 130 Q60 116 120 130 V180 H0 Z" fill="#db2777" opacity="0.55" />
          <path d="M24 24 L26 30 L32 32 L26 34 L24 40 L22 34 L16 32 L22 30 Z" fill="#eab308" />
          <path d="M96 32 L97.5 36.5 L102 38 L97.5 39.5 L96 44 L94.5 39.5 L90 38 L94.5 36.5 Z" fill="#facc15" />
        </svg>
      );
    }
    if (variant === 2) {
      // Golden Crown & Magic Wand
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#fbcfe8" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="60" cy="70" r="44" fill="#ffffff" opacity="0.4" />
          <path d="M24 88 L32 48 L50 68 L60 38 L70 68 L88 48 L96 88 Z" fill="#facc15" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
          <rect x="24" y="84" width="72" height="12" rx="4" fill="#eab308" stroke="#b45309" strokeWidth="1.6" />
          <circle cx="60" cy="64" r="5" fill="#ec4899" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="40" cy="78" r="3.5" fill="#ffffff" />
          <circle cx="80" cy="78" r="3.5" fill="#ffffff" />
          <circle cx="60" cy="90" r="3.5" fill="#fce7f3" />
          <path d="M18 32 L20 38 L26 40 L20 42 L18 48 L16 42 L10 40 L16 38 Z" fill="#ffffff" />
          <path d="M100 28 L102 33 L107 35 L102 37 L100 42 L98 37 L93 35 L98 33 Z" fill="#fef08a" />
          <path d="M0 120 Q30 108 60 116 Q90 124 120 112 V180 H0 Z" fill="#fff5fa" opacity="0.9" />
        </svg>
      );
    }
    // Hearts & Rainbow Arch
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="52%" stopColor="#fce7f3" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
        <path d="M14 114 A46 46 0 0 1 106 114" fill="none" stroke="#ec4899" strokeWidth="10" strokeLinecap="round" />
        <path d="M24 114 A36 36 0 0 1 96 114" fill="none" stroke="#facc15" strokeWidth="9" strokeLinecap="round" />
        <path d="M34 114 A26 26 0 0 1 86 114" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
        <path d="M60 44 C60 34 73 30 78 40 C83 30 96 34 96 44 C96 56 78 66 78 66 C78 66 60 56 60 44 Z" fill="#ec4899" stroke="#ffffff" strokeWidth="2" transform="translate(-18 22) scale(0.8)" />
        <circle cx="24" cy="112" r="14" fill="#ffffff" />
        <circle cx="96" cy="112" r="14" fill="#ffffff" />
        <rect x="0" y="114" width="120" height="66" fill="#fffafd" opacity="0.92" />
        <path d="M28 24 L30 30 L36 32 L30 34 L28 40 L26 34 L20 32 L26 30 Z" fill="#fef08a" />
        <path d="M96 34 L98 39 L103 41 L98 43 L96 48 L94 43 L89 41 L94 39 Z" fill="#ffffff" />
      </svg>
    );
  }

  if (style === 'kids-treehouse') {
    if (variant === 0) {
      // Cozy Forest Treehouse
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="56%" stopColor="#bbf7d0" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="94" cy="28" r="16" fill="#fde047" />
          {/* Tree trunk & canopy */}
          <rect x="46" y="64" width="28" height="66" fill="#92400e" />
          <circle cx="34" cy="54" r="24" fill="#22c55e" />
          <circle cx="86" cy="54" r="24" fill="#16a34a" />
          <circle cx="60" cy="40" r="28" fill="#4ade80" />
          {/* Wooden cabin */}
          <rect x="34" y="60" width="52" height="36" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
          <polygon points="60,40 24,62 96,62" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <rect x="52" y="72" width="16" height="24" rx="2" fill="#fef08a" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="42" cy="76" r="5" fill="#fef9c3" stroke="#78350f" strokeWidth="1.4" />
          <circle cx="78" cy="76" r="5" fill="#fef9c3" stroke="#78350f" strokeWidth="1.4" />
          <path d="M0 118 Q40 100 80 116 Q104 108 120 116 V180 H0 Z" fill="#15803d" />
        </svg>
      );
    }
    if (variant === 1) {
      // Friendly Owl Under Golden Moon
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="56%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="30" cy="30" r="16" fill="#fef08a" />
          <circle cx="36" cy="26" r="13" fill="#14532d" />
          <circle cx="92" cy="24" r="3" fill="#fef9c3" />
          <circle cx="74" cy="40" r="2.2" fill="#fef08a" />
          {/* Branch */}
          <path d="M0 100 Q50 92 120 102" fill="none" stroke="#92400e" strokeWidth="9" />
          {/* Cute Owl */}
          <ellipse cx="64" cy="74" rx="22" ry="25" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <polygon points="46,56 48,42 58,52" fill="#b45309" />
          <polygon points="82,56 80,42 70,52" fill="#b45309" />
          <ellipse cx="64" cy="82" rx="13" ry="14" fill="#fef3c7" />
          <circle cx="56" cy="64" r="7.5" fill="#fef9c3" stroke="#451a03" strokeWidth="2" />
          <circle cx="72" cy="64" r="7.5" fill="#fef9c3" stroke="#451a03" strokeWidth="2" />
          <circle cx="56" cy="64" r="3" fill="#0f172a" />
          <circle cx="72" cy="64" r="3" fill="#0f172a" />
          <polygon points="64,68 60,74 68,74" fill="#f59e0b" />
          <rect x="0" y="114" width="120" height="66" fill="#166534" opacity="0.92" />
        </svg>
      );
    }
    if (variant === 2) {
      // Sunny Forest Mushrooms
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <rect x="44" y="68" width="26" height="44" rx="8" fill="#fef9c3" stroke="#78350f" strokeWidth="1.8" />
          <path d="M18 72 Q57 20 96 72 Q57 82 18 72 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="40" cy="54" r="6" fill="#ffffff" />
          <circle cx="64" cy="46" r="5" fill="#fef9c3" />
          <circle cx="78" cy="62" r="4" fill="#ffffff" />
          <rect x="82" y="88" width="14" height="24" rx="5" fill="#fef9c3" stroke="#78350f" strokeWidth="1.4" />
          <path d="M68 92 Q89 66 110 92 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.5" />
          <circle cx="84" cy="82" r="3" fill="#fef08a" />
          <path d="M0 112 Q60 100 120 114 V180 H0 Z" fill="#16a34a" />
        </svg>
      );
    }
    // Mountain Adventure & Tent
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="56%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
        <circle cx="60" cy="42" r="22" fill="#fde047" />
        <polygon points="0,114 38,52 78,114" fill="#15803d" />
        <polygon points="44,114 88,46 120,114" fill="#166534" />
        <polygon points="38,52 28,68 48,68" fill="#fef9c3" />
        <polygon points="88,46 78,62 98,62" fill="#fef9c3" />
        {/* Tent */}
        <polygon points="60,78 30,114 90,114" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
        <polygon points="60,90 50,114 70,114" fill="#fef08a" />
        <rect x="0" y="114" width="120" height="66" fill="#14532d" />
      </svg>
    );
  }

  if (style === 'kids-arcade') {
    if (variant === 0) {
      // Comic Burst & Lightning Hero
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <polygon points="60,20 72,46 100,40 84,64 104,84 76,88 72,114 54,94 28,108 36,80 12,68 38,54 32,26 56,44" fill="#f97316" stroke="#fde047" strokeWidth="2" />
          <polygon points="68,26 36,78 58,78 48,112 86,62 64,62" fill="#fde047" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20" cy="24" r="4" fill="#fef08a" />
          <circle cx="102" cy="28" r="5" fill="#fb923c" />
          <rect x="0" y="116" width="120" height="64" fill="#1d4ed8" />
        </svg>
      );
    }
    if (variant === 1) {
      // Champion Trophy & Confetti
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="58%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="60" cy="64" r="42" fill="#fef08a" opacity="0.28" />
          <path d="M36 38 H22 Q18 66 42 70" fill="none" stroke="#fde047" strokeWidth="7" strokeLinecap="round" />
          <path d="M84 38 H98 Q102 66 78 70" fill="none" stroke="#fde047" strokeWidth="7" strokeLinecap="round" />
          <path d="M34 28 H86 V56 Q86 86 60 86 Q34 86 34 56 Z" fill="#facc15" stroke="#9a3412" strokeWidth="2.5" />
          <rect x="52" y="84" width="16" height="18" fill="#eab308" />
          <rect x="38" y="98" width="44" height="14" rx="4" fill="#7c2d12" stroke="#fde047" strokeWidth="1.6" />
          <path d="M60 40 L64 50 L75 51 L67 58 L69 69 L60 63 L51 69 L53 58 L45 51 L56 50 Z" fill="#ffffff" />
          <circle cx="20" cy="22" r="4" fill="#38bdf8" />
          <circle cx="100" cy="26" r="4" fill="#fef08a" />
          <rect x="0" y="116" width="120" height="64" fill="#1e3a8a" />
        </svg>
      );
    }
    if (variant === 2) {
      // Retro Arcade Gamepad
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="56%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
          <circle cx="60" cy="68" r="44" fill="#fde047" opacity="0.22" />
          <path d="M32 46 H88 Q106 46 108 72 Q110 94 92 94 Q82 94 74 82 H46 Q38 94 28 94 Q10 94 12 72 Q14 46 32 46 Z" fill="#0f172a" stroke="#fde047" strokeWidth="2.8" />
          <rect x="26" y="62" width="22" height="7" rx="2" fill="#e2e8f0" />
          <rect x="33.5" y="54.5" width="7" height="22" rx="2" fill="#e2e8f0" />
          <circle cx="78" cy="62" r="5.5" fill="#f43f5e" />
          <circle cx="90" cy="70" r="5.5" fill="#38bdf8" />
          <circle cx="78" cy="78" r="5.5" fill="#4ade80" />
          <circle cx="66" cy="70" r="5.5" fill="#fde047" />
          <path d="M24 22 L26 28 L32 30 L26 32 L24 38 L22 32 L16 30 L22 28 Z" fill="#fef08a" />
          <rect x="0" y="114" width="120" height="66" fill="#1e3a8a" />
        </svg>
      );
    }
    // Blazing Comet
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="56%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
        <polygon points="10,20 90,72 68,94" fill="#fde047" opacity="0.85" />
        <polygon points="18,44 82,78 66,92" fill="#fb923c" opacity="0.9" />
        <path d="M78 58 L84 72 L100 74 L88 84 L92 100 L78 92 L64 100 L68 84 L56 74 L72 72 Z" fill="#fef9c3" stroke="#ea580c" strokeWidth="2.2" />
        <circle cx="28" cy="90" r="4" fill="#ffffff" />
        <circle cx="98" cy="30" r="4" fill="#fef08a" />
        <rect x="0" y="116" width="120" height="64" fill="#1d4ed8" />
      </svg>
    );
  }

  // Default: kids-galaxy
  if (variant === 0) {
    // Ringed Saturn & Cosmic Nebula
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6d28d9" />
            <stop offset="55%" stopColor="#3730a3" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
        <circle cx="28" cy="36" r="24" fill="#f472b6" opacity="0.34" />
        <circle cx="94" cy="86" r="28" fill="#22d3ee" opacity="0.32" />
        <g transform="translate(60 68) rotate(-18)">
          <ellipse cx="0" cy="0" rx="48" ry="12" fill="none" stroke="#67e8f9" strokeWidth="6" />
          <circle cx="0" cy="0" r="24" fill="#f472b6" stroke="#fde047" strokeWidth="2" />
          <ellipse cx="0" cy="0" rx="48" ry="12" fill="none" stroke="#fde047" strokeWidth="2.2" strokeDasharray="44 100" />
        </g>
        <circle cx="24" cy="24" r="2.6" fill="#ffffff" />
        <circle cx="96" cy="26" r="3" fill="#fde047" />
        <path d="M22 92 L24 98 L30 100 L24 102 L22 108 L20 102 L14 100 L20 98 Z" fill="#fef08a" />
        <rect x="0" y="116" width="120" height="64" fill="#1e1b4b" opacity="0.88" />
      </svg>
    );
  }
  if (variant === 1) {
    // Rocket Launching Over Moon
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c1d95" />
            <stop offset="56%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
        <polygon points="60,112 46,84 74,84" fill="#fde047" />
        <polygon points="60,104 52,84 68,84" fill="#f97316" />
        <path d="M46 76 L30 90 L44 58 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.4" />
        <path d="M74 76 L90 90 L76 58 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.4" />
        <path d="M60 18 Q78 38 76 84 H44 Q42 38 60 18 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
        <path d="M60 18 Q70 30 72 42 H48 Q50 30 60 18 Z" fill="#ef4444" />
        <circle cx="60" cy="58" r="10" fill="#22d3ee" stroke="#1e1b4b" strokeWidth="2.4" />
        <circle cx="24" cy="30" r="2.6" fill="#fef08a" />
        <circle cx="96" cy="36" r="2.4" fill="#ffffff" />
        <path d="M0 116 Q60 98 120 116 V180 H0 Z" fill="#cbd5e1" />
        <circle cx="28" cy="126" r="6" fill="#94a3b8" opacity="0.55" />
      </svg>
    );
  }
  if (variant === 2) {
    // Glowing Star Constellation
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="56%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
        <polyline points="22,86 42,46 68,62 94,30 100,82" fill="none" stroke="#67e8f9" strokeWidth="2.2" strokeDasharray="4 4" />
        <circle cx="22" cy="86" r="6" fill="#fde047" />
        <circle cx="42" cy="46" r="7" fill="#ffffff" />
        <circle cx="68" cy="62" r="5.5" fill="#fde047" />
        <circle cx="94" cy="30" r="8" fill="#fef08a" />
        <circle cx="100" cy="82" r="5" fill="#67e8f9" />
        <rect x="0" y="114" width="120" height="66" fill="#1e1b4b" opacity="0.88" />
      </svg>
    );
  }
  // Twin Colorful Planets
  return (
    <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="54%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <rect width="120" height="180" fill={`url(#${uid}-sky)`} />
      <circle cx="42" cy="54" r="24" fill="#22d3ee" stroke="#fef08a" strokeWidth="2" />
      <circle cx="34" cy="48" r="6" fill="#67e8f9" />
      <circle cx="84" cy="84" r="18" fill="#f472b6" stroke="#fde047" strokeWidth="1.8" />
      <path d="M90 24 L92.5 31 L99.5 33.5 L92.5 36 L90 43 L87.5 36 L80.5 33.5 L87.5 31 Z" fill="#fef08a" />
      <circle cx="24" cy="96" r="3" fill="#ffffff" />
      <rect x="0" y="116" width="120" height="64" fill="#1e1b4b" opacity="0.9" />
    </svg>
  );
});

/**
 * Renders the book's real cover image (if available & valid) OR a rich
 * illustrative Kids Mode SVG cover when no image exists.
 */
export const KidsShelfBookCoverMedia: React.FC<{
  coverImage?: string;
  title: string;
  shelfStyle: ShelfStyle;
  bookId: string;
  orderIndex: number;
  onHasRealCoverChange?: (hasCover: boolean) => void;
}> = memo(({ coverImage, title, shelfStyle, bookId, orderIndex, onHasRealCoverChange }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeCover = !imgFailed ? sanitizeImageUrl(coverImage) : null;

  useEffect(() => {
    setImgFailed(false);
  }, [coverImage]);

  useEffect(() => {
    onHasRealCoverChange?.(Boolean(safeCover));
  }, [safeCover, onHasRealCoverChange]);

  if (safeCover) {
    return (
      <img
        src={safeCover}
        alt={`Portada de ${title}`}
        draggable={false}
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    );
  }

  return (
    <KidsBookCoverArt
      style={shelfStyle}
      bookId={bookId}
      orderIndex={orderIndex}
      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    />
  );
});
