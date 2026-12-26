import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import realisticXmasTreeImg from '../assets/images/realistic_xmas_tree_1798210524900.jpg';

export const CHRISTMAS_GREETING_STORAGE_KEY = 'nl_christmas_greeting_2026_seen';

interface ChristmasGreetingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChristmasGreetingModal: React.FC<ChristmasGreetingModalProps> = ({
  isOpen,
  onClose
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md modal-animate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="christmas-greeting-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#1e1024] via-[#171226] to-[#101e1c] p-6 sm:p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Soft ambient holiday glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 h-40 w-56 -translate-x-1/2 rounded-full bg-amber-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-rose-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-10 h-36 w-36 rounded-full bg-emerald-500/20 blur-3xl"
        />

        {/* Subtle golden hairline inset */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-amber-200/15"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar saludo de Navidad"
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-amber-100/75 hover:bg-white/15 hover:text-white transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Realistic frosted Christmas tree emblem */}
        <div className="relative mx-auto mb-4 flex h-36 w-36 items-center justify-center rounded-full border border-amber-300/35 bg-[#181322] p-1.5 shadow-[0_10px_28px_rgba(251,191,36,0.28)] overflow-hidden">
          <img
            src={realisticXmasTreeImg}
            alt="Árbol de Navidad nevado con luces doradas"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-full object-cover object-center scale-[1.06] select-none pointer-events-none"
            style={{
              maskImage: 'radial-gradient(circle, black 64%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(circle, black 64%, transparent 100%)',
            }}
          />
        </div>

        <div className="relative z-10 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-[11px] font-bold tracking-wide text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Edición Especial de Navidad</span>
          </div>

          <h2
            id="christmas-greeting-title"
            className="text-2xl sm:text-[26px] font-bold text-amber-100 leading-tight"
            style={{ fontFamily: '"Cinzel", "Playfair Display", Georgia, serif' }}
          >
            ¡Feliz Navidad!
          </h2>

          <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed px-1">
            Que esta Navidad llene tus días de paz, magia y muchísimas historias inolvidables entre páginas, café calientito y tu estantería favorita.
          </p>

          <div className="flex items-center justify-center gap-2 pt-1 text-amber-300/80 text-sm" aria-hidden="true">
            <span>✦</span>
            <span>❄️</span>
            <span>🎄</span>
            <span>❄️</span>
            <span>✦</span>
          </div>

          <div className="pt-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-rose-400 px-5 py-2.5 text-sm font-extrabold text-[#1c1018] shadow-[0_8px_24px_rgba(251,191,36,0.3)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
            >
              ¡Gracias, felices fiestas!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
