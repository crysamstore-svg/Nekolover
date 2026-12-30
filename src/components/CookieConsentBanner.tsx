import React, { useState, useEffect } from 'react';
import { ShieldCheck, ChevronRight } from 'lucide-react';
import { vipManager, LEGAL_VERSION } from '../utils/vipManager';
import { LegalTab } from './LegalModal';

interface CookieConsentBannerProps {
  onOpenLegalModal: (tab: LegalTab) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenLegalModal
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const checkConsent = () => {
      const hasConsented = localStorage.getItem('consentimiento_privacidad') === 'true';
      if (!hasConsented) {
        setIsVisible(true);
      }
    };
    checkConsent();

    const handleReset = () => setIsVisible(true);
    window.addEventListener('nl:cookie-consent-reset', handleReset);
    return () => window.removeEventListener('nl:cookie-consent-reset', handleReset);
  }, []);

  const handleAccept = (mode: 'all' | 'essential') => {
    vipManager.acceptCookieConsent(mode);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside 
      id="banner-consentimiento" 
      data-theme-preview="true"
      aria-label="Aviso de privacidad, almacenamiento local y cookies"
      className="fixed bottom-0 left-0 w-full z-[9999] bg-[#120f1d]/96 backdrop-blur-md border-t-2 border-[var(--accent-pink)]/60 text-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5 shadow-[0_-8px_30px_rgba(0,0,0,0.75)] transition-all animate-slideUp select-none"
    >
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Text information */}
        <div className="flex items-start gap-3 flex-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[var(--accent-pink)] to-[var(--accent-purple)] text-black flex items-center justify-center shrink-0 shadow-md text-xl">
            🍪
          </div>
          <div className="space-y-1">
            <h4 className="font-bold text-xs sm:text-sm text-[var(--accent-pink)] flex flex-wrap items-center gap-2">
              <span>Almacenamiento Local y Cookies (v{LEGAL_VERSION})</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                Sin anuncios ni rastreo
              </span>
            </h4>
            <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed">
              Usamos <strong>únicamente almacenamiento técnico local</strong> (<code className="text-pink-300 bg-black/40 px-1 py-0.5 rounded">localStorage</code> e <code className="text-pink-300 bg-black/40 px-1 py-0.5 rounded">IndexedDB</code>) para guardar tus libros, progreso, temas y preferencias del <strong>Modo Niños</strong> sin conexión. No usamos cookies publicitarias ni subimos tus archivos. Consulta nuestros{' '}
              <button
                type="button"
                onClick={() => onOpenLegalModal('terms')}
                className="text-[var(--accent-pink)] underline hover:text-white font-semibold cursor-pointer"
              >
                Términos
              </button>
              {', '}
              <button
                type="button"
                onClick={() => onOpenLegalModal('privacy')}
                className="text-purple-300 underline hover:text-white font-semibold cursor-pointer"
              >
                Privacidad
              </button>
              {' y '}
              <button
                type="button"
                onClick={() => onOpenLegalModal('cookies')}
                className="text-amber-300 underline hover:text-white font-semibold cursor-pointer"
              >
                Cookies
              </button>
              . Puedes cambiar tu elección cuando quieras.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2 self-end md:self-center shrink-0">
          <button
            type="button"
            onClick={() => onOpenLegalModal('cookies')}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-white/85 hover:text-white bg-black/40 border border-white/15 hover:border-white/35 transition flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Detalles</span>
          </button>

          <button
            type="button"
            onClick={() => handleAccept('essential')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-200 hover:text-white bg-emerald-950/50 border border-emerald-400/40 hover:border-emerald-300 transition cursor-pointer"
          >
            Solo Esenciales
          </button>

          <button
            type="button"
            onClick={() => handleAccept('all')}
            className="px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-cute font-bold bg-gradient-to-r from-[var(--accent-pink)] via-[var(--accent-purple)] to-pink-500 text-black shadow-[0_0_15px_rgba(255,121,198,0.4)] hover:brightness-110 active:scale-95 transition cursor-pointer flex items-center gap-1.5"
          >
            <span>Aceptar</span>
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>
    </aside>
  );
};
