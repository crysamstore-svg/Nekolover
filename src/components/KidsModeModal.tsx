import React, { useEffect, useState } from 'react';
import { X, Check, Sparkles, ShieldCheck } from 'lucide-react';
import { KidsAgeGroup, KidsModeConfig, ShelfStyle, ThemeId } from '../types';
import { KIDS_AGE_GROUPS } from '../utils/kidsMode';

interface KidsModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: KidsModeConfig;
  currentShelfStyle: ShelfStyle;
  onApply: (nextConfig: KidsModeConfig, options: {
    applyPack: boolean;
    shelfStyle: ShelfStyle;
    themeId: ThemeId;
    fontSize?: number;
  }) => void;
  onDisable: () => void;
}

const KIDS_SHELF_CARDS: {
  id: ShelfStyle;
  themeId: ThemeId;
  emoji: string;
  name: string;
  subtitle: string;
  previewBg: string;
  border: string;
  darkText?: boolean;
}[] = [
  {
    id: 'kids-fairy',
    themeId: 'hadas-rosa',
    emoji: '🧚‍♀️',
    name: 'Jardín de Hadas',
    subtitle: 'Rosa pastel, blanco perla y dorado',
    previewBg: 'linear-gradient(135deg, #f472b6 0%, #fff0f7 52%, #facc15 100%)',
    border: '#eab308',
    darkText: true,
  },
  {
    id: 'kids-treehouse',
    themeId: 'aventura-bosque',
    emoji: '🌲',
    name: 'Casa del Árbol',
    subtitle: 'Verde esmeralda vivo, miel y sol',
    previewBg: 'linear-gradient(135deg, #16a34a 0%, #4ade80 50%, #f59e0b 100%)',
    border: '#fde047',
  },
  {
    id: 'kids-arcade',
    themeId: 'comic-pop',
    emoji: '⚡',
    name: 'Estudio Cómic',
    subtitle: 'Azul eléctrico, naranja y amarillo pop',
    previewBg: 'linear-gradient(135deg, #2563eb 0%, #38bdf8 50%, #f97316 100%)',
    border: '#fde047',
  },
  {
    id: 'kids-galaxy',
    themeId: 'galaxia-junior',
    emoji: '🚀',
    name: 'Estación Galaxia',
    subtitle: 'Violeta cósmico, turquesa y oro estelar',
    previewBg: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 48%, #06b6d4 100%)',
    border: '#22d3ee',
  },
];

export const KidsModeModal: React.FC<KidsModeModalProps> = ({
  isOpen,
  onClose,
  config,
  currentShelfStyle,
  onApply,
  onDisable,
}) => {
  const [ageGroup, setAgeGroup] = useState<KidsAgeGroup>(config.ageGroup);
  const [readerName, setReaderName] = useState<string>(config.readerName);
  const [hideMatureDecor, setHideMatureDecor] = useState<boolean>(config.hideMatureDecor);
  const [selectedShelf, setSelectedShelf] = useState<ShelfStyle>(() =>
    currentShelfStyle === 'kids-fairy' ||
    currentShelfStyle === 'kids-treehouse' ||
    currentShelfStyle === 'kids-arcade' ||
    currentShelfStyle === 'kids-galaxy'
      ? currentShelfStyle
      : KIDS_AGE_GROUPS.find((g) => g.id === config.ageGroup)?.recommendedShelf || 'kids-fairy'
  );
  const [applyVisualPack, setApplyVisualPack] = useState<boolean>(true);
  const [useComfortFont, setUseComfortFont] = useState<boolean>(config.ageGroup !== 'juvenil');

  useEffect(() => {
    if (!isOpen) return;
    setAgeGroup(config.ageGroup);
    setReaderName(config.readerName);
    setHideMatureDecor(config.hideMatureDecor);
    setApplyVisualPack(true);
    setUseComfortFont(config.ageGroup !== 'juvenil');
    setSelectedShelf(
      currentShelfStyle === 'kids-fairy' ||
        currentShelfStyle === 'kids-treehouse' ||
        currentShelfStyle === 'kids-arcade' ||
        currentShelfStyle === 'kids-galaxy'
        ? currentShelfStyle
        : KIDS_AGE_GROUPS.find((g) => g.id === config.ageGroup)?.recommendedShelf || 'kids-fairy'
    );
  }, [isOpen, config, currentShelfStyle]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedAgeMeta = KIDS_AGE_GROUPS.find((g) => g.id === ageGroup) || KIDS_AGE_GROUPS[1];
  const selectedShelfCard =
    KIDS_SHELF_CARDS.find((c) => c.id === selectedShelf) || KIDS_SHELF_CARDS[1];

  const handleSelectAge = (nextAge: KidsAgeGroup) => {
    setAgeGroup(nextAge);
    const meta = KIDS_AGE_GROUPS.find((g) => g.id === nextAge);
    if (meta) {
      setSelectedShelf(meta.recommendedShelf);
      setUseComfortFont(nextAge !== 'juvenil');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(
      {
        enabled: true,
        ageGroup,
        readerName: readerName.trim().slice(0, 24),
        hideMatureDecor,
      },
      {
        applyPack: applyVisualPack,
        shelfStyle: selectedShelfCard.id,
        themeId: selectedShelfCard.themeId,
        fontSize: useComfortFont ? selectedAgeMeta.recommendedFontSize : undefined,
      }
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden modal-animate max-h-[92dvh] flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-color)] flex items-center justify-between gap-3 bg-gradient-to-r from-pink-500/20 via-fuchsia-400/15 to-emerald-500/15">
          <div className="min-w-0">
            <h2 className="font-bold text-base sm:text-lg text-white flex items-center gap-2">
              <span aria-hidden="true">🧚‍♀️</span>
              <span>Modo Niños y Jóvenes (hasta 16 años)</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Bibliotecas exclusivas de hadas, flores, bosque, cómic y espacio, con stickers e insignias.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1">
          {/* Age group selection */}
          <div>
            <label className="text-xs font-bold text-white block mb-2">
              Elige la edad del lector
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {KIDS_AGE_GROUPS.map((g) => {
                const active = ageGroup === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectAge(g.id)}
                    className={`min-h-[84px] p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                      active
                        ? 'border-[var(--accent-pink)] bg-[var(--accent-pink)]/15 ring-1 ring-[var(--accent-pink)]'
                        : 'border-[var(--border-color)] bg-black/30 hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-lg" aria-hidden="true">{g.emoji}</span>
                      {active && <Check className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />}
                    </div>
                    <div className="mt-1.5">
                      <div className="text-xs font-bold text-white">{g.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{g.range}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-2">
              {selectedAgeMeta.tagline}
            </p>
          </div>

          {/* Optional nickname */}
          <div>
            <label htmlFor="kids-reader-name" className="text-xs font-bold text-white block mb-1.5">
              Apodo o nombre (opcional)
            </label>
            <input
              id="kids-reader-name"
              type="text"
              maxLength={24}
              value={readerName}
              onChange={(e) => setReaderName(e.target.value)}
              placeholder="Ej. Sofía, Mateo, Alex..."
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-black/30 border border-[var(--border-color)] text-sm text-white placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:border-[var(--accent-pink)]"
            />
          </div>

          {/* Library preview picker */}
          <div>
            <label className="text-xs font-bold text-white block mb-2">
              Elige su biblioteca favorita
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {KIDS_SHELF_CARDS.map((card) => {
                const active = selectedShelf === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    data-theme-preview="true"
                    onClick={() => {
                      setSelectedShelf(card.id);
                      setApplyVisualPack(true);
                    }}
                    className={`rounded-2xl p-3 text-left transition border-2 flex flex-col justify-between min-h-[96px] cursor-pointer ${
                      active ? 'scale-[1.02] shadow-lg' : 'opacity-90 hover:opacity-100'
                    }`}
                    style={{
                      background: card.previewBg,
                      borderColor: active ? card.border : 'rgba(255,255,255,0.2)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl" aria-hidden="true">{card.emoji}</span>
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-white text-slate-900 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="mt-2">
                      <div className={`text-xs font-bold ${card.darkText ? 'text-[#5c1937]' : 'text-white'}`}>
                        {card.name}
                      </div>
                      <div className={`text-[10px] leading-snug ${card.darkText ? 'text-[#701a41]' : 'text-white/85'}`}>
                        {card.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safe & comfort toggles */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--border-color)]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={applyVisualPack}
                onChange={(e) => setApplyVisualPack(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[var(--accent-pink)]"
              />
              <span className="text-xs text-white leading-snug">
                Aplicar biblioteca, colores y adornos infantiles/juveniles al activar
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hideMatureDecor}
                onChange={(e) => setHideMatureDecor(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[var(--accent-pink)]"
              />
              <span className="text-xs text-white leading-snug flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Ocultar adornos oscuros o de terror (solo figuras alegres y seguras)</span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={useComfortFont}
                onChange={(e) => setUseComfortFont(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[var(--accent-pink)]"
              />
              <span className="text-xs text-white leading-snug">
                Ajustar tamaño de letra cómodo ({selectedAgeMeta.recommendedFontSize} px)
              </span>
            </label>
          </div>

          <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              En Modo Niños todos los stickers de aventura, animales, espacio, cómic y lectura se desbloquean gratis.
            </span>
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2.5">
          {config.enabled ? (
            <button
              type="button"
              onClick={() => {
                onDisable();
                onClose();
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 border border-red-400/30 transition cursor-pointer"
            >
              Salir de Modo Niños
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-white transition cursor-pointer"
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold bg-[var(--accent-pink)] text-white shadow-lg hover:opacity-90 active:scale-95 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>{config.enabled ? 'Guardar cambios' : 'Activar Modo Niños'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
