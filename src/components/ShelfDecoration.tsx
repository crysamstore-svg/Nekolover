import React, { useState, useRef, useEffect, memo } from 'react';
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
import {
  KidsBookendSvgArt,
  KidsDecorSvgArt,
  isKidsBookendId,
  isKidsDecorPropId,
} from './KidsDecorSvgArt';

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

const DECOR_IMAGE_PATHS: Partial<Record<ShelfDecorPropId, string>> = {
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
  if (isKidsDecorPropId(safeId)) {
    return (
      <KidsDecorSvgArt
        id={safeId}
        className={`${className} drop-shadow-[0_4px_7px_rgba(0,0,0,0.45)] pointer-events-none select-none`}
      />
    );
  }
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
const BOOKEND_IMAGE_PATHS: Partial<
  Record<Exclude<ShelfBookendId, 'none' | 'dark-dynamic' | 'readers-silhouette'>, string>
> = {
  'fairy-wings': '/decorations/bookends/fairy-wings.png',
  'gothic-raven-skull': '/decorations/bookends/gothic-raven-skull.png',
  'dark-rose-sword': '/decorations/bookends/dark-rose-sword.png',
};

export const ShelfBookendArt: React.FC<{
  id: Exclude<ShelfBookendId, 'none'>;
  side: 'left' | 'right';
  className?: string;
}> = memo(({ id, side, className = 'w-full h-full' }) => {
  const isRight = side === 'right';
  if (isKidsBookendId(id)) {
    return (
      <KidsBookendSvgArt
        id={id as 'kids-rockets' | 'kids-owls' | 'kids-fairies'}
        side={side}
        className={`${className} pointer-events-none select-none`}
      />
    );
  }
  const resolvedId: Exclude<ShelfBookendId, 'none' | 'dark-dynamic'> =
    id === 'dark-dynamic'
      ? isRight
        ? 'dark-rose-sword'
        : 'gothic-raven-skull'
      : id;

  let src: string | undefined;
  let flipRight = false;

  if (resolvedId === 'readers-silhouette') {
    src = isRight
      ? '/decorations/bookends/readers-silhouette-right.png'
      : '/decorations/bookends/readers-silhouette-left.png';
  } else {
    src = BOOKEND_IMAGE_PATHS[resolvedId];
    flipRight = isRight;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading="lazy"
      decoding="async"
      className={`${className} object-contain object-bottom drop-shadow-[0_4px_8px_rgba(0,0,0,0.72)] pointer-events-none select-none ${
        flipRight ? '-scale-x-100' : ''
      }`}
    />
  );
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
                ? 'w-[54px] sm:w-[70px] h-[92px] sm:h-[120px] shrink-0'
                : 'w-[60px] sm:w-[76px] md:w-[86px] h-[100px] sm:h-[130px] md:h-[146px] shrink-0'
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
export const ShelfAtmosphereBackwall: React.FC<{ config: ShelfDecorConfig; isFairy?: boolean }> = memo(({ config, isFairy = false }) => {
  if (config.theme === 'none' && !isFairy) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-[1] overflow-hidden" aria-hidden="true">
      {isFairy ? (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 20% 16%, rgba(255, 255, 255, 0.58), transparent 46%), radial-gradient(circle at 80% 22%, rgba(254, 240, 138, 0.28), transparent 48%), radial-gradient(circle at 50% 82%, rgba(249, 168, 212, 0.24), transparent 58%)',
            }}
          />
          {config.hangingVines && (
            <div
              className="absolute inset-0 opacity-65"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cpath d='M28 24 L30.2 29.8 L36 32 L30.2 34.2 L28 40 L25.8 34.2 L20 32 L25.8 29.8 Z' fill='%23eab308' fill-opacity='0.65'/%3E%3Cpath d='M118 46 C118 41 124 40 126.5 44 C129 40 135 41 135 46 C135 51 126.5 55.5 126.5 55.5 C126.5 55.5 118 51 118 46 Z' fill='%23f472b6' fill-opacity='0.48'/%3E%3Cpath d='M84 110 L86 114.5 L90.5 116.5 L86 118.5 L84 123 L82 118.5 L77.5 116.5 L82 114.5 Z' fill='%23ffffff' fill-opacity='0.92'/%3E%3Ccircle cx='40' cy='128' r='2.6' fill='%23facc15' fill-opacity='0.58'/%3E%3Ccircle cx='132' cy='118' r='2.2' fill='%23f9a8d4' fill-opacity='0.62'/%3E%3C/svg%3E")`,
                backgroundSize: '160px 160px',
              }}
            />
          )}
        </>
      ) : (
        <>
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
          {config.theme === 'kids' && (
            <>
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 22% 18%, rgba(254, 240, 138, 0.2), transparent 52%), radial-gradient(circle at 80% 24%, rgba(125, 211, 252, 0.2), transparent 52%), radial-gradient(circle at 50% 80%, rgba(134, 239, 172, 0.14), transparent 60%)',
                }}
              />
              {config.hangingVines && (
                <div
                  className="absolute inset-0 opacity-35"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cpath d='M28 24 L30 30 L36 32 L30 34 L28 40 L26 34 L20 32 L26 30 Z' fill='%23fde047'/%3E%3Ccircle cx='120' cy='46' r='3' fill='%237dd3fc'/%3E%3Cpath d='M86 112 L87.8 116 L92 117.5 L87.8 119 L86 123 L84.2 119 L80 117.5 L84.2 116 Z' fill='%23ffffff'/%3E%3Ccircle cx='42' cy='128' r='2.4' fill='%2386efac'/%3E%3C/svg%3E")`,
                    backgroundSize: '160px 160px',
                  }}
                />
              )}
            </>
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
  if (theme === 'kids') return 'shelf-led-kids';
  return '';
};
