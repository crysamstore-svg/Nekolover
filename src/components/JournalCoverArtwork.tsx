import React, { useState } from 'react';
import { JournalCategory } from '../types';
import { sanitizeImageUrl } from '../utils/sanitizeHtml';

interface JournalCoverArtworkProps {
  category: JournalCategory;
  className?: string;
}

const renderMotifSvg = (category: JournalCategory) => {
  const stroke = category.accentHex || '#d4af7a';

  switch (category.motif) {
    case 'dagger-roses':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <path d="M50 10 L54 58 L50 86 L46 58 Z" stroke={stroke} strokeWidth="2" fill="rgba(255,255,255,0.08)" />
          <path d="M34 55 Q50 50 66 55" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="50" cy="48" r="2.5" fill={stroke} />
          <circle cx="38" cy="68" r="7" stroke={stroke} strokeWidth="1.6" fill="rgba(0,0,0,0.28)" />
          <circle cx="62" cy="66" r="6" stroke={stroke} strokeWidth="1.6" fill="rgba(0,0,0,0.28)" />
          <path d="M35 68 C37 64, 41 65, 39 70" stroke={stroke} strokeWidth="1.2" />
          <path d="M60 66 C62 63, 65 64, 63 68" stroke={stroke} strokeWidth="1.2" />
        </svg>
      );
    case 'mafia-crown':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <path
            d="M22 50 L30 28 L42 40 L50 22 L58 40 L70 28 L78 50 Z"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.09)"
          />
          <rect x="22" y="50" width="56" height="6" rx="2" stroke={stroke} strokeWidth="1.8" fill="rgba(255,255,255,0.12)" />
          <circle cx="30" cy="25" r="2.2" fill={stroke} />
          <circle cx="50" cy="19" r="2.6" fill={stroke} />
          <circle cx="70" cy="25" r="2.2" fill={stroke} />
          <path d="M50 61 L55 70 L50 82 L45 70 Z" stroke={stroke} strokeWidth="1.6" fill="rgba(255,255,255,0.1)" />
          <circle cx="36" cy="70" r="6" stroke={stroke} strokeWidth="1.5" fill="rgba(0,0,0,0.28)" />
          <circle cx="64" cy="70" r="6" stroke={stroke} strokeWidth="1.5" fill="rgba(0,0,0,0.28)" />
        </svg>
      );
    case 'moon-crystal':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <path
            d="M62 24 A24 24 0 1 0 62 76 A18 18 0 1 1 62 24 Z"
            stroke={stroke}
            strokeWidth="2"
            fill="rgba(255,255,255,0.1)"
          />
          <polygon points="50,36 58,50 50,66 42,50" stroke={stroke} strokeWidth="1.8" fill="rgba(255,255,255,0.12)" />
          <path d="M50 36 L50 66 M42 50 L58 50" stroke={stroke} strokeWidth="1.1" opacity="0.7" />
          <path d="M74 32 L76 37 L81 39 L76 41 L74 46 L72 41 L67 39 L72 37 Z" fill={stroke} />
          <circle cx="24" cy="30" r="1.8" fill={stroke} />
        </svg>
      );
    case 'rose-ribbon':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <circle cx="50" cy="44" r="16" stroke={stroke} strokeWidth="2" fill="rgba(255,255,255,0.08)" />
          <path d="M43 44 C43 37, 57 37, 57 44 C57 50, 46 51, 46 44 C46 41, 53 41, 52 46" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M50 60 L50 82" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M50 68 Q36 62 32 70 Q40 75 50 70" stroke={stroke} strokeWidth="1.6" fill="rgba(255,255,255,0.06)" />
          <path d="M50 68 Q64 62 68 70 Q60 75 50 70" stroke={stroke} strokeWidth="1.6" fill="rgba(255,255,255,0.06)" />
        </svg>
      );
    case 'raven-key':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <circle cx="50" cy="28" r="11" stroke={stroke} strokeWidth="2" fill="rgba(255,255,255,0.08)" />
          <circle cx="50" cy="28" r="5" stroke={stroke} strokeWidth="1.5" />
          <path d="M50 39 L50 80" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M50 66 L62 66 M50 74 L58 74" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M30 46 Q42 40 50 48 Q58 40 70 46" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'skull-candle':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <path d="M50 16 C55 24, 54 30, 50 32 C46 30, 45 24, 50 16 Z" fill={stroke} />
          <rect x="43" y="34" width="14" height="24" rx="2" stroke={stroke} strokeWidth="1.8" fill="rgba(255,255,255,0.1)" />
          <path d="M46 38 Q48 44 45 48 M54 36 Q55 42 52 44" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M32 76 C32 63, 68 63, 68 76 Z" stroke={stroke} strokeWidth="1.8" fill="rgba(255,255,255,0.06)" />
          <path d="M36 60 L64 60" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'stars-compass':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <circle cx="50" cy="50" r="24" stroke={stroke} strokeWidth="1.8" strokeDasharray="3 3" />
          <circle cx="50" cy="50" r="15" stroke={stroke} strokeWidth="1.4" />
          <polygon points="50,18 54,46 82,50 54,54 50,82 46,54 18,50 46,46" stroke={stroke} strokeWidth="1.7" fill="rgba(255,255,255,0.1)" />
          <circle cx="50" cy="50" r="3" fill={stroke} />
        </svg>
      );
    case 'cat-quill':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 mx-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" fill="none">
          <path d="M32 34 L38 48 Q50 44 62 48 L68 34 L70 58 Q70 76 50 76 Q30 76 30 58 Z" stroke={stroke} strokeWidth="2" fill="rgba(255,255,255,0.08)" />
          <circle cx="43" cy="58" r="2.2" fill={stroke} />
          <circle cx="57" cy="58" r="2.2" fill={stroke} />
          <path d="M47 64 Q50 67 53 64" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M62 20 Q78 24 72 44 Q64 38 62 20 Z" stroke={stroke} strokeWidth="1.6" fill="rgba(255,255,255,0.08)" />
        </svg>
      );
  }
};

export const JournalCoverArtwork: React.FC<JournalCoverArtworkProps> = ({
  category,
  className = ''
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeCover = !imgFailed ? sanitizeImageUrl(category.coverImage) : null;

  if (safeCover) {
    return (
      <div
        className={`relative overflow-hidden rounded-r-xl rounded-l-sm border border-amber-200/30 shadow-[0_12px_28px_rgba(0,0,0,0.65)] ${className}`}
      >
        <img
          src={safeCover}
          alt={`Portada del diario ${category.name}`}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
        {/* Book spine edge */}
        <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/60 via-black/20 to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 left-2.5 w-px bg-white/20 pointer-events-none" />
      </div>
    );
  }

  return (
    <div
      className={`book-cover-artwork relative overflow-hidden rounded-r-xl rounded-l-sm border shadow-[0_12px_28px_rgba(0,0,0,0.65)] flex flex-col justify-between p-3.5 text-center select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 35%, ${category.bgFromHex} 0%, ${category.bgToHex} 100%)`,
        borderColor: `${category.accentHex}66`
      }}
    >
      {/* Book spine hinge */}
      <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/60 via-black/25 to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 left-2.5 w-px bg-white/15 pointer-events-none" />

      {/* Ornate Filigree Double Border */}
      <div
        className="absolute inset-2 rounded-lg border pointer-events-none"
        style={{ borderColor: `${category.accentHex}55` }}
      />
      <div
        className="absolute inset-3 rounded border pointer-events-none"
        style={{ borderColor: `${category.accentHex}30` }}
      />

      {/* Corner Floral/Scroll Dots */}
      <span
        className="absolute top-2.5 left-3.5 text-[10px] leading-none opacity-80 pointer-events-none"
        style={{ color: category.accentHex }}
      >
        ❧
      </span>
      <span
        className="absolute top-2.5 right-3.5 text-[10px] leading-none opacity-80 pointer-events-none scale-x-[-1]"
        style={{ color: category.accentHex }}
      >
        ❧
      </span>
      <span
        className="absolute bottom-2.5 left-3.5 text-[10px] leading-none opacity-80 pointer-events-none scale-y-[-1]"
        style={{ color: category.accentHex }}
      >
        ❧
      </span>
      <span
        className="absolute bottom-2.5 right-3.5 text-[10px] leading-none opacity-80 pointer-events-none scale-[-1]"
        style={{ color: category.accentHex }}
      >
        ❧
      </span>

      {/* Top Ornamental Header + Category Title */}
      <div className="relative z-10 pt-2 px-2">
        <div
          className="text-[8px] tracking-[0.26em] uppercase opacity-80 mb-1"
          style={{ color: category.accentHex }}
        >
          ✦ ✦ ✦
        </div>
        <h3
          className="font-reborn font-bold text-sm sm:text-base leading-tight tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]"
          style={{ color: category.accentHex }}
        >
          {category.name}
        </h3>
        <p
          className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase mt-1 font-serif-classic opacity-90"
          style={{ color: category.accentHex }}
        >
          READING JOURNAL
        </p>
      </div>

      {/* Engraved Center Emblem */}
      <div className="relative z-10 my-auto py-1">
        {renderMotifSvg(category)}
      </div>

      {/* Bottom Subtitle */}
      <div className="relative z-10 pb-1.5 px-2">
        <div
          className="h-px w-12 mx-auto mb-1.5 opacity-45"
          style={{ backgroundColor: category.accentHex }}
        />
        <p className="text-[9px] text-white/80 italic line-clamp-1 font-lora">
          {category.subtitle}
        </p>
      </div>
    </div>
  );
};
