import React, { memo } from 'react';
import { ShelfStyle } from '../types';

const hashId = (str: string): number => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Full-cover SVG illustrative artworks for Normal Mode bookcases when a book
 * does not have an uploaded or embedded cover image. Pure SVG (no photo cutouts).
 */
export const NormalBookCoverArt: React.FC<{
  style: ShelfStyle;
  bookId: string;
  orderIndex: number;
  className?: string;
}> = memo(({ style, bookId, orderIndex, className = 'w-full h-full' }) => {
  const variant = (hashId(bookId) + Math.abs(orderIndex)) % 4;
  const uid = `n-${style}-${variant}`;

  if (style === 'kawaii-bat') {
    if (variant === 0) {
      // Crescent Moon & Cute Bat over Pastel Clouds
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b2152" />
              <stop offset="52%" stopColor="#7c5096" />
              <stop offset="100%" stopColor="#f5c6df" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="62" cy="54" r="24" fill="#fef3c7" />
          <circle cx="71" cy="48" r="20" fill="#54336e" />
          {/* Cute bat silhouette */}
          <path d="M60 72 Q52 60 36 62 Q40 72 30 82 Q44 78 52 84 Q56 80 60 86 Q64 80 68 84 Q76 78 90 82 Q80 72 84 62 Q68 60 60 72 Z" fill="#2e1640" stroke="#f9a8d4" strokeWidth="1.2" />
          <circle cx="57" cy="73" r="1.4" fill="#fef08a" />
          <circle cx="63" cy="73" r="1.4" fill="#fef08a" />
          <path d="M24 34 L25.6 39 L30.5 40.5 L25.6 42 L24 47 L22.4 42 L17.5 40.5 L22.4 39 Z" fill="#fce7f3" />
          <path d="M96 32 L97.4 36 L101.5 37.5 L97.4 39 L96 43 L94.6 39 L90.5 37.5 L94.6 36 Z" fill="#fde68a" />
          <path d="M0 118 Q22 102 44 114 Q68 100 92 114 Q108 106 120 116 V180 H0 Z" fill="#4a2863" opacity="0.9" />
        </svg>
      );
    }
    if (variant === 1) {
      // Sakura Branch & Heart Sparkles
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fdf2f8" />
              <stop offset="52%" stopColor="#e9b8dc" />
              <stop offset="100%" stopColor="#6b3d85" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <path d="M-4 32 Q36 42 74 70 Q94 86 122 80" fill="none" stroke="#582f4f" strokeWidth="4.5" strokeLinecap="round" />
          <g transform="translate(36 46)">
            <circle cx="0" cy="-7" r="6.5" fill="#fff5fa" />
            <circle cx="6.5" cy="-2" r="6.5" fill="#fbcfe8" />
            <circle cx="4" cy="6" r="6.5" fill="#fff5fa" />
            <circle cx="-4" cy="6" r="6.5" fill="#fbcfe8" />
            <circle cx="-6.5" cy="-2" r="6.5" fill="#fff5fa" />
            <circle cx="0" cy="0" r="3.6" fill="#ec4899" />
          </g>
          <g transform="translate(82 72) scale(1.15)">
            <circle cx="0" cy="-7" r="6.5" fill="#fff5fa" />
            <circle cx="6.5" cy="-2" r="6.5" fill="#fbcfe8" />
            <circle cx="4" cy="6" r="6.5" fill="#fff5fa" />
            <circle cx="-4" cy="6" r="6.5" fill="#fbcfe8" />
            <circle cx="-6.5" cy="-2" r="6.5" fill="#fff5fa" />
            <circle cx="0" cy="0" r="3.6" fill="#f472b6" />
          </g>
          <path d="M30 96 C30 90 38 88 41 93 C44 88 52 90 52 96 C52 103 41 109 41 109 C41 109 30 103 30 96 Z" fill="#ec4899" opacity="0.82" />
          <rect x="0" y="116" width="120" height="64" fill="#3b1d52" opacity="0.82" />
        </svg>
      );
    }
    if (variant === 2) {
      // Lavender Starry Sky & Bow
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6e448e" />
              <stop offset="56%" stopColor="#a77ec4" />
              <stop offset="100%" stopColor="#f5c9e0" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="66" r="34" fill="#fdf2f8" opacity="0.26" />
          {/* Ribbon bow */}
          <path d="M60 66 Q38 40 28 62 Q22 76 60 72 Z" fill="#f472b6" stroke="#fff5fa" strokeWidth="1.6" />
          <path d="M60 66 Q82 40 92 62 Q98 76 60 72 Z" fill="#f472b6" stroke="#fff5fa" strokeWidth="1.6" />
          <path d="M56 72 L42 102 L52 96 L60 76 Z" fill="#ec4899" />
          <path d="M64 72 L78 102 L68 96 L60 76 Z" fill="#ec4899" />
          <circle cx="60" cy="68" r="7" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.4" />
          <path d="M24 26 L26 32 L32 34 L26 36 L24 42 L22 36 L16 34 L22 32 Z" fill="#fef9c3" />
          <path d="M96 32 L97.5 36.5 L102 38 L97.5 39.5 L96 44 L94.5 39.5 L90 38 L94.5 36.5 Z" fill="#ffffff" />
          <rect x="0" y="116" width="120" height="64" fill="#3b1d52" opacity="0.86" />
        </svg>
      );
    }
    // Velvet Rose & Pearl Arch
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e1640" />
            <stop offset="60%" stopColor="#6c3980" />
            <stop offset="100%" stopColor="#c47ab5" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <path d="M22 114 V64 A38 38 0 0 1 98 64 V114" fill="none" stroke="#f9a8d4" strokeWidth="2.4" opacity="0.85" />
        <circle cx="60" cy="62" r="20" fill="#ec4899" />
        <circle cx="60" cy="62" r="13" fill="#f472b6" />
        <circle cx="60" cy="62" r="6.5" fill="#fbcfe8" />
        <path d="M40 76 Q60 94 80 76" fill="none" stroke="#86efac" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="26" r="2.6" fill="#fef9c3" />
        <rect x="0" y="114" width="120" height="66" fill="#2a1438" opacity="0.92" />
      </svg>
    );
  }

  if (style === 'fantasy-gold') {
    if (variant === 0) {
      // Enchanted Golden Castle & Moon
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f2f3f" />
              <stop offset="52%" stopColor="#1e5166" />
              <stop offset="100%" stopColor="#b88a32" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="88" cy="30" r="16" fill="#fde68a" opacity="0.9" />
          <circle cx="94" cy="26" r="13" fill="#13384a" />
          <rect x="40" y="64" width="40" height="54" fill="#d9b46c" stroke="#fef3c7" strokeWidth="1.2" />
          <polygon points="60,28 36,65 84,65" fill="#1c4b5c" stroke="#facc15" strokeWidth="1.6" />
          <rect x="24" y="74" width="16" height="44" fill="#b89248" />
          <rect x="80" y="74" width="16" height="44" fill="#b89248" />
          <polygon points="32,50 21,75 43,75" fill="#0f3c4e" stroke="#facc15" strokeWidth="1.2" />
          <polygon points="88,50 77,75 99,75" fill="#0f3c4e" stroke="#facc15" strokeWidth="1.2" />
          <path d="M52 118 V96 A8 8 0 0 1 68 96 V118 Z" fill="#38bdf8" opacity="0.85" />
          <path d="M22 26 L23.8 31 L29 32.8 L23.8 34.5 L22 39.5 L20.2 34.5 L15 32.8 L20.2 31 Z" fill="#fef08a" />
          <rect x="0" y="116" width="120" height="64" fill="#0b2430" opacity="0.9" />
        </svg>
      );
    }
    if (variant === 1) {
      // Celestial Astrolabe & Gold Rings
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14323f" />
              <stop offset="56%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="66" r="36" fill="none" stroke="#fde047" strokeWidth="2.2" />
          <circle cx="60" cy="66" r="24" fill="none" stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="5 4" />
          <ellipse cx="60" cy="66" rx="44" ry="14" fill="none" stroke="#fef08a" strokeWidth="1.8" transform="rotate(-24 60 66)" />
          <ellipse cx="60" cy="66" rx="44" ry="14" fill="none" stroke="#fde68a" strokeWidth="1.6" transform="rotate(24 60 66)" />
          <circle cx="60" cy="66" r="10" fill="#fde047" />
          <path d="M60 18 L63 28 L72 30 L63 33 L60 42 L57 33 L48 30 L57 28 Z" fill="#fef9c3" />
          <rect x="0" y="114" width="120" height="66" fill="#0d232c" opacity="0.92" />
        </svg>
      );
    }
    if (variant === 2) {
      // Mystic Sword & Aquamarine Crystal
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#261a3b" />
              <stop offset="56%" stopColor="#3b2f63" />
              <stop offset="100%" stopColor="#0f3d4c" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="68" r="36" fill="#5eead4" opacity="0.18" />
          <polygon points="60,18 65,94 60,104 55,94" fill="#e2e8f0" stroke="#fde047" strokeWidth="1.2" />
          <rect x="38" y="48" width="44" height="6" rx="3" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
          <rect x="57" y="30" width="6" height="19" rx="2" fill="#92400e" />
          <circle cx="60" cy="27" r="4.5" fill="#22d3ee" stroke="#fef08a" strokeWidth="1.4" />
          <polygon points="60,86 72,102 60,114 48,102" fill="#2dd4bf" opacity="0.72" />
          <rect x="0" y="114" width="120" height="66" fill="#171226" opacity="0.92" />
        </svg>
      );
    }
    // Gilded Arch & Radiant Gem
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b290e" />
            <stop offset="50%" stopColor="#856322" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <path d="M22 118 V66 A38 38 0 0 1 98 66 V118" fill="none" stroke="#fde68a" strokeWidth="3" />
        <polygon points="60,34 84,66 60,98 36,66" fill="#06b6d4" stroke="#fef08a" strokeWidth="2.4" />
        <polygon points="60,34 72,66 60,98 48,66" fill="#67e8f9" opacity="0.55" />
        <circle cx="60" cy="22" r="2.6" fill="#ffffff" />
        <rect x="0" y="116" width="120" height="64" fill="#1e170a" opacity="0.92" />
      </svg>
    );
  }

  if (style === 'dark-gothic') {
    if (variant === 0) {
      // Velvet Arch & Crimson Rose
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#09070a" />
              <stop offset="54%" stopColor="#450a19" />
              <stop offset="100%" stopColor="#18050b" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <path d="M22 118 V62 Q60 12 98 62 V118" fill="none" stroke="#d4a259" strokeWidth="2" opacity="0.85" />
          <circle cx="60" cy="64" r="26" fill="#7f1d1d" opacity="0.35" />
          <circle cx="60" cy="64" r="16" fill="#9f1239" stroke="#d4a259" strokeWidth="1" />
          <circle cx="60" cy="64" r="10" fill="#be123c" />
          <circle cx="60" cy="64" r="4.5" fill="#4c0519" />
          <path d="M60 80 V114" stroke="#166534" strokeWidth="2.5" />
          <rect x="0" y="114" width="120" height="66" fill="#09070a" opacity="0.92" />
        </svg>
      );
    }
    if (variant === 1) {
      // Blood Moon & Raven Silhouette
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c0a0d" />
              <stop offset="52%" stopColor="#3b0714" />
              <stop offset="100%" stopColor="#090609" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="54" r="28" fill="#be123c" opacity="0.9" />
          <circle cx="60" cy="54" r="34" fill="none" stroke="#f43f5e" strokeWidth="1" opacity="0.35" />
          {/* Branch & raven */}
          <path d="M10 92 Q54 84 114 96" fill="none" stroke="#090609" strokeWidth="6" />
          <path d="M52 86 Q56 58 70 58 Q74 60 82 64 Q74 66 72 72 Q70 84 56 88 L40 100 Z" fill="#090609" />
          <circle cx="69" cy="63" r="1.4" fill="#fde68a" />
          <rect x="0" y="114" width="120" height="66" fill="#09070a" opacity="0.94" />
        </svg>
      );
    }
    if (variant === 2) {
      // Ornate Dagger & Gold Filigree
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14080e" />
              <stop offset="56%" stopColor="#2e0b16" />
              <stop offset="100%" stopColor="#09070a" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <polygon points="60,22 65,94 60,108 55,94" fill="#cbd5e1" stroke="#d4a259" strokeWidth="1" />
          <path d="M36 48 Q60 56 84 48" fill="none" stroke="#d4a259" strokeWidth="4" strokeLinecap="round" />
          <rect x="57" y="30" width="6" height="20" rx="2" fill="#7f1d1d" stroke="#d4a259" strokeWidth="1" />
          <circle cx="60" cy="26" r="4.5" fill="#9f1239" stroke="#d4a259" strokeWidth="1.2" />
          <rect x="18" y="18" width="84" height="88" rx="4" fill="none" stroke="#d4a259" strokeWidth="1" opacity="0.45" />
          <rect x="0" y="114" width="120" height="66" fill="#09070a" opacity="0.94" />
        </svg>
      );
    }
    // Midnight Candle & Glowing Flame
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b080c" />
            <stop offset="50%" stopColor="#2c0d19" />
            <stop offset="100%" stopColor="#0a0609" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <circle cx="60" cy="48" r="28" fill="#fbbf24" opacity="0.2" />
        <path d="M60 28 Q68 42 60 54 Q52 42 60 28 Z" fill="#fde047" />
        <path d="M60 36 Q64 44 60 51 Q56 44 60 36 Z" fill="#f97316" />
        <rect x="48" y="56" width="24" height="58" rx="3" fill="#e2e8f0" stroke="#9f1239" strokeWidth="1" />
        <path d="M48 64 Q53 74 56 64 Q62 80 65 64 Q69 72 72 64" fill="#9f1239" opacity="0.82" />
        <rect x="0" y="114" width="120" height="66" fill="#09070a" opacity="0.94" />
      </svg>
    );
  }

  if (style === 'wood-oak') {
    if (variant === 0) {
      // Vintage Botanical Fern & Sunbeams
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b2718" />
              <stop offset="54%" stopColor="#6b4426" />
              <stop offset="100%" stopColor="#2c1c10" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="56" r="32" fill="#f59e0b" opacity="0.18" />
          <path d="M60 112 Q58 68 60 26" fill="none" stroke="#d9f99d" strokeWidth="2.4" />
          <ellipse cx="46" cy="46" rx="14" ry="5.5" fill="#84cc16" transform="rotate(-24 46 46)" opacity="0.85" />
          <ellipse cx="74" cy="46" rx="14" ry="5.5" fill="#84cc16" transform="rotate(24 74 46)" opacity="0.85" />
          <ellipse cx="44" cy="68" rx="16" ry="6" fill="#65a30d" transform="rotate(-22 44 68)" opacity="0.88" />
          <ellipse cx="76" cy="68" rx="16" ry="6" fill="#65a30d" transform="rotate(22 76 68)" opacity="0.88" />
          <ellipse cx="46" cy="90" rx="14" ry="5.5" fill="#4d7c0f" transform="rotate(-20 46 90)" opacity="0.9" />
          <ellipse cx="74" cy="90" rx="14" ry="5.5" fill="#4d7c0f" transform="rotate(20 74 90)" opacity="0.9" />
          <rect x="0" y="114" width="120" height="66" fill="#23160d" opacity="0.9" />
        </svg>
      );
    }
    if (variant === 1) {
      // Classic Compass Rose
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4f331e" />
              <stop offset="56%" stopColor="#855834" />
              <stop offset="100%" stopColor="#322014" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="64" r="34" fill="none" stroke="#fde68a" strokeWidth="2" />
          <circle cx="60" cy="64" r="28" fill="none" stroke="#d97706" strokeWidth="1" />
          <polygon points="60,24 67,64 60,56 53,64" fill="#fef3c7" />
          <polygon points="60,104 67,64 60,72 53,64" fill="#b45309" />
          <polygon points="20,64 60,57 52,64 60,71" fill="#fde68a" />
          <polygon points="100,64 60,57 68,64 60,71" fill="#d97706" />
          <circle cx="60" cy="64" r="5" fill="#78350f" stroke="#fde68a" strokeWidth="1.5" />
          <rect x="0" y="114" width="120" height="66" fill="#23160d" opacity="0.92" />
        </svg>
      );
    }
    if (variant === 2) {
      // Mountain Peaks & Golden Sun
      return (
        <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c2d12" />
              <stop offset="52%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#3b2314" />
            </linearGradient>
          </defs>
          <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
          <circle cx="60" cy="48" r="22" fill="#fef3c7" opacity="0.9" />
          <polygon points="0,114 40,56 76,114" fill="#5c361c" />
          <polygon points="44,114 86,48 120,114" fill="#3e2412" />
          <polygon points="40,56 30,72 48,72" fill="#fde68a" opacity="0.85" />
          <polygon points="86,48 76,66 96,66" fill="#fde68a" opacity="0.85" />
          <rect x="0" y="114" width="120" height="66" fill="#23160d" opacity="0.94" />
        </svg>
      );
    }
    // Autumn Oak Leaf & Crescent Frame
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e1d12" />
            <stop offset="56%" stopColor="#5e3c23" />
            <stop offset="100%" stopColor="#1e130c" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <rect x="16" y="18" width="88" height="88" rx="44" fill="none" stroke="#f59e0b" strokeWidth="1.8" opacity="0.7" />
        <path d="M60 28 Q84 46 72 68 Q68 84 60 92 Q52 84 48 68 Q36 46 60 28 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.4" />
        <line x1="60" y1="36" x2="60" y2="104" stroke="#78350f" strokeWidth="2.2" />
        <rect x="0" y="114" width="120" height="66" fill="#23160d" opacity="0.94" />
      </svg>
    );
  }

  // Default: digital-neon
  if (variant === 0) {
    // Synthwave Horizon Grid & Cyan Sun
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="52%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#083344" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <circle cx="60" cy="64" r="28" fill="#22d3ee" opacity="0.9" />
        <rect x="28" y="64" width="64" height="4" fill="#312e81" />
        <rect x="28" y="74" width="64" height="5" fill="#1e1b4b" />
        <line x1="0" y1="90" x2="120" y2="90" stroke="#f472b6" strokeWidth="2" />
        <line x1="60" y1="90" x2="0" y2="118" stroke="#22d3ee" strokeWidth="1.2" opacity="0.7" />
        <line x1="60" y1="90" x2="40" y2="118" stroke="#22d3ee" strokeWidth="1.2" opacity="0.7" />
        <line x1="60" y1="90" x2="80" y2="118" stroke="#22d3ee" strokeWidth="1.2" opacity="0.7" />
        <line x1="60" y1="90" x2="120" y2="118" stroke="#22d3ee" strokeWidth="1.2" opacity="0.7" />
        <rect x="0" y="114" width="120" height="66" fill="#020617" opacity="0.9" />
      </svg>
    );
  }
  if (variant === 1) {
    // Neon Prism Triangle
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="56%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <polygon points="60,24 98,92 22,92" fill="none" stroke="#22d3ee" strokeWidth="3.2" />
        <polygon points="60,38 86,86 34,86" fill="none" stroke="#e879f9" strokeWidth="2.2" />
        <circle cx="60" cy="68" r="7" fill="#fde047" />
        <rect x="0" y="114" width="120" height="66" fill="#020617" opacity="0.92" />
      </svg>
    );
  }
  if (variant === 2) {
    // City Skyline Neon Glow
    return (
      <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="54%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
        <rect x="14" y="64" width="18" height="52" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.2" />
        <rect x="36" y="42" width="22" height="74" fill="#0f172a" stroke="#f472b6" strokeWidth="1.4" />
        <rect x="64" y="54" width="20" height="62" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        <rect x="88" y="34" width="18" height="82" fill="#0f172a" stroke="#a855f7" strokeWidth="1.4" />
        <rect x="44" y="52" width="6" height="5" fill="#fde047" />
        <rect x="94" y="48" width="6" height="5" fill="#22d3ee" />
        <rect x="0" y="114" width="120" height="66" fill="#020617" opacity="0.94" />
      </svg>
    );
  }
  // Aurora Rings & Starfield
  return (
    <svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090d1f" />
          <stop offset="56%" stopColor="#164e63" />
          <stop offset="100%" stopColor="#3b0764" />
        </linearGradient>
      </defs>
      <rect width="120" height="180" fill={`url(#${uid}-bg)`} />
      <path d="M0 78 Q36 32 72 64 Q100 88 120 42" fill="none" stroke="#22d3ee" strokeWidth="5" opacity="0.7" />
      <path d="M0 88 Q42 46 78 74 Q104 96 120 56" fill="none" stroke="#e879f9" strokeWidth="3.5" opacity="0.65" />
      <circle cx="32" cy="28" r="2.2" fill="#ffffff" />
      <circle cx="88" cy="24" r="2.6" fill="#fde047" />
      <circle cx="62" cy="40" r="1.8" fill="#67e8f9" />
      <rect x="0" y="114" width="120" height="66" fill="#020617" opacity="0.92" />
    </svg>
  );
});
