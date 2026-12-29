import React, { useEffect, useState } from 'react';
import { Sparkles, X, Clock, BookOpen } from 'lucide-react';

interface NewYear2027ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenStats?: () => void;
}

const TARGET_2027_MS = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

function getCountdownParts(now: number) {
  const diff = Math.max(0, TARGET_2027_MS - now);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { diff, days, hours, minutes, seconds };
}

export const NewYear2027Modal: React.FC<NewYear2027ModalProps> = ({
  isOpen,
  onClose,
  onOpenStats
}) => {
  const [countdown, setCountdown] = useState(() => getCountdownParts(Date.now()));

  useEffect(() => {
    if (!isOpen) return;
    const tick = () => setCountdown(getCountdownParts(Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isArrived = countdown.diff <= 0;
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md modal-animate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-year-2027-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#171326] via-[#12101f] to-[#0c0a16] p-6 sm:p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient midnight champagne glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 h-40 w-60 -translate-x-1/2 rounded-full bg-amber-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-violet-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-10 h-36 w-36 rounded-full bg-amber-400/15 blur-3xl"
        />

        {/* Delicate golden border inset */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-amber-200/15"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana Rumbo al 2027"
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-amber-100/75 hover:bg-white/15 hover:text-white transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Minimal golden celestial emblem (pure CSS/SVG, no photos) */}
        <div className="relative mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border border-amber-300/40 bg-gradient-to-b from-amber-400/15 to-violet-500/10 shadow-[0_10px_32px_rgba(251,191,36,0.22)]">
          <svg
            viewBox="0 0 80 80"
            className="h-16 w-16"
            aria-hidden="true"
          >
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(253,230,138,0.28)" strokeWidth="1" strokeDasharray="2 3" />
            <path
              d="M40 12 L44 33 L65 37 L44 41 L40 62 L36 41 L15 37 L36 33 Z"
              fill="#fde68a"
            />
            <circle cx="22" cy="20" r="1.8" fill="#fef3c7" />
            <circle cx="60" cy="22" r="1.5" fill="#fef3c7" />
            <circle cx="58" cy="58" r="1.8" fill="#fde68a" />
            <circle cx="22" cy="56" r="1.4" fill="#ddd6fe" />
          </svg>
        </div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-300/35 bg-amber-400/10 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isArrived ? 'Año Nuevo 2027' : 'Rumbo al 2027'}</span>
          </div>

          <h2
            id="new-year-2027-title"
            className="text-2xl sm:text-[27px] font-bold text-amber-100 leading-tight"
            style={{ fontFamily: '"Cinzel", "Playfair Display", Georgia, serif' }}
          >
            {isArrived ? '¡Feliz 2027!' : 'Rumbo al 2027'}
          </h2>

          <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed px-1">
            {isArrived
              ? 'Que este nuevo año te traiga historias inolvidables, noches de lectura mágicas y muchas metas cumplidas página a página.'
              : 'Despedimos el 2026 entre libros, citas favoritas y buenos momentos. Prepárate para un 2027 lleno de nuevas lecturas.'}
          </p>

          {!isArrived && (
            <div className="pt-1">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-widest text-amber-200/75 mb-2">
                <Clock className="h-3 w-3" />
                <span>Cuenta regresiva</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Días', value: String(countdown.days) },
                  { label: 'Horas', value: pad(countdown.hours) },
                  { label: 'Min', value: pad(countdown.minutes) },
                  { label: 'Seg', value: pad(countdown.seconds) },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl border border-amber-300/25 bg-black/45 px-1.5 py-2.5 shadow-inner"
                  >
                    <div className="font-mono text-lg sm:text-xl font-extrabold text-amber-200 leading-none">
                      {unit.value}
                    </div>
                    <div className="mt-1 text-[9.5px] font-semibold uppercase tracking-wider text-purple-200/65">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 flex flex-col gap-2">
            {onOpenStats && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStats();
                }}
                className="w-full min-h-[42px] rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#1c1408] shadow-[0_8px_24px_rgba(251,191,36,0.28)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpen className="h-4 w-4" />
                <span>Ver mis estadísticas del año</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[40px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-amber-100/90 transition cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
