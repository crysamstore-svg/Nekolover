import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Crown, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  Music, 
  Type, 
  Image as ImageIcon, 
  Smile, 
  Highlighter, 
  Feather, 
  FileText, 
  ExternalLink,
  KeyRound,
  RotateCcw,
  CheckCircle2,
  Clock,
  NotebookPen,
  BookOpen
} from 'lucide-react';
import { vipManager, VipSubscriptionData } from '../utils/vipManager';
import {
  sincronizarPayPalConZoho,
  isValidVipEmail,
  getStoredPendingVipEmail,
  savePendingVipEmail
} from '../utils/supabase';
import { LegalTab } from './LegalModal';
import { PayPalSubscriptionButton } from './PayPalSubscriptionButton';
import { PagoMovilPanel } from './PagoMovilPanel';

interface VipClubPageProps {
  onBack: () => void;
  onOpenLegalModal: (tab: LegalTab) => void;
  onSubscribed?: () => void;
}

export const VipClubPage: React.FC<VipClubPageProps> = ({
  onBack,
  onOpenLegalModal,
  onSubscribed
}) => {
  const [subscription, setSubscription] = useState<VipSubscriptionData>(() => vipManager.getSubscription());
  const [manualCode, setManualCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  
  // Two separate mandatory checkboxes
  const [acceptTermsAndRefund, setAcceptTermsAndRefund] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  
  const [paymentMethodTab, setPaymentMethodTab] = useState<'paypal' | 'pago_movil'>('paypal');
  const [payPalDeliveryEmail, setPayPalDeliveryEmail] = useState(() => getStoredPendingVipEmail());
  const [emailMissingError, setEmailMissingError] = useState(false);
  const payPalEmailInputRef = useRef<HTMLInputElement>(null);
  const [approvedPayPalSubId, setApprovedPayPalSubId] = useState<string | null>(null);
  const [isSyncingZoho, setIsSyncingZoho] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [codeErrorMessage, setCodeErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const handleDeliveryEmailChange = (val: string) => {
    setPayPalDeliveryEmail(val);
    savePendingVipEmail(val);
    if (emailMissingError) setEmailMissingError(false);
    if (errorMessage) setErrorMessage(null);
  };

  useEffect(() => {
    const unsub = vipManager.onVipChange(() => {
      setSubscription(vipManager.getSubscription());
    });
    return unsub;
  }, []);

  const isVip = subscription.isVip;

  const handlePayPalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (paymentMethodTab === 'paypal' && !isValidVipEmail(payPalDeliveryEmail)) {
      setEmailMissingError(true);
      setErrorMessage('Debes ingresar un correo electrónico válido arriba antes de pagar para que Supabase pueda enviarte tu código VIP.');
      payPalEmailInputRef.current?.focus();
      return;
    }

    if (!acceptTermsAndRefund || !acceptPrivacy) {
      setErrorMessage('Debes marcar de forma separada ambas casillas de consentimiento legal antes de continuar.');
      return;
    }

    setErrorMessage('Para suscribirte, utiliza el botón oficial de PayPal situado abajo. Una vez completado, inserta tu código de activación para activar la membresía VIP.');
  };

  const syncPayPalCodeWithZoho = async (subscriptionId: string, overrideEmail?: string) => {
    const resolvedEmail = (overrideEmail ?? payPalDeliveryEmail).trim() || getStoredPendingVipEmail();
    setIsSyncingZoho(true);
    setSuccessMessage(`🔄 Pago oficial de PayPal registrado (${subscriptionId}). Sincronizando con Supabase y enviando código VIP por Zoho Mail...`);
    try {
      const syncRes = await sincronizarPayPalConZoho(subscriptionId, resolvedEmail);
      setSuccessMessage(syncRes.message);
    } finally {
      setIsSyncingZoho(false);
    }
  };

  const handlePayPalApprove = (subscriptionId: string) => {
    const resolvedEmail = payPalDeliveryEmail.trim() || getStoredPendingVipEmail();
    vipManager.registerApprovedPayPalId(subscriptionId);
    vipManager.saveConsentLog({
      consentType: 'vip_checkout_paypal',
      termsAccepted: true,
      privacyAccepted: true,
      refundPolicyAccepted: true,
      email: resolvedEmail || undefined
    });

    setApprovedPayPalSubId(subscriptionId);
    setManualCode(subscriptionId);
    void syncPayPalCodeWithZoho(subscriptionId, resolvedEmail);
  };

  const handleActivateManualCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setCodeErrorMessage(null);
    setSuccessMessage(null);

    if (!manualCode.trim()) {
      setCodeErrorMessage('Por favor introduce tu código de activación en la casilla.');
      return;
    }

    setIsProcessing(true);
    try {
      const resolvedEmail = payPalDeliveryEmail.trim() || getStoredPendingVipEmail() || undefined;
      const res = await vipManager.activateWithCodeAsync(manualCode, resolvedEmail);
      if (res.success && res.sub) {
        setSubscription(res.sub);
        setSuccessMessage(res.message);
        onSubscribed?.();
      } else {
        setCodeErrorMessage(res.message);
      }
    } catch {
      setCodeErrorMessage('Error de conexión al verificar el código con el servidor de Supabase.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelSubscription = () => {
    vipManager.cancel();
    setSubscription(vipManager.getSubscription());
    setConfirmingCancel(false);
    setSuccessMessage('Suscripción VIP cancelada. Has vuelto al plan gratuito.');
  };

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full p-4 sm:p-8 animate-fadeIn select-none space-y-6">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-color)]">
        <button
          onClick={onBack}
          className="px-3.5 py-2 rounded-xl text-xs font-cute font-bold bg-black/40 border border-[var(--border-color)] hover:border-amber-400 text-amber-300 transition flex items-center gap-2 active:scale-95 shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la Biblioteca</span>
        </button>

        <div className="text-right">
          <h2 className="dark-reborn-font font-bold text-lg sm:text-2xl text-amber-300 flex items-center justify-end gap-2">
            <span>👑</span>
            <span>NekoLover VIP Club</span>
          </h2>
          <p className="text-[11px] text-[var(--text-muted)]">
            Acceso Premium mensual con PayPal o Pago Móvil Venezuela ($2.00 USD/mes)
          </p>
        </div>
      </div>

      {/* Active global open-VIP promo notice */}
      {vipManager.isGlobalVipPromoActive() && !isVip && (
        <div className="bg-gradient-to-r from-[#281529] via-[#3a1d28] to-[#1a2726] border border-amber-300/45 rounded-2xl px-4 py-3 text-center sm:text-left shadow-lg">
          <p className="text-xs sm:text-sm text-amber-100 leading-snug">
            <strong className="text-amber-300">🎁 ¡VIP abierto gratis para todos hasta el 31 de diciembre!</strong> Ya tienes todas las funciones desbloqueadas temporalmente. Al finalizar el 31 de diciembre volverá automáticamente a tu plan anterior, o puedes suscribirte aquí para mantenerlo siempre.
          </p>
        </div>
      )}

      {/* Status banner if already VIP */}
      {isVip && (
        <div className="bg-gradient-to-r from-emerald-950/80 to-black/80 border-2 border-emerald-500/60 rounded-3xl p-5 shadow-[0_0_30px_rgba(16,185,129,0.2)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center text-2xl shrink-0">
              👑
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 text-xs font-bold font-mono">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> MEMBRESÍA VIP ACTIVA
              </span>
              <h3 className="font-bold text-base text-white mt-1">
                Disfrutando de todas las funciones sin límites
              </h3>
              <p className="text-xs text-white/70">
                Plan: <strong>{subscription.planName}</strong> • Método: <strong>{subscription.paymentMethod}</strong>
                {subscription.expiresAt && (
                  <span> • Vence el: {new Date(subscription.expiresAt).toLocaleDateString('es-ES')}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
            <button
              onClick={() => onOpenLegalModal('audit')}
              className="px-3 py-1.5 rounded-xl bg-black/60 border border-amber-400/30 text-amber-300 hover:text-white text-xs font-mono transition"
            >
              📜 Ver Auditoría Legal
            </button>
            {confirmingCancel ? (
              <div className="flex flex-col gap-1.5 bg-red-950/70 border border-red-500/50 rounded-xl px-3 py-2 max-w-xs">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-red-200 font-semibold">¿Desactivar VIP aquí?</span>
                  <button
                    type="button"
                    onClick={handleCancelSubscription}
                    className="px-2.5 py-1 rounded-lg bg-red-500 hover:bg-red-400 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Sí, desactivar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(false)}
                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs transition cursor-pointer"
                  >
                    No
                  </button>
                </div>
                <p className="text-[10px] text-amber-200/90 leading-snug">
                  Esto solo quita el VIP de este dispositivo. Para detener cobros automáticos de PayPal, cancela en{' '}
                  <a
                    href="https://www.paypal.com/myaccount/autopay/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold text-amber-300 hover:text-white"
                  >
                    PayPal Autopay ↗
                  </a>.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingCancel(true)}
                className="px-3 py-1.5 rounded-xl bg-red-950/40 border border-red-500/30 hover:border-red-400 text-red-300 text-xs font-medium transition cursor-pointer"
              >
                Desactivar VIP en este dispositivo
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Grid: Benefits showcase & PayPal checkout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Benefits & Value (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Hero Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1d162e] via-[#141021] to-[#0d0915] border-2 border-amber-400/40 shadow-xl relative overflow-hidden">
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Suscripción Mensual VIP • $2.00 USD</span>
              </div>
              <h3 className="dark-reborn-font text-xl sm:text-2xl font-bold text-white leading-tight">
                Lectura sin límites, música de fondo y personalización total
              </h3>
              <p className="text-xs text-white/80 leading-relaxed">
                El plan gratuito de NekoLover Read incluye lo esencial. Suscríbete a VIP por solo <strong>$2.00 USD al mes</strong> mediante <strong>PayPal</strong> para desbloquear todas las herramientas avanzadas.
              </p>
            </div>
          </div>

          {/* Feature List */}
          <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-5 shadow-xl space-y-3">
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
              <span>💎</span>
              <span>Todo lo que obtienes con tu suscripción ($2/mes):</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-black/40 border border-purple-500/20 space-y-1">
                <div className="flex items-center gap-2 text-purple-300 font-bold">
                  <Music className="w-4 h-4" />
                  <span>Reproductor de Música</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Sube tus archivos de música y reproduce en bucle mientras lees. (Gratis: bloqueado).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-pink-500/20 space-y-1">
                <div className="flex items-center gap-2 text-pink-300 font-bold">
                  <Type className="w-4 h-4" />
                  <span>Tipografías Góticas (8+)</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Desbloquea Cinzel, Pirata, Unifraktur, Creepster y Lora. (Gratis: solo 4).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-amber-500/20 space-y-1">
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <ImageIcon className="w-4 h-4" />
                  <span>Fotos de Estantería</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Sube tus propias fotos desde tu dispositivo como fondo de repisas. (Gratis: no).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-emerald-500/20 space-y-1">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <Smile className="w-4 h-4" />
                  <span>Stickers Premium Exclusivos</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Desbloquea la colección completa de stickers góticos, brujiles y dulces. (Gratis: únicamente stickers de gatitos 😸).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-teal-500/20 space-y-1">
                <div className="flex items-center gap-2 text-teal-300 font-bold">
                  <Highlighter className="w-4 h-4" />
                  <span>Subrayadores Exclusivos VIP</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Acceso a la paleta completa de 8 colores: Rosa Neón, Rosa Pastel, Púrpura, Lila, Rojo y Verde Esmeralda (Gratis: solo Amarillo y Gris).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-rose-500/20 space-y-1">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <Feather className="w-4 h-4" />
                  <span>Baúl de Notas Ilimitado</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Guarda todas tus citas y reflexiones literarias sin el tope de 3 notas.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-pink-500/20 space-y-1">
                <div className="flex items-center gap-2 text-pink-300 font-bold">
                  <NotebookPen className="w-4 h-4" />
                  <span>Diario de Lectura VIP (Journal)</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Lleva tu diario por categorías personalizadas con registro manual, portadas y lomos a color. (Gratis: bloqueado).
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-amber-500/20 space-y-1">
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <BookOpen className="w-4 h-4" />
                  <span>Panel Leído · Leyendo · Por Leer</span>
                </div>
                <p className="text-[11px] text-white/70">
                  Añade y organiza tus libros terminados, en curso y por leer desde las portadas. (Gratis: bloqueado).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Solo PayPal Checkout Form & Support (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-b from-[#1c162b] to-[#100d1a] border-2 border-amber-400/50 rounded-3xl p-5 sm:p-6 shadow-[0_0_40px_rgba(251,191,36,0.15)] space-y-4">
            {/* Price Box */}
            <div className="text-center pb-3 border-b border-white/10 space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-extrabold tracking-wide">
                🎁 ¡3 días gratis en PayPal o pago directo en Bs.!
              </span>
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest block">
                Suscripción Mensual
              </span>
              <div className="flex items-baseline justify-center gap-1.5">
                <span className="text-xs text-white/70">Solo</span>
                <span className="text-3xl font-extrabold text-white">$2.00</span>
                <span className="text-xs font-semibold text-amber-300">USD / mes</span>
              </div>
              <span className="text-[11px] text-white/70 block">
                PayPal Internacional • Pago Móvil Banesco (Venezuela)
              </span>
            </div>

            {/* Success Message Banner */}
            {successMessage && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-xs text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <span>{successMessage}</span>
                  {approvedPayPalSubId && !isVip && (
                    <div>
                      <button
                        type="button"
                        disabled={isSyncingZoho}
                        onClick={() => void syncPayPalCodeWithZoho(approvedPayPalSubId)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/40 text-[10px] font-bold text-white transition cursor-pointer disabled:opacity-50"
                      >
                        {isSyncingZoho ? 'Enviando por Zoho Mail...' : 'Reenviar código por Zoho Mail'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Error Message Banner */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200">
                {errorMessage}
              </div>
            )}

            {/* Checkout & Code Activation (only when not VIP) */}
            {!isVip ? (
              <>
                {/* PayPal & Pago Móvil Subscription Form */}
                <form onSubmit={handlePayPalSubmit} className="space-y-4">
                  {/* Method Selector Tabs */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-black/60 border border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethodTab('paypal');
                        setErrorMessage(null);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        paymentMethodTab === 'paypal'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-[var(--text-muted)] hover:text-white'
                      }`}
                    >
                      <span>🅿️</span>
                      <span>PayPal (3d gratis)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethodTab('pago_movil');
                        setErrorMessage(null);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        paymentMethodTab === 'pago_movil'
                          ? 'bg-emerald-500 text-black shadow-md'
                          : 'text-[var(--text-muted)] hover:text-white'
                      }`}
                    >
                      <span>🇻🇪</span>
                      <span>Pago Móvil</span>
                    </button>
                  </div>

                  {paymentMethodTab === 'paypal' && (
                    <div className="bg-black/40 border border-white/10 rounded-xl p-3 space-y-2">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        🔒 Pago directo y seguro en PayPal: la aplicación no te solicita datos bancarios.
                      </p>
                      <div className="space-y-1">
                        <label className="block text-[10px] text-blue-200 font-semibold">
                          Correo electrónico * (obligatorio — Supabase te enviará el código VIP aquí):
                        </label>
                        <input
                          ref={payPalEmailInputRef}
                          type="email"
                          required
                          autoComplete="email"
                          value={payPalDeliveryEmail}
                          onChange={(e) => handleDeliveryEmailChange(e.target.value)}
                          placeholder="tucorreo@ejemplo.com"
                          className={`w-full bg-black/70 border rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none placeholder-white/30 ${
                            emailMissingError
                              ? 'border-red-400 ring-1 ring-red-400/60 focus:border-red-400'
                              : 'border-blue-400/40 focus:border-blue-400'
                          }`}
                        />
                        <p className={`text-[10px] ${emailMissingError ? 'text-red-300 font-semibold' : 'text-blue-200/75'}`}>
                          {emailMissingError
                            ? 'Ingresa un correo válido antes de continuar para recibir tu código automáticamente.'
                            : 'Obligatorio: al completarse el pago, Supabase enviará tu código VIP directamente a este correo.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 2 CASILLAS SEPARADAS OBLIGATORIAS */}
                  <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 space-y-2.5 text-[11px]">
                    <h5 className="font-bold text-xs text-amber-300 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Casillas de Consentimiento Obligatorias:</span>
                    </h5>

                    {/* Casilla 1 */}
                    <label className="flex items-start gap-2.5 cursor-pointer text-white/90 hover:text-white transition">
                      <input
                        type="checkbox"
                        checked={acceptTermsAndRefund}
                        onChange={(e) => setAcceptTermsAndRefund(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-gray-600 text-amber-500 focus:ring-amber-400 bg-black/80 shrink-0 cursor-pointer accent-amber-400"
                      />
                      <span className="leading-snug text-[11px]">
                        <strong>Casilla 1:</strong> Acepto los{' '}
                        <button
                          type="button"
                          onClick={() => onOpenLegalModal('terms')}
                          className="text-pink-300 underline font-semibold hover:text-white"
                        >
                          Términos y Condiciones
                        </button>
                        {' '}y la{' '}
                        <button
                          type="button"
                          onClick={() => onOpenLegalModal('refund')}
                          className="text-amber-300 underline font-semibold hover:text-white"
                        >
                          Política de Reembolso
                        </button>
                        . Entiendo que al ser acceso digital inmediato no aplican devoluciones por cambio de opinión (salvo error técnico o cobro duplicado) y puedo cancelar la renovación en PayPal en cualquier momento.
                      </span>
                    </label>

                    {/* Casilla 2 */}
                    <label className="flex items-start gap-2.5 cursor-pointer text-white/90 hover:text-white transition pt-1 border-t border-white/5">
                      <input
                        type="checkbox"
                        checked={acceptPrivacy}
                        onChange={(e) => setAcceptPrivacy(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-gray-600 text-amber-500 focus:ring-amber-400 bg-black/80 shrink-0 cursor-pointer accent-amber-400"
                      />
                      <span className="leading-snug text-[11px]">
                        <strong>Casilla 2:</strong> Acepto la{' '}
                        <button
                          type="button"
                          onClick={() => onOpenLegalModal('privacy')}
                          className="text-pink-300 underline font-semibold hover:text-white"
                        >
                          Política de Privacidad
                        </button>
                        {' '}y autorizo el tratamiento de los datos mínimos necesarios para verificar mi pago por PayPal o Pago Móvil y activar mi acceso VIP.
                      </span>
                    </label>
                  </div>

                  {/* PAGO SEGÚN MÉTODO SELECCIONADO */}
                  {paymentMethodTab === 'paypal' ? (
                    <div className="pt-1">
                      <PayPalSubscriptionButton 
                        userEmail={payPalDeliveryEmail.trim()}
                        emailValid={isValidVipEmail(payPalDeliveryEmail)}
                        onEmailRequired={() => {
                          setEmailMissingError(true);
                          setErrorMessage('Debes ingresar un correo electrónico válido arriba antes de pagar para que Supabase te envíe tu código VIP directamente.');
                          payPalEmailInputRef.current?.focus();
                          payPalEmailInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        consentAccepted={acceptTermsAndRefund && acceptPrivacy}
                        onConsentRequired={() => {
                          setErrorMessage('Debes marcar ambas casillas de consentimiento legal arriba antes de continuar con PayPal.');
                        }}
                        onSuccess={handlePayPalApprove}
                        onError={() => setErrorMessage('La ventana emergente de PayPal fue bloqueada por el navegador. Pulsa el botón azul «Iniciar 3 días gratis con PayPal» arriba para completar la suscripción.')}
                        onCheckoutClick={() => {
                          const cleanEmail = payPalDeliveryEmail.trim();
                          savePendingVipEmail(cleanEmail);
                          vipManager.saveConsentLog({
                            consentType: 'vip_checkout_paypal',
                            termsAccepted: acceptTermsAndRefund,
                            privacyAccepted: acceptPrivacy,
                            refundPolicyAccepted: acceptTermsAndRefund,
                            email: cleanEmail || undefined
                          });
                        }}
                      />
                    </div>
                  ) : (
                    <PagoMovilPanel
                      acceptTermsAndRefund={acceptTermsAndRefund}
                      acceptPrivacy={acceptPrivacy}
                      userEmail={payPalDeliveryEmail}
                      onUserEmailChange={handleDeliveryEmailChange}
                      onValidateConsent={() => {
                        if (!acceptTermsAndRefund || !acceptPrivacy) {
                          setErrorMessage('Debes marcar ambas casillas legales arriba antes de reportar tu Pago Móvil.');
                          return false;
                        }
                        setErrorMessage(null);
                        return true;
                      }}
                    />
                  )}
                </form>

                {/* SECCIÓN OBLIGATORIA: INSERTAR CÓDIGO DE ACTIVACIÓN VIP */}
                <div className="pt-3 border-t border-amber-400/30 space-y-2.5 bg-gradient-to-br from-amber-950/40 via-black/80 to-black/90 p-4 rounded-2xl border border-amber-400/40 shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-amber-400/20 text-amber-300">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-amber-300">
                          Insertar Código de Activación VIP
                        </h5>
                        <p className="text-[10px] text-amber-200/80">
                          Solo se activa el VIP cuando el código sea insertado por el usuario
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-bold border border-amber-400/30">
                      Activación
                    </span>
                  </div>

                  <p className="text-[11px] text-white/80 leading-relaxed">
                    Por políticas de seguridad, el acceso a la membresía VIP se activa única y exclusivamente cuando ingresas tu código de activación. Tras completar tu pago, Supabase enviará tu código directamente al correo que ingresaste arriba. Si necesitas soporte manual, contáctanos en{' '}
                    <a
                      href="mailto:nekolover.online@nekolover.online"
                      className="text-amber-300 underline font-mono font-bold hover:text-white"
                    >
                      nekolover.online@nekolover.online
                    </a>.
                  </p>

                  {codeErrorMessage && (
                    <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-500/60 text-xs text-red-200 leading-snug">
                      {codeErrorMessage}
                    </div>
                  )}

                  <form onSubmit={handleActivateManualCode} className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Ingresa tu código de activación VIP"
                      value={manualCode}
                      onChange={(e) => {
                        setManualCode(e.target.value);
                        if (codeErrorMessage) setCodeErrorMessage(null);
                      }}
                      className="flex-1 bg-black/90 border border-amber-400/50 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:border-amber-400 focus:outline-none placeholder-white/30"
                    />
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 disabled:opacity-50 text-black text-xs font-extrabold rounded-xl shadow-[0_2px_12px_rgba(245,158,11,0.4)] active:scale-95 transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5 fill-black" />
                      <span>{isProcessing ? 'Verificando en Supabase...' : 'Activar Membresía VIP'}</span>
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 text-center space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Suscripción Activa en Este Dispositivo</span>
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  Método: <strong>{subscription.paymentMethod}</strong>
                  {subscription.expiresAt && (
                    <>
                      <br />
                      Válido hasta:{' '}
                      <strong>
                        {new Date(subscription.expiresAt).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </strong>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-black font-bold text-xs shadow-md hover:brightness-110 transition cursor-pointer"
                >
                  Volver a mi Biblioteca ✨
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VERBATIM POLÍTICA DE CANCELACIÓN Y REEMBOLSO (REQUERIDA) */}
      <div className="bg-[var(--card-bg)] border border-amber-400/40 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <span className="text-2xl">💸</span>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-amber-300">
              Política de Cancelación y Reembolso
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Condiciones de venta digital y procedimiento transparente de cancelación
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          {/* 1. Política de Bienes Digitales */}
          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-400/30 space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <span>1.</span> Naturaleza Digital y Reembolsos
            </h4>
            <p className="text-[11px] text-white/80 leading-relaxed">
              Debido al desbloqueo digital inmediato del acceso Premium, por regla general <strong>no se realizan reembolsos por cambio de opinión ni prorrateos</strong> por periodos ya iniciados, respetando siempre los derechos irrenunciables del consumidor aplicables por ley.
            </p>
          </div>

          {/* 2. Cancelación de la Suscripción */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
              <span>2.</span> Cancelación (PayPal y Pago Móvil)
            </h4>
            <p className="text-[11px] text-white/80 leading-relaxed mb-1">
              Puedes controlar tu membresía en todo momento:
            </p>
            <ul className="list-disc list-inside space-y-1 text-[10px] text-white/70 pl-0.5">
              <li>
                <strong>PayPal (3 días gratis):</strong> Cancela directamente en{' '}
                <a
                  href="https://www.paypal.com/myaccount/autopay/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 underline hover:text-white"
                >
                  PayPal Autopay ↗
                </a>{' '}
                antes de los 3 días para no recibir cargos, o después para detener la siguiente renovación.
              </li>
              <li><strong>Pago Móvil (30 días):</strong> Pago manual único en Bs. (tasa BCV), sin cobros automáticos ni renovación forzada.</li>
            </ul>
          </div>

          {/* 3. Excepciones de Soporte */}
          <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-400/30 space-y-1.5">
            <h4 className="font-bold text-blue-300 flex items-center gap-1.5">
              <span>3.</span> Fallos Técnicos o Cobros Duplicados
            </h4>
            <p className="text-[11px] text-white/80 leading-relaxed">
              Si pagaste por PayPal o Pago Móvil y ocurrió un <strong>fallo de entrega del código o cobro duplicado</strong>, escríbenos en un plazo de 14 días a{' '}
              <a
                href="mailto:nekolover.online@nekolover.online"
                className="text-amber-300 underline font-mono font-bold hover:text-white"
              >
                nekolover.online@nekolover.online
              </a>{' '}
              o por WhatsApp (+58 412-8432704) con tu comprobante para activar manualmente tu acceso o reembolsar el cargo duplicado/no entregado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
