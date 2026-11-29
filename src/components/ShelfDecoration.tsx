import React, { useState, useRef, useEffect, useId, memo } from 'react';
import {
  ShelfBookendId,
  ShelfDecorConfig,
  ShelfDecorPropId,
  ShelfDecorTheme,
} from '../types';
import {
  SHELF_BOOKEND_CATALOG,
  SHELF_DECOR_CATALOG,
  normalizeShelfDecorPropId,
} from '../data/shelfDecorCatalog';

export type LegacyDecorationType =
  | 'pink-dragon'
  | 'pink-baby-dragon'
  | 'gothic-vase'
  | 'rose-vase'
  | 'black-cat-sleeping'
  | 'black-cat-curious'
  | 'black-cat-playful';

export type DecorationType = ShelfDecorPropId | LegacyDecorationType | string;

function resolvePropId(type: DecorationType): ShelfDecorPropId {
  return normalizeShelfDecorPropId(String(type)) ?? 'kawaii-twin-hearts';
}

const DECOR_IMAGE_PATHS: Record<ShelfDecorPropId, string> = {
  // Kawaii (10)
  'kawaii-eye-left': '/decorations/kawaii/kawaii-eye-left.png',
  'kawaii-eye-right': '/decorations/kawaii/kawaii-eye-right.png',
  'kawaii-twin-hearts': '/decorations/kawaii/kawaii-twin-hearts.png',
  'kawaii-bunny-couple': '/decorations/kawaii/kawaii-bunny-couple.png',
  'kawaii-rose-vase': '/decorations/kawaii/kawaii-rose-vase.png',
  'kawaii-pink-rose': '/decorations/kawaii/kawaii-pink-rose.png',
  'kawaii-twin-daisies': '/decorations/kawaii/kawaii-twin-daisies.png',
  'kawaii-rosebuds': '/decorations/kawaii/kawaii-rosebuds.png',
  'kawaii-pink-flower': '/decorations/kawaii/kawaii-pink-flower.png',
  'kawaii-pink-bow': '/decorations/kawaii/kawaii-pink-bow.png',
  // Fantasía (20)
  'fantasy-dragon-blue': '/decorations/fantasy/fantasy-dragon-blue.png',
  'fantasy-dragon-purple': '/decorations/fantasy/fantasy-dragon-purple.png',
  'fantasy-dragon-orb': '/decorations/fantasy/fantasy-dragon-orb.png',
  'fantasy-castle': '/decorations/fantasy/fantasy-castle.png',
  'fantasy-elf-queen': '/decorations/fantasy/fantasy-elf-queen.png',
  'fantasy-elf-archer': '/decorations/fantasy/fantasy-elf-archer.png',
  'fantasy-crown-blue': '/decorations/fantasy/fantasy-crown-blue.png',
  'fantasy-crown-purple': '/decorations/fantasy/fantasy-crown-purple.png',
  'fantasy-sword-ice': '/decorations/fantasy/fantasy-sword-ice.png',
  'fantasy-sword-rose': '/decorations/fantasy/fantasy-sword-rose.png',
  'fantasy-witch-cat': '/decorations/fantasy/fantasy-witch-cat.png',
  'fantasy-witch-cauldron': '/decorations/fantasy/fantasy-witch-cauldron.png',
  'fantasy-fairy-blue': '/decorations/fantasy/fantasy-fairy-blue.png',
  'fantasy-fairy-pink': '/decorations/fantasy/fantasy-fairy-pink.png',
  'fantasy-orbs-witch': '/decorations/fantasy/fantasy-orbs-witch.png',
  'fantasy-potion-candle': '/decorations/fantasy/fantasy-potion-candle.png',
  'fantasy-night-potions': '/decorations/fantasy/fantasy-night-potions.png',
  'fantasy-arcane-stack': '/decorations/fantasy/fantasy-arcane-stack.png',
  'fantasy-obsidian-tomes': '/decorations/fantasy/fantasy-obsidian-tomes.png',
  'fantasy-dried-flowers': '/decorations/fantasy/fantasy-dried-flowers.png',
  'fantasy-celestial-orb': '/decorations/fantasy/fantasy-celestial-orb.png',
  'fantasy-armillary-sphere': '/decorations/fantasy/fantasy-armillary-sphere.png',
  'fantasy-glowing-potion': '/decorations/fantasy/fantasy-glowing-potion.png',
  'fantasy-gold-lantern': '/decorations/fantasy/fantasy-gold-lantern.png',
  'fantasy-daisy-vase': '/decorations/fantasy/fantasy-daisy-vase.png',
  'fantasy-galaxy-globe': '/decorations/fantasy/fantasy-galaxy-globe.png',
  'fantasy-royal-crown': '/decorations/fantasy/fantasy-royal-crown.png',
  // Dark Romance (19)
  'dark-bloody-knife': '/decorations/dark/dark-bloody-knife.png',
  'dark-bloody-skull': '/decorations/dark/dark-bloody-skull.png',
  'dark-broken-heart': '/decorations/dark/dark-broken-heart.png',
  'dark-bloody-dagger': '/decorations/dark/dark-bloody-dagger.png',
  'dark-masked-stalker': '/decorations/dark/dark-masked-stalker.png',
  'dark-black-widow': '/decorations/dark/dark-black-widow.png',
  'dark-ghost-specter': '/decorations/dark/dark-ghost-specter.png',
  'dark-floral-skull': '/decorations/dark/dark-floral-skull.png',
  'dark-bat-stand': '/decorations/dark/dark-bat-stand.png',
  'dark-black-rose-vase': '/decorations/dark/dark-black-rose-vase.png',
  'dark-ouija-board': '/decorations/dark/dark-ouija-board.png',
  'dark-gothic-candle': '/decorations/dark/dark-gothic-candle.png',
  'dark-vows-stack': '/decorations/dark/dark-vows-stack.png',
  'dark-raven-perch': '/decorations/dark/dark-raven-perch.png',
  'dark-candle-heart': '/decorations/dark/dark-candle-heart.png',
  'dark-crimson-roses-vase': '/decorations/dark/dark-crimson-roses-vase.png',
  'dark-sacred-heart': '/decorations/dark/dark-sacred-heart.png',
  'dark-crimson-hourglass': '/decorations/dark/dark-crimson-hourglass.png',
  'dark-skull-rose-candles': '/decorations/dark/dark-skull-rose-candles.png',
};

export const ShelfDecorArt: React.FC<{ id: ShelfDecorPropId; className?: string }> = memo(({
  id,
  className = 'w-full h-full',
}) => {
  const safeId = resolvePropId(id);
  const src = DECOR_IMAGE_PATHS[safeId];

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading="lazy"
      decoding="async"
      className={`${className} object-contain object-bottom drop-shadow-[0_4px_8px_rgba(0,0,0,0.68)] pointer-events-none select-none`}
    />
  );
});

interface ShelfDecorationProps {
  type: DecorationType;
  position?: 'inline' | 'bookend-left' | 'bookend-right';
  compact?: boolean;
  inSlot?: boolean;
  onBeforeClick?: () => boolean;
}

export const ShelfDecoration: React.FC<ShelfDecorationProps> = memo(({
  type,
  position = 'inline',
  compact = false,
  inSlot = false,
  onBeforeClick,
}) => {
  const [bounce, setBounce] = useState(false);
  const [reactionMsg, setReactionMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const propId = resolvePropId(type);
  const meta = SHELF_DECOR_CATALOG.find((item) => item.id === propId) || SHELF_DECOR_CATALOG[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerReaction = () => {
    if (onBeforeClick && !onBeforeClick()) return;
    setBounce(true);
    setReactionMsg(meta.reaction);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBounce(false);
      setReactionMsg(null);
    }, 2200);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerReaction();
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-end ${
        inSlot
          ? 'w-full h-full'
          : `self-end mb-[-3px] ${
              compact
                ? 'w-[54px] sm:w-[66px] h-[84px] sm:h-[104px] shrink-0'
                : position === 'inline'
                ? 'w-full max-w-[78px] sm:max-w-[96px] md:max-w-[106px] aspect-[2/3] mx-auto'
                : 'w-16 sm:w-20 h-24'
            }`
      }`}
    >
      {reactionMsg && (
        <span
          role="status"
          className="absolute -top-11 left-1/2 -translate-x-1/2 z-50 bg-black/95 border border-white/20 text-white text-[10px] leading-snug px-2.5 py-1.5 rounded-xl shadow-2xl pointer-events-none w-max max-w-[175px] text-center font-medium animate-popIn"
        >
          {reactionMsg}
        </span>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerReaction();
          }
        }}
        className={`group w-full h-full select-none flex items-end justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pink)] rounded-lg transition-transform duration-150 ${
          bounce ? '-translate-y-1.5 scale-105' : 'hover:-translate-y-0.5'
        }`}
        title={`${meta.name} — ${meta.subtitle} (Arrastra o desliza para mover)`}
        aria-label={`${meta.name}: ${meta.subtitle}`}
      >
        <ShelfDecorArt
          id={propId}
          className="w-full h-full transition-transform duration-150 group-hover:scale-105"
        />
      </div>
    </div>
  );
});

/* ==========================================================================
   Bookends (Sujetalibros Izquierdo & Derecho descansando sobre la repisa)
   ========================================================================== */
export const ShelfBookendArt: React.FC<{
  id: Exclude<ShelfBookendId, 'none'>;
  side: 'left' | 'right';
  className?: string;
}> = memo(({ id, side, className = 'w-full h-full' }) => {
  const uid = useId().replace(/:/g, '');
  const isRight = side === 'right';

  switch (id) {
    // 0. DARK CAMBIANTE (Vista combinada en miniatura)
    case 'dark-dynamic':
      return (
        <ShelfBookendArt
          id={isRight ? 'dark-rose-sword' : 'gothic-raven-skull'}
          side={side}
          className={className}
        />
      );
    // 1. SUJETALIBROS LECTORES EN SILUETA (Chica a la izq., Chico a la der.)
    case 'readers-silhouette':
      return (
        <svg viewBox="0 10 80 110" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
          <ellipse cx="40" cy="117.5" rx="34" ry="2.2" fill="rgba(0,0,0,0.65)" />
          {/* Metal L-plate base & book spine wall */}
          {isRight ? (
            <>
              <rect x="2" y="42" width="4" height="75" rx="1" fill="#18181b" stroke="#3f3f46" strokeWidth="0.9" />
              <path d="M2 113 H75 L78 117 H2 Z" fill="#09090b" stroke="#3f3f46" strokeWidth="0.9" />
              {/* Seated Boy Silhouette facing books */}
              <g transform="translate(8, 0)">
                <circle cx="24" cy="52" r="9.5" fill="#09090b" />
                <path d="M19 44 Q28 40 34 45 L30 49 Z" fill="#09090b" />
                <path
                  d="M12 66 C12 61 24 60 28 67 L32 89 L49 79 L62 110 L51 114 L44 96 L28 114 L10 113 C7 98 10 78 12 66 Z"
                  fill="#09090b"
                  stroke="#27272a"
                  strokeWidth="0.8"
                />
                {/* Open book held outward */}
                <path d="M40 73 L56 64 L60 72 L45 81 Z" fill="#09090b" />
              </g>
            </>
          ) : (
            <>
              <rect x="74" y="42" width="4" height="75" rx="1" fill="#18181b" stroke="#3f3f46" strokeWidth="0.9" />
              <path d="M78 113 H5 L2 117 H78 Z" fill="#09090b" stroke="#3f3f46" strokeWidth="0.9" />
              {/* Seated Girl Silhouette with ponytail */}
              <circle cx="52" cy="53" r="9.5" fill="#09090b" />
              <path d="M58 46 Q68 42 70 57 Q64 56 61 52 Z" fill="#09090b" />
              <path
                d="M64 67 C64 61 52 61 48 68 L44 89 L29 79 L14 111 L26 114 L34 97 L50 114 L66 113 C69 98 67 78 64 67 Z"
                fill="#09090b"
                stroke="#27272a"
                strokeWidth="0.8"
              />
              {/* Open book */}
              <path d="M36 73 L20 64 L16 72 L31 81 Z" fill="#09090b" />
            </>
          )}
        </svg>
      );

    // 2. SUJETALIBROS ALAS DE HADA (Madera de nogal + vitral ámbar)
    case 'fairy-wings': {
      const wingGradId = `nlWingStained-${side}-${uid}`;
      return (
        <svg viewBox="0 6 82 114" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={wingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#fb923c" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <ellipse cx="41" cy="117.5" rx="36" ry="2.2" fill="rgba(0,0,0,0.62)" />
          <g transform={isRight ? 'translate(82,0) scale(-1,1)' : undefined}>
            {/* Walnut L-frame bracket */}
            <rect x="68" y="14" width="11" height="101" rx="2" fill="#5c3a21" stroke="#3b2313" strokeWidth="1.2" />
            <rect x="6" y="108" width="73" height="9" rx="2" fill="#452714" stroke="#29170b" strokeWidth="1.2" />
            {/* Upper Stained-Glass Fairy Wing */}
            <path
              d="M68 72 C46 56 20 38 14 14 C32 22 52 34 68 54 Z"
              fill={`url(#${wingGradId})`}
              stroke="#78350f"
              strokeWidth="1.6"
            />
            <path d="M68 62 L24 27 M68 67 L32 45 M50 40 L45 55" stroke="#92400e" strokeWidth="1" opacity="0.7" />
            {/* Lower Fairy Wing */}
            <path
              d="M68 74 C44 68 18 76 12 96 C26 105 52 104 68 92 Z"
              fill={`url(#${wingGradId})`}
              stroke="#78350f"
              strokeWidth="1.6"
            />
            <path d="M68 82 L22 92 M50 76 L40 99" stroke="#92400e" strokeWidth="1" opacity="0.7" />
          </g>
        </svg>
      );
    }

    // 3. SUJETALIBROS MANOS ATADAS CON CUERDA CARMESÍ (Dark romance shadowbox)
    case 'crimson-hands':
      return (
        <svg viewBox="4 6 68 114" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
          <ellipse cx="38" cy="117.5" rx="28" ry="2.2" fill="rgba(0,0,0,0.72)" />
          {/* Black shadowbox frame */}
          <rect x="8" y="10" width="60" height="106" rx="2" fill="#18181b" stroke="#3f3f46" strokeWidth="1.8" />
          <rect x="14" y="16" width="48" height="94" fill="#09090b" />
          {isRight ? (
            <>
              {/* Two alabaster forearms meeting in bound clasped hands */}
              <path
                d="M17 110 L28 60 C29 53 35 49 38 51 L39 70 L32 110 Z"
                fill="#f1f5f9"
                stroke="#94a3b8"
                strokeWidth="0.9"
              />
              <path
                d="M59 110 L48 60 C47 53 41 49 38 51 L37 70 L44 110 Z"
                fill="#cbd5e1"
                stroke="#94a3b8"
                strokeWidth="0.9"
              />
              {/* Interlocked fingers / thumbs at top */}
              <ellipse cx="35" cy="54" rx="4" ry="6" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.8" />
              <ellipse cx="41" cy="54" rx="4" ry="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.8" />
              <line x1="38" y1="50" x2="38" y2="61" stroke="#64748b" strokeWidth="0.9" />
              {/* Vertical suspension crimson rope from bound hands */}
              <line x1="38" y1="16" x2="38" y2="54" stroke="#e11d48" strokeWidth="3.2" />
              <line x1="37" y1="16" x2="37" y2="54" stroke="#fb7185" strokeWidth="0.8" opacity="0.6" />
              {/* Triple coiled crimson rope binding both wrists together */}
              <rect x="23" y="68" width="30" height="4.2" rx="2" fill="#e11d48" stroke="#881337" strokeWidth="0.9" />
              <rect x="22" y="72" width="32" height="4.2" rx="2" fill="#f43f5e" stroke="#881337" strokeWidth="0.9" />
              <rect x="23" y="76" width="30" height="4.2" rx="2" fill="#be123c" stroke="#881337" strokeWidth="0.9" />
              {/* Center rope knot */}
              <circle cx="38" cy="74" r="3.4" fill="#e11d48" stroke="#881337" strokeWidth="0.9" />
            </>
          ) : (
            <>
              {/* Sculpted forearm rising to bound fist/hand with visible fingers */}
              <path
                d="M32 110 C34 94 34 80 31 68 C29 60 32 52 38 51 C44 50 47 57 45 66 C43 77 45 92 48 110 Z"
                fill="#b45309"
                stroke="#7c2d12"
                strokeWidth="1"
              />
              {/* Curled bound fingers & thumb */}
              <path d="M32 58 C34 55 41 55 43 58" fill="none" stroke="#7c2d12" strokeWidth="1" />
              <path d="M32 62 C35 59 42 59 44 62" fill="none" stroke="#7c2d12" strokeWidth="1" />
              <ellipse cx="42" cy="60" rx="3.2" ry="4.5" fill="#9a3412" stroke="#7c2d12" strokeWidth="0.8" />
              {/* Vertical crimson cord to frame top */}
              <line x1="38" y1="16" x2="38" y2="56" stroke="#e11d48" strokeWidth="3.2" />
              {/* Coiled crimson rope bound around hand & wrist + knot + loose tail */}
              <rect x="28" y="64" width="19" height="3.8" rx="1.8" fill="#e11d48" stroke="#881337" strokeWidth="0.8" />
              <rect x="29" y="68" width="18" height="3.8" rx="1.8" fill="#f43f5e" stroke="#881337" strokeWidth="0.8" />
              <circle cx="36" cy="68" r="3.2" fill="#be123c" stroke="#881337" strokeWidth="0.9" />
              <path d="M35 70 L25 89" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" />
            </>
          )}
        </svg>
      );

    // 4. SUJETALIBROS CRÁNEO Y CUERVO GÓTICO (Dark gratis)
    case 'gothic-raven-skull':
      return (
        <svg viewBox="0 6 80 114" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`nlBoneSkull-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5f5f4" />
              <stop offset="60%" stopColor="#d6d3d1" />
              <stop offset="100%" stopColor="#78716c" />
            </linearGradient>
          </defs>
          <ellipse cx="40" cy="117.5" rx="34" ry="2.2" fill="rgba(0,0,0,0.72)" />
          <g transform={isRight ? 'translate(80,0) scale(-1,1)' : undefined}>
            {/* Obsidian Gothic L-bracket */}
            <rect x="67" y="14" width="9" height="101" rx="2" fill="#18181b" stroke="#3f3f46" strokeWidth="1.2" />
            <rect x="8" y="109" width="68" height="8" rx="2" fill="#09090b" stroke="#3f3f46" strokeWidth="1.2" />
            {/* Carved gothic skull resting on base */}
            <path
              d="M23 93 C21 76 34 65 48 68 C58 70 64 78 62 91 C60 98 55 101 53 109 H33 L31 100 C26 98 24 96 23 93 Z"
              fill={`url(#nlBoneSkull-${uid})`}
              stroke="#44403c"
              strokeWidth="1.2"
            />
            {/* Skull eye sockets & teeth */}
            <ellipse cx="36" cy="84" rx="4.8" ry="5.5" fill="#09090b" />
            <ellipse cx="50" cy="85" rx="4.4" ry="5.2" fill="#09090b" />
            <circle cx="36" cy="84" r="1.4" fill="#fb7185" opacity="0.7" />
            <polygon points="42,91 39.5,96 44.5,96" fill="#09090b" />
            <line x1="37" y1="102" x2="37" y2="108" stroke="#44403c" strokeWidth="1.2" />
            <line x1="43" y1="102" x2="43" y2="108" stroke="#44403c" strokeWidth="1.2" />
            <line x1="49" y1="102" x2="49" y2="108" stroke="#44403c" strokeWidth="1.2" />
            {/* Perched Midnight Raven atop the skull */}
            <path
              d="M29 66 C26 52 34 39 47 36 C56 34 62 41 61 52 L53 69 L37 68 Z"
              fill="#09090b"
              stroke="#52525b"
              strokeWidth="1.1"
            />
            <path d="M29 63 L14 75 L25 71 L20 79 L35 68 Z" fill="#18181b" stroke="#3f3f46" strokeWidth="0.9" />
            <circle cx="52" cy="34" r="8" fill="#09090b" stroke="#52525b" strokeWidth="1" />
            <polygon points="58,32 69,36 58,39" fill="#334155" stroke="#94a3b8" strokeWidth="0.6" />
            <circle cx="54" cy="33" r="1.5" fill="#fda4af" />
            <path d="M41 67 L40 72 M48 67 L47 72" stroke="#52525b" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </svg>
      );

    // 5. SUJETALIBROS ESPADA GÓTICA Y ROSAS CARMESÍ (Dark VIP)
    case 'dark-rose-sword':
      return (
        <svg viewBox="0 6 80 114" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`nlSwordBlade-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="50%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <ellipse cx="40" cy="117.5" rx="34" ry="2.2" fill="rgba(0,0,0,0.74)" />
          <g transform={isRight ? 'translate(80,0) scale(-1,1)' : undefined}>
            {/* Pointed gothic arch L-bracket */}
            <path
              d="M62 115 V30 C62 18 71 10 76 10 V115 Z"
              fill="#18181b"
              stroke="#52525b"
              strokeWidth="1.2"
            />
            <rect x="9" y="109" width="67" height="8" rx="2" fill="#09090b" stroke="#52525b" strokeWidth="1.2" />
            {/* Sword blade rising behind roses */}
            <polygon points="39,14 44,24 44,109 34,109 34,24" fill={`url(#nlSwordBlade-${uid})`} stroke="#1e293b" strokeWidth="1" />
            <line x1="39" y1="22" x2="39" y2="104" stroke="#334155" strokeWidth="1" />
            {/* Ornate dark crossguard & pommel */}
            <path d="M25 36 Q39 42 53 36 L51 41 Q39 46 27 41 Z" fill="#27272a" stroke="#e2e8f0" strokeWidth="0.9" />
            <rect x="36.5" y="19" width="5" height="18" rx="1.5" fill="#18181b" stroke="#71717a" strokeWidth="0.8" />
            <circle cx="39" cy="17" r="3.4" fill="#be123c" stroke="#fda4af" strokeWidth="0.8" />
            {/* Climbing thorny vine & crimson roses */}
            <path d="M24 109 Q34 90 48 76 Q32 62 43 44" fill="none" stroke="#3f6212" strokeWidth="2.4" strokeLinecap="round" />
            <g transform="translate(26,99)">
              <circle cx="0" cy="0" r="9.5" fill="#881337" stroke="#4c0519" strokeWidth="0.9" />
              <path d="M-6 -2 C-5 -7 5 -7 5 -1 C4 4 -4 5 -6 -2 Z" fill="#e11d48" />
              <circle cx="0" cy="-1" r="2.6" fill="#4c0519" />
            </g>
            <g transform="translate(46,80)">
              <circle cx="0" cy="0" r="8.5" fill="#9f1239" stroke="#4c0519" strokeWidth="0.9" />
              <path d="M-5 -2 C-4 -6 4 -6 4 -1 C4 3 -4 4 -5 -2 Z" fill="#f43f5e" />
            </g>
            <g transform="translate(36,61)">
              <circle cx="0" cy="0" r="7.5" fill="#881337" />
              <path d="M-4 -1 C-3 -5 4 -5 3 -1 C3 2 -3 3 -4 -1 Z" fill="#e11d48" />
            </g>
          </g>
        </svg>
      );
  }
});

interface ShelfBookendProps {
  id: Exclude<ShelfBookendId, 'none'>;
  side: 'left' | 'right';
  compact?: boolean;
  gridSlot?: boolean;
  inSlot?: boolean;
  onBeforeClick?: () => boolean;
}

export const ShelfBookend: React.FC<ShelfBookendProps> = memo(({
  id,
  side,
  compact = false,
  gridSlot = false,
  inSlot = false,
  onBeforeClick,
}) => {
  const [bounce, setBounce] = useState(false);
  const [reactionMsg, setReactionMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const meta =
    SHELF_BOOKEND_CATALOG.find((item) => item.id === id) ||
    SHELF_BOOKEND_CATALOG[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerReaction = () => {
    if (onBeforeClick && !onBeforeClick()) return;
    setBounce(true);
    setReactionMsg(meta.reaction);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBounce(false);
      setReactionMsg(null);
    }, 2200);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerReaction();
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-end ${
        inSlot
          ? 'w-full h-full'
          : `self-end mb-[-3px] ${
              gridSlot
                ? 'w-full max-w-[78px] sm:max-w-[96px] md:max-w-[106px] aspect-[2/3] mx-auto'
                : compact
                ? 'w-[38px] sm:w-[50px] h-[90px] sm:h-[118px] shrink-0'
                : 'w-[44px] sm:w-[58px] md:w-[66px] h-[96px] sm:h-[128px] md:h-[142px] shrink-0'
            }`
      }`}
    >
      {reactionMsg && (
        <span
          role="status"
          className="absolute -top-11 left-1/2 -translate-x-1/2 z-50 bg-black/95 border border-white/20 text-white text-[10px] leading-snug px-2.5 py-1.5 rounded-xl shadow-2xl pointer-events-none w-max max-w-[175px] text-center font-medium animate-popIn"
        >
          {reactionMsg}
        </span>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerReaction();
          }
        }}
        className={`group w-full h-full select-none flex items-end justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pink)] rounded-lg transition-transform duration-150 ${
          bounce ? '-translate-y-1 scale-105' : 'hover:-translate-y-0.5'
        }`}
        title={`Sujetalibros ${meta.name} — ${meta.subtitle} (Arrastra o desliza para mover)`}
        aria-label={`Sujetalibros ${meta.name} (${side === 'left' ? 'izquierdo' : 'derecho'})`}
      >
        <ShelfBookendArt
          id={id}
          side={side}
          className="w-full h-full transition-transform duration-150 group-hover:scale-105"
        />
      </div>
    </div>
  );
});

/* ==========================================================================
   Atmospheric Bookcase Backwall Overlay (Hanging Vines, Starry Moon Wallpaper,
   Gothic Arch Vignette)
   ========================================================================== */
export const ShelfAtmosphereBackwall: React.FC<{ config: ShelfDecorConfig }> = memo(({ config }) => {
  if (config.theme === 'none') return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden" aria-hidden="true">
      {config.theme === 'kawaii' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 22%, rgba(255, 255, 255, 0.26), transparent 60%), radial-gradient(circle at 22% 18%, rgba(255, 250, 240, 0.22), transparent 55%), radial-gradient(circle at 80% 72%, rgba(252, 231, 243, 0.2), transparent 55%)',
            }}
          />
          {config.hangingVines && (
            <>
              <HangingIvySvg side="left" variant="kawaii" />
              <HangingIvySvg side="right" variant="kawaii" />
            </>
          )}
        </>
      )}

      {config.theme === 'fantasy' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 18%, rgba(255, 253, 244, 0.25), rgba(224, 231, 255, 0.12) 48%, transparent 72%)',
            }}
          />
          {config.hangingVines && (
            <>
              <div
                className="absolute inset-0 opacity-38"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cpath d='M48 34 A14 14 0 1 0 64 52 A11 11 0 1 1 48 34 Z' fill='%23fffbeb'/%3E%3Ccircle cx='120' cy='40' r='2' fill='%23ffffff'/%3E%3Ccircle cx='152' cy='90' r='1.6' fill='%23fef3c7'/%3E%3Ccircle cx='28' cy='112' r='1.8' fill='%23ffffff'/%3E%3Ccircle cx='96' cy='140' r='2.1' fill='%23fde68a'/%3E%3Cpath d='M138 134 L141 140 L147 142 L141 144 L138 150 L135 144 L129 142 L135 140 Z' fill='%23ffffff'/%3E%3Cpath d='M76 86 C76 78 86 74 92 78 C98 72 110 75 112 83 C118 84 121 90 116 94 H79 C73 94 72 88 76 86 Z' fill='none' stroke='%23ffffff' stroke-opacity='0.42' stroke-width='1.4'/%3E%3C/svg%3E")`,
                  backgroundSize: '180px 180px',
                }}
              />
              <HangingIvySvg side="left" variant="fantasy" />
              <HangingIvySvg side="right" variant="fantasy" />
            </>
          )}
        </>
      )}

      {config.theme === 'dark' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 24%, rgba(255, 245, 247, 0.22), rgba(254, 205, 211, 0.1) 42%, transparent 68%), radial-gradient(circle at 50% 100%, rgba(0, 0, 0, 0.42), transparent 65%)',
            }}
          />
          {config.hangingVines && (
            <div
              className="absolute inset-0 opacity-24"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cpath d='M60 10 L75 35 L60 60 L45 35 Z' fill='none' stroke='%23ffe4e6' stroke-opacity='0.42' stroke-width='1'/%3E%3Ccircle cx='60' cy='60' r='3' fill='none' stroke='%23ffffff' stroke-opacity='0.36'/%3E%3C/svg%3E")`,
                backgroundSize: '120px 120px',
              }}
            />
          )}
        </>
      )}
    </div>
  );
});

const HangingIvySvg: React.FC<{ side: 'left' | 'right'; variant: 'kawaii' | 'fantasy' }> = memo(({
  side,
  variant,
}) => {
  const leafFillA = variant === 'kawaii' ? '#4ade80' : '#22c55e';
  const leafFillB = variant === 'kawaii' ? '#16a34a' : '#15803d';
  const isRight = side === 'right';

  return (
    <svg
      viewBox="0 0 70 280"
      className={`absolute top-0 ${isRight ? 'right-0 -scale-x-100' : 'left-0'} w-10 sm:w-14 h-56 sm:h-72 opacity-75`}
      aria-hidden="true"
    >
      <path d="M12 0 Q18 68 14 140 Q10 205 22 265" fill="none" stroke={leafFillB} strokeWidth="2.2" />
      <path d="M28 0 Q34 50 26 112 Q22 155 30 198" fill="none" stroke={leafFillA} strokeWidth="1.8" />
      <path d="M13 24 Q28 20 30 34 Q18 38 13 24 Z" fill={leafFillA} />
      <path d="M15 56 Q2 60 5 72 Q17 70 15 56 Z" fill={leafFillB} />
      <path d="M16 92 Q32 88 33 102 Q20 105 16 92 Z" fill={leafFillA} />
      <path d="M13 134 Q2 140 6 152 Q18 148 13 134 Z" fill={leafFillB} />
      <path d="M14 176 Q29 174 28 188 Q17 190 14 176 Z" fill={leafFillA} />
      <path d="M17 222 Q5 228 9 240 Q21 236 17 222 Z" fill={leafFillB} />
      <path d="M29 44 Q46 40 46 54 Q34 57 29 44 Z" fill={leafFillB} />
      <path d="M26 112 Q42 110 40 124 Q28 125 26 112 Z" fill={leafFillA} />
    </svg>
  );
});

export const getLedGlowClass = (theme: ShelfDecorTheme, enabled: boolean): string => {
  if (!enabled || theme === 'none') return '';
  if (theme === 'kawaii') return 'shelf-led-kawaii';
  if (theme === 'fantasy') return 'shelf-led-fantasy';
  if (theme === 'dark') return 'shelf-led-dark';
  return '';
};
