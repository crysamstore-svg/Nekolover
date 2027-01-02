import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import newYear2027Img from '../assets/images/new_year_2027_readers_1798845324522.jpg';

export const NEW_YEAR_2027_GREETING_STORAGE_KEY = 'nl_new_year_2027_greeting_seen';

interface NewYear2027ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenStats?: () => void;
}

export const NewYear2027Modal: React.FC<NewYear2027ModalProps> = ({
  isOpen,
  onClose,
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
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm modal-animate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-year-2027-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[360px] sm:max-w-[390px] aspect-[3/4] max-h-[88dvh] overflow-hidden rounded-2xl bg-[#0d0a1a] shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={newYear2027Img}
          alt="Feliz año nuevo 2027 mis queridos lectores soñadores despiertos"
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-center select-none pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#0b0718]/90 via-[#0b0718]/50 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-[#0b0718]/92 via-[#0b0718]/50 to-transparent"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar saludo de Año Nuevo 2027"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white/85 hover:bg-black/70 hover:text-white transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 px-6 pt-8 text-center space-y-2.5">
          <h2
            id="new-year-2027-title"
            className="text-2xl sm:text-[28px] font-bold leading-tight text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
            style={{ fontFamily: '"Cinzel", "Playfair Display", Georgia, serif' }}
          >
            ¡Feliz Año Nuevo 2027!
          </h2>

          <p className="text-sm sm:text-[15px] font-semibold italic leading-snug text-amber-50 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            Mis queridos lectores soñadores despiertos
          </p>

          <p className="text-xs sm:text-[13px] leading-relaxed text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] pt-0.5">
            Que este 2027 les regale calma para disfrutar cada capítulo, historias que abracen el corazón y noches llenas de magia entre páginas. Gracias por seguir soñando con los ojos abiertos.
          </p>
        </div>

        <div className="relative z-10 px-6 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-xl bg-amber-300 hover:bg-amber-200 px-5 py-2.5 text-sm font-bold text-[#1a1306] transition cursor-pointer active:scale-[0.98]"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
