import React, { memo } from 'react';

export type DarkGothicMotif = 'crescent' | 'rose' | 'crown' | 'filigree';

export interface DarkGothicBookFinish {
  isCrimson: boolean;
  motif: DarkGothicMotif;
  spineBackground: string;
  flatBackground: string;
  coverBackground: string;
  spineEdgeBorder: string;
}

const MOTIFS: DarkGothicMotif[] = ['crescent', 'rose', 'crown', 'filigree'];

const hashBookId = (id: string): number => {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Deterministic obsidian-black & deep crimson leather finishes with antique gold bands,
 * cycling evenly by displayed shelf order across spines, flat stacks, and front covers.
 */
export const getDarkGothicBookFinish = (
  bookId: string,
  orderHint = 0
): DarkGothicBookFinish => {
  const hash = hashBookId(bookId);
  const safeIndex = Math.abs(orderHint);
  const isCrimson = safeIndex % 2 === 1;
  const motif = MOTIFS[(hash + safeIndex) % MOTIFS.length];

  if (isCrimson) {
    const deepGarnet = hash % 3 === 0;
    return {
      isCrimson: true,
      motif,
      spineBackground: deepGarnet
        ? 'linear-gradient(90deg, #1b0308 0%, #5c1020 20%, #73182a 36%, #4a0b17 68%, #21040a 100%)'
        : 'linear-gradient(90deg, #1f050a 0%, #520e1b 22%, #681423 38%, #3f0914 70%, #190308 100%)',
      flatBackground: deepGarnet
        ? 'linear-gradient(180deg, #2b070e 0%, #75182b 24%, #570f1d 60%, #24050b 100%)'
        : 'linear-gradient(180deg, #27060c 0%, #681423 24%, #4b0c18 62%, #1d0308 100%)',
      coverBackground: deepGarnet
        ? 'linear-gradient(135deg, #861d33 0%, #5a1020 52%, #23040b 100%)'
        : 'linear-gradient(135deg, #79182b 0%, #4e0d1a 52%, #1e0308 100%)',
      spineEdgeBorder: 'rgba(218, 168, 92, 0.52)',
    };
  }

  const warmObsidian = hash % 3 === 0;
  return {
    isCrimson: false,
    motif,
    spineBackground: warmObsidian
      ? 'linear-gradient(90deg, #070508 0%, #1f1922 22%, #29212c 36%, #151017 70%, #08060a 100%)'
      : 'linear-gradient(90deg, #080609 0%, #1b161e 20%, #241d28 36%, #110d13 68%, #060507 100%)',
    flatBackground: warmObsidian
      ? 'linear-gradient(180deg, #120e14 0%, #2a222e 24%, #1a141d 62%, #0a080c 100%)'
      : 'linear-gradient(180deg, #100c12 0%, #251d29 24%, #151018 62%, #08060a 100%)',
    coverBackground: warmObsidian
      ? 'linear-gradient(135deg, #322738 0%, #1a141d 52%, #08060a 100%)'
      : 'linear-gradient(135deg, #2b2231 0%, #161119 52%, #060507 100%)',
    spineEdgeBorder: 'rgba(212, 162, 89, 0.48)',
  };
};

export const DarkGothicOrnamentIcon: React.FC<{
  motif: DarkGothicMotif;
  className?: string;
}> = memo(({ motif, className = 'w-4 h-4' }) => {
  if (motif === 'rose') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="#d4a259" strokeWidth="0.9" strokeOpacity="0.65" />
        <path
          d="M12 18.5 C9.2 17 7.8 14.5 8.3 11.8 C8.8 9.2 10.6 7.5 12 7 C13.4 7.5 15.2 9.2 15.7 11.8 C16.2 14.5 14.8 17 12 18.5 Z"
          fill="#9f1239"
          stroke="#f0cb83"
          strokeWidth="0.8"
        />
        <path
          d="M9.4 10.5 C10.6 9.5 13.4 9.5 14.6 10.5 C14.1 12.6 12.9 13.8 12 14.2 C11.1 13.8 9.9 12.6 9.4 10.5 Z"
          fill="#e11d48"
        />
        <circle cx="12" cy="10.8" r="1.4" fill="#fda4af" fillOpacity="0.7" />
        <path d="M8.5 16.5 Q12 19.5 15.5 16.5" fill="none" stroke="#d4a259" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }

  if (motif === 'crescent') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="#d4a259" strokeWidth="0.85" strokeOpacity="0.55" />
        <path
          d="M14.8 6.4 A5.8 5.8 0 1 0 17.5 16.3 A4.7 4.7 0 1 1 14.8 6.4 Z"
          fill="#ecc87e"
          stroke="#925f21"
          strokeWidth="0.6"
        />
        <path d="M15.6 9.2 L16.2 10.6 L17.6 11.2 L16.2 11.8 L15.6 13.2 L15 11.8 L13.6 11.2 L15 10.6 Z" fill="#f8e3b0" />
      </svg>
    );
  }

  if (motif === 'crown') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M4.5 16.5 L6.2 8.5 L10 12 L12 6.5 L14 12 L17.8 8.5 L19.5 16.5 Z"
          fill="#d4a259"
          stroke="#7c4e19"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        <rect x="5" y="16.5" width="14" height="2.2" rx="1" fill="#ecc87e" />
        <circle cx="12" cy="13.5" r="1.5" fill="#be123c" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 4.5 L14.5 9.8 L19.5 12 L14.5 14.2 L12 19.5 L9.5 14.2 L4.5 12 L9.5 9.8 Z"
        fill="none"
        stroke="#ecc87e"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="#be123c" stroke="#ecc87e" strokeWidth="0.8" />
    </svg>
  );
});

/**
 * Embossed antique-gold double raised bands and gothic filigree frame for standing spines.
 */
export const DarkGothicSpineOverlay: React.FC<{ isCrimson: boolean }> = memo(({ isCrimson }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[5px]">
    {/* Leather bevel sheen */}
    <div
      className="absolute inset-0"
      style={{
        boxShadow: isCrimson
          ? 'inset 2px 0 4px rgba(255, 220, 220, 0.14), inset -3px 0 6px rgba(0, 0, 0, 0.72), inset 0 -10px 14px rgba(0, 0, 0, 0.65)'
          : 'inset 2px 0 4px rgba(255, 240, 210, 0.12), inset -3px 0 6px rgba(0, 0, 0, 0.8), inset 0 -10px 14px rgba(0, 0, 0, 0.72)',
      }}
    />

    {/* Subtle gilded filigree vertical frame */}
    <div className="absolute inset-x-[3px] top-[15px] bottom-[21px] border-x border-[#d4a259]/30 rounded-[2px]" />

    {/* Top double raised bronze-gold spine bands */}
    <div className="dark-gothic-gold-band-h top-[6px]" />
    <div className="dark-gothic-gold-band-h top-[10px]" />

    {/* Bottom double raised bronze-gold spine bands (above progress %) */}
    <div className="dark-gothic-gold-band-h bottom-[18px]" />
    <div className="dark-gothic-gold-band-h bottom-[22px]" />

    {/* Tiny filigree diamonds centered on bands */}
    <div className="absolute left-1/2 -translate-x-1/2 top-[13px] w-1 h-1 rotate-45 bg-[#ecc87e]/80" />
    <div className="absolute left-1/2 -translate-x-1/2 bottom-[25px] w-1 h-1 rotate-45 bg-[#ecc87e]/80" />
  </div>
));

/**
 * Embossed antique-gold double raised end bands & filigree border for flat lying horizontal books.
 */
export const DarkGothicFlatOverlay: React.FC<{ isCrimson: boolean }> = memo(({ isCrimson }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5px]">
    {/* Horizontal leather curvature shadow & highlight */}
    <div
      className="absolute inset-0"
      style={{
        boxShadow: isCrimson
          ? 'inset 0 2px 3px rgba(255, 218, 220, 0.16), inset 0 -3px 5px rgba(0, 0, 0, 0.78)'
          : 'inset 0 2px 3px rgba(255, 240, 210, 0.13), inset 0 -3px 5px rgba(0, 0, 0, 0.85)',
      }}
    />

    {/* Gilded filigree horizontal frame inside bands */}
    <div className="absolute inset-y-[3px] left-[16px] right-[16px] border-y border-[#d4a259]/28 rounded-[2px]" />

    {/* Left double raised bronze-gold bands */}
    <div className="dark-gothic-gold-band-v left-[7px]" />
    <div className="dark-gothic-gold-band-v left-[11px]" />

    {/* Right double raised bronze-gold bands */}
    <div className="dark-gothic-gold-band-v right-[7px]" />
    <div className="dark-gothic-gold-band-v right-[11px]" />
  </div>
));

/**
 * Embossed antique-gold filigree framing and left hinge groove for front-facing Dark Gothic books.
 */
export const DarkGothicCoverOverlay: React.FC<{ isCrimson: boolean }> = memo(({ isCrimson }) => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-r-md sm:rounded-r-lg rounded-l-sm">
    <div
      className="absolute inset-0"
      style={{
        boxShadow: isCrimson
          ? 'inset 2px 2px 5px rgba(255, 218, 220, 0.2), inset -3px -4px 10px rgba(0, 0, 0, 0.78)'
          : 'inset 2px 2px 5px rgba(255, 240, 210, 0.16), inset -3px -4px 10px rgba(0, 0, 0, 0.86)',
      }}
    />
    <div className="absolute inset-y-0 left-0 w-[5px] sm:w-[7px] bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
    <div className="absolute inset-y-0 left-[5px] sm:left-[7px] w-px bg-[#ecc87e]/35" />
    <div className="absolute inset-y-0 left-[6px] sm:left-[8px] w-px bg-black/60" />
    <div className="absolute inset-0 bg-gradient-to-br from-[#f6e3ba]/10 via-transparent to-black/38" />
    <div className="absolute top-[4px] right-[4px] bottom-[4px] left-[8px] sm:top-[5px] sm:right-[5px] sm:bottom-[5px] sm:left-[10px] border border-[#d4a259]/45 rounded-[3px]" />
    <span className="absolute top-[6px] left-[10px] sm:top-[7px] sm:left-[12px] w-[3px] h-[3px] rotate-45 bg-[#ecc87e]/85" />
    <span className="absolute top-[6px] right-[6px] sm:top-[7px] sm:right-[7px] w-[3px] h-[3px] rotate-45 bg-[#ecc87e]/85" />
    <span className="absolute bottom-[6px] left-[10px] sm:bottom-[7px] sm:left-[12px] w-[3px] h-[3px] rotate-45 bg-[#ecc87e]/85" />
    <span className="absolute bottom-[6px] right-[6px] sm:bottom-[7px] sm:right-[7px] w-[3px] h-[3px] rotate-45 bg-[#ecc87e]/85" />
  </div>
));

