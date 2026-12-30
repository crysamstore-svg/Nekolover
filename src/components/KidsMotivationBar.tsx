import React, { useMemo } from 'react';
import { Trophy, SlidersHorizontal } from 'lucide-react';
import { KidsModeConfig, ReadingStatsData, ShelfStyle } from '../types';
import { computeKidsProgress, getKidsAgeGroupMeta } from '../utils/kidsMode';

interface KidsMotivationBarProps {
  kidsMode: KidsModeConfig;
  stats: ReadingStatsData;
  currentShelfStyle: ShelfStyle;
  onSelectShelfStyle: (style: ShelfStyle) => void;
  onOpenStats: () => void;
  onOpenKidsModal: () => void;
}

const QUICK_SHELVES: { id: ShelfStyle; emoji: string; label: string }[] = [
  { id: 'kids-fairy', emoji: '🧚‍♀️', label: 'Hadas' },
  { id: 'kids-treehouse', emoji: '🌲', label: 'Bosque' },
  { id: 'kids-arcade', emoji: '⚡', label: 'Cómic' },
  { id: 'kids-galaxy', emoji: '🚀', label: 'Galaxia' },
];

export const KidsMotivationBar: React.FC<KidsMotivationBarProps> = ({
  kidsMode,
  stats,
  currentShelfStyle,
  onSelectShelfStyle,
  onOpenStats,
  onOpenKidsModal,
}) => {
  const progress = useMemo(() => computeKidsProgress(stats), [stats]);
  const ageMeta = getKidsAgeGroupMeta(kidsMode.ageGroup);
  const xpPercent = Math.round((progress.xpInLevel / progress.xpForNextLevel) * 100);
  const greetingName = kidsMode.readerName ? `, ${kidsMode.readerName}` : '';

  return (
    <section
      aria-label="Progreso lector juvenil"
      className="mx-2 sm:mx-4 mt-2.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-color)] p-3 sm:p-4 shadow-md"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Greeting + Level Progress */}
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/35 flex items-center justify-center text-xl shrink-0">
            {ageMeta.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h2 className="font-bold text-sm sm:text-base text-white truncate">
                ¡A leer{greetingName}!
              </h2>
              <span className="text-[11px] text-[var(--text-muted)] whitespace-nowrap tabular-nums">
                Nivel {progress.level} · {progress.levelTitle} · {ageMeta.range}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2.5">
              <div className="flex-1 max-w-xs h-2 rounded-full bg-black/20 overflow-hidden">
                <div
                  className="h-full rounded-full transition-transform duration-300 origin-left"
                  style={{
                    width: `${Math.max(4, xpPercent)}%`,
                    background:
                      'linear-gradient(90deg, var(--accent-pink), var(--accent-purple))',
                  }}
                />
              </div>
              <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                {progress.xpInLevel}/{progress.xpForNextLevel} pts
              </span>
            </div>
            {progress.totalMinutes === 0 && progress.totalPages === 0 && (
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                Abre un libro para ganar tus primeros puntos e insignias.
              </p>
            )}
          </div>
        </div>

        {/* Right: Quick Bookcase Switcher + Badges Link */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/15 border border-[var(--border-color)]">
            {QUICK_SHELVES.map((s) => {
              const active = currentShelfStyle === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectShelfStyle(s.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer flex items-center gap-1 ${
                    active
                      ? 'bg-[var(--accent-pink)] text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">{s.emoji}</span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenStats}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 hover:bg-amber-400/25 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition cursor-pointer tabular-nums"
          >
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>{progress.unlockedCount}/{progress.badges.length} insignias</span>
          </button>

          <button
            type="button"
            onClick={onOpenKidsModal}
            aria-label="Configurar Modo Niños y Jóvenes"
            title="Cambiar edad, apodo o biblioteca"
            className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl border border-[var(--border-color)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent-pink)] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
