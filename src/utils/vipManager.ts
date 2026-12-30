import { verificarCodigo, revalidarCodigoSilencioso, registrarConsentimientoEnSupabase, getOrCreateDeviceId } from './supabase';
import { safeJsonParse } from './sanitizeHtml';

export interface VipSubscriptionData {
  isVip: boolean;
  subscribedAt: number | null;
  expiresAt: number | null;
  planName: string;
  paymentMethod: string;
  email?: string;
  autoRenew: boolean;
  activationCode?: string;
  integrityTag?: string;
  cryptoTag?: string;
}

export interface ConsentLogRecord {
  id: string;
  timestamp: number;
  formattedDate: string;
  isoDate: string;
  legalVersion: string;
  consentType: 'cookie_banner' | 'vip_checkout_paypal' | 'vip_checkout_pago_movil';
  termsAccepted: boolean;
  privacyAccepted: boolean;
  refundPolicyAccepted: boolean;
  cookiePreference?: 'all' | 'essential';
  codigo?: string;
  email?: string;
  userAgent?: string;
}

export const LEGAL_VERSION = '1.2.0';
export const LEGAL_UPDATED_AT = '29 de diciembre de 2026';

const STORAGE_KEY = 'nl_vip_subscription';
const LEGACY_PREMIUM_KEY = 'usuario_premium';
const CONSENT_LOGS_KEY = 'nl_legal_consent_logs';
const COOKIE_CONSENT_KEY = 'consentimiento_privacidad';
const COOKIE_PREFERENCE_KEY = 'consentimiento_privacidad_modo';
const RATE_LIMIT_KEY = 'nl_vip_rl';
const INTEGRITY_SALT = 'NL-VIP-CORE-2026-DARK-REBORN';
const MAX_CODE_ATTEMPTS = 5;
const BASE_LOCKOUT_MS = 60_000;

// Pase especial de fin de año: VIP abierto gratis para TODOS hasta el 31 de diciembre de 2026.
// Al finalizar el 31 de diciembre (2027-01-01 04:00 UTC / 00:00 VET), cada usuario vuelve automáticamente a su estado original.
export const VIP_PROMO_START_MS = Date.parse('2026-12-25T15:00:00Z');
export const VIP_PROMO_END_MS = Date.parse('2027-01-01T04:00:00Z');

const FREE_PLAN_DATA: VipSubscriptionData = {
  isVip: false,
  subscribedAt: null,
  expiresAt: null,
  planName: 'Plan Gratuito',
  paymentMethod: 'Ninguno',
  autoRenew: false
};

function buildIntegrityPayload(sub: {
  isVip: boolean;
  subscribedAt: number | null;
  expiresAt: number | null;
  paymentMethod: string;
  activationCode?: string;
}): string {
  const origin = typeof window !== 'undefined' && window.location ? window.location.origin : 'neko-local';
  return [
    INTEGRITY_SALT,
    origin,
    getOrCreateDeviceId(),
    sub.isVip ? '1' : '0',
    String(sub.subscribedAt ?? 0),
    String(sub.expiresAt ?? 0),
    sub.paymentMethod || '',
    (sub.activationCode || '').toUpperCase()
  ].join('|');
}

function computeVipIntegrityTag(sub: {
  isVip: boolean;
  subscribedAt: number | null;
  expiresAt: number | null;
  paymentMethod: string;
  activationCode?: string;
}): string {
  const payload = buildIntegrityPayload(sub);

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (ch + i) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(36)}-${h2.toString(36)}`;
}

async function computeVipCryptoTag(sub: {
  isVip: boolean;
  subscribedAt: number | null;
  expiresAt: number | null;
  paymentMethod: string;
  activationCode?: string;
}): Promise<string | undefined> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle || typeof TextEncoder === 'undefined') {
      return undefined;
    }
    const payload = buildIntegrityPayload(sub);
    const bytes = new TextEncoder().encode(payload);
    const hashBuf = await crypto.subtle.digest('SHA-256', bytes);
    const arr = Array.from(new Uint8Array(hashBuf));
    return arr.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return undefined;
  }
}

function isValidVipObject(val: unknown): val is VipSubscriptionData {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.isVip === 'boolean' &&
    typeof obj.planName === 'string' &&
    typeof obj.paymentMethod === 'string'
  );
}

class VipManager {
  private listeners: Set<(isVip: boolean) => void> = new Set();
  private approvedPayPalIds: Set<string> = new Set();
  private memorySubscription: VipSubscriptionData | null = null;
  private failedAttempts = 0;
  private lockoutUntil = 0;
  private promoExpiryTimer: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      // Cargar estado de bloqueo temporal contra fuerza bruta si existe
      try {
        const rawRl = localStorage.getItem(RATE_LIMIT_KEY);
        const parsedRl = safeJsonParse<{ attempts?: number; until?: number } | null>(rawRl, null);
        if (parsedRl && typeof parsedRl.attempts === 'number' && typeof parsedRl.until === 'number') {
          this.failedAttempts = Math.max(0, parsedRl.attempts);
          this.lockoutUntil = Math.max(0, parsedRl.until);
        }
      } catch {}

      // Siempre recalcular desde el estado verificado e ignorar cualquier payload arbitrario del evento
      window.addEventListener('vip_status_changed', () => {
        this.notify(this.isVip());
      });
      window.addEventListener('storage', (e: StorageEvent) => {
        if (e.key === LEGACY_PREMIUM_KEY || e.key === STORAGE_KEY) {
          if (e.key === LEGACY_PREMIUM_KEY && localStorage.getItem(LEGACY_PREMIUM_KEY)) {
            localStorage.removeItem(LEGACY_PREMIUM_KEY);
          }
          this.notify(this.isVip());
        }
      });

      this.schedulePromoBoundaryTimer();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.notify(this.isVip());
          this.schedulePromoBoundaryTimer();
        }
      });
    }
  }

  private schedulePromoBoundaryTimer(): void {
    if (typeof window === 'undefined') return;
    if (this.promoExpiryTimer !== null) {
      window.clearTimeout(this.promoExpiryTimer);
      this.promoExpiryTimer = null;
    }
    const remainingMs = this.getGlobalVipPromoRemainingMs();
    if (remainingMs > 0) {
      const waitMs = Math.min(remainingMs + 250, 2_147_483_647);
      this.promoExpiryTimer = window.setTimeout(() => {
        this.promoExpiryTimer = null;
        if (this.getGlobalVipPromoRemainingMs() > 0) {
          this.schedulePromoBoundaryTimer();
        } else {
          this.notify(this.isVip());
        }
      }, waitMs);
    }
  }

  public getSubscription(): VipSubscriptionData {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        if (this.memorySubscription?.isVip) {
          return this.memorySubscription;
        }
        // Rechazar flag suelto usuario_premium='true' sin registro íntegro
        if (localStorage.getItem(LEGACY_PREMIUM_KEY) === 'true') {
          localStorage.removeItem(LEGACY_PREMIUM_KEY);
        }
        return { ...FREE_PLAN_DATA };
      }

      const data = safeJsonParse<VipSubscriptionData | null>(saved, null, isValidVipObject);
      if (!data) {
        return { ...FREE_PLAN_DATA };
      }

      if (!data.isVip) {
        return { ...FREE_PLAN_DATA };
      }

      // Verificar fechas coherentes (no expirada, no creada en el futuro ni manipulada > 395 días)
      const now = Date.now();
      const maxFutureMs = 395 * 24 * 60 * 60 * 1000;
      if (
        !data.subscribedAt ||
        typeof data.subscribedAt !== 'number' ||
        data.subscribedAt > now + 60_000 ||
        !data.expiresAt ||
        typeof data.expiresAt !== 'number' ||
        data.expiresAt <= data.subscribedAt ||
        now > data.expiresAt ||
        data.expiresAt - now > maxFutureMs
      ) {
        localStorage.removeItem(LEGACY_PREMIUM_KEY);
        return { ...FREE_PLAN_DATA };
      }

      if (!data.activationCode || !/^[A-Za-z0-9._:/+#-]{4,64}$/.test(data.activationCode)) {
        localStorage.removeItem(LEGACY_PREMIUM_KEY);
        return { ...FREE_PLAN_DATA };
      }

      // Verificar etiqueta de integridad para evitar alteración trivial en localStorage
      const expectedTag = computeVipIntegrityTag({
        isVip: data.isVip,
        subscribedAt: data.subscribedAt,
        expiresAt: data.expiresAt,
        paymentMethod: data.paymentMethod,
        activationCode: data.activationCode
      });

      if (!data.integrityTag || data.integrityTag !== expectedTag) {
        localStorage.removeItem(LEGACY_PREMIUM_KEY);
        return { ...FREE_PLAN_DATA };
      }

      return data;
    } catch (e) {
      console.warn('Error reading VIP status:', e);
    }

    return { ...FREE_PLAN_DATA };
  }

  public isGlobalVipPromoActive(now: number = Date.now()): boolean {
    return now >= VIP_PROMO_START_MS && now < VIP_PROMO_END_MS;
  }

  public getGlobalVipPromoRemainingMs(now: number = Date.now()): number {
    return this.isGlobalVipPromoActive(now) ? Math.max(0, VIP_PROMO_END_MS - now) : 0;
  }

  public isRealVip(): boolean {
    return this.getSubscription().isVip;
  }

  public isVip(): boolean {
    return this.getSubscription().isVip || this.isGlobalVipPromoActive();
  }

  // Registrar en memoria únicamente un ID de suscripción recién aprobado por el SDK oficial de PayPal
  public registerApprovedPayPalId(subscriptionId: string): void {
    const clean = subscriptionId?.trim().toUpperCase();
    if (clean && clean.length >= 6 && clean.length <= 64) {
      this.approvedPayPalIds.add(clean);
    }
  }

  // Solo activar el VIP cuando el código sea insertado por el usuario y validado
  public subscribe(_paymentMethod: string = 'PayPal', _email?: string): VipSubscriptionData {
    return this.getSubscription();
  }

  private persistVerifiedSubscription(subInput: Omit<VipSubscriptionData, 'integrityTag' | 'cryptoTag'>): VipSubscriptionData {
    const integrityTag = computeVipIntegrityTag({
      isVip: subInput.isVip,
      subscribedAt: subInput.subscribedAt,
      expiresAt: subInput.expiresAt,
      paymentMethod: subInput.paymentMethod,
      activationCode: subInput.activationCode
    });

    const signedData: VipSubscriptionData = {
      ...subInput,
      integrityTag
    };

    this.memorySubscription = signedData;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(signedData));
      localStorage.removeItem(LEGACY_PREMIUM_KEY);
    } catch (e) {
      console.warn('No se pudo persistir VIP en localStorage, manteniendo sesión en memoria:', e);
    }

    // Calcular y adjuntar sello criptográfico SHA-256 de forma asíncrona
    void computeVipCryptoTag({
      isVip: subInput.isVip,
      subscribedAt: subInput.subscribedAt,
      expiresAt: subInput.expiresAt,
      paymentMethod: subInput.paymentMethod,
      activationCode: subInput.activationCode
    }).then((cryptoTag) => {
      if (!cryptoTag) return;
      if (this.memorySubscription?.integrityTag === integrityTag) {
        const hardened = { ...signedData, cryptoTag };
        this.memorySubscription = hardened;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(hardened));
        } catch {}
      }
    });

    this.notify(true);
    return signedData;
  }

  private recordFailedAttempt(): void {
    this.failedAttempts += 1;
    if (this.failedAttempts >= MAX_CODE_ATTEMPTS) {
      const multiplier = Math.min(4, Math.max(1, this.failedAttempts - MAX_CODE_ATTEMPTS + 1));
      this.lockoutUntil = Date.now() + BASE_LOCKOUT_MS * multiplier;
    }
    try {
      localStorage.setItem(
        RATE_LIMIT_KEY,
        JSON.stringify({ attempts: this.failedAttempts, until: this.lockoutUntil })
      );
    } catch {}
  }

  private resetFailedAttempts(): void {
    this.failedAttempts = 0;
    this.lockoutUntil = 0;
    try {
      localStorage.removeItem(RATE_LIMIT_KEY);
    } catch {}
  }

  /**
   * Revalidación silenciosa al arrancar para revocar códigos alterados o desactivados en Supabase.
   */
  public async revalidateWithServer(): Promise<void> {
    const current = this.getSubscription();
    if (!current.isVip || !current.activationCode) return;

    // Verificar firma SHA-256 si está presente en el registro guardado
    if (current.cryptoTag) {
      const expectedCrypto = await computeVipCryptoTag({
        isVip: current.isVip,
        subscribedAt: current.subscribedAt,
        expiresAt: current.expiresAt,
        paymentMethod: current.paymentMethod,
        activationCode: current.activationCode
      });
      if (expectedCrypto && current.cryptoTag !== expectedCrypto) {
        this.cancel();
        return;
      }
    }

    // Si proviene de aprobación directa de PayPal en esta sesión hace < 24h, mantener gracia temporal mientras sincroniza
    if (
      current.paymentMethod.startsWith('Código Activación') &&
      this.approvedPayPalIds.has(current.activationCode.toUpperCase()) &&
      current.subscribedAt &&
      Date.now() - current.subscribedAt < 24 * 60 * 60 * 1000
    ) {
      return;
    }

    const status = await revalidarCodigoSilencioso(current.activationCode);
    if (status === 'invalid') {
      this.cancel();
    }
  }

  /**
   * Validación asíncrona de código de activación:
   * Consulta en tiempo real la base de datos de Supabase mediante RPC/REST con límite anti-fuerza bruta.
   */
  public async activateWithCodeAsync(code: string, email?: string): Promise<{ success: boolean; message: string; sub?: VipSubscriptionData }> {
    const now = Date.now();
    if (this.lockoutUntil > now) {
      const waitSec = Math.max(1, Math.ceil((this.lockoutUntil - now) / 1000));
      return {
        success: false,
        message: `Demasiados intentos fallidos. Por seguridad, espera ${waitSec} segundos antes de intentar otro código.`
      };
    }

    const cleanCode = code.replace(/\s+/g, '').trim();
    if (!cleanCode) {
      return { 
        success: false, 
        message: 'Por favor, introduce el código de activación en la casilla.' 
      };
    }

    if (cleanCode.length < 4 || cleanCode.length > 64) {
      return {
        success: false,
        message: 'El código de activación debe tener entre 4 y 64 caracteres.'
      };
    }

    try {
      const supRes = await verificarCodigo(cleanCode);
      if (supRes.success) {
        this.resetFailedAttempts();
        const matchedCode = supRes.matchedCode || cleanCode;
        const tsNow = Date.now();
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;
        const maxFutureMs = 395 * 24 * 60 * 60 * 1000;
        const resolvedExpiresAt =
          supRes.expiresAt && supRes.expiresAt > tsNow
            ? Math.min(supRes.expiresAt, tsNow + maxFutureMs)
            : tsNow + thirtyDays;
        const subData = this.persistVerifiedSubscription({
          isVip: true,
          subscribedAt: tsNow,
          expiresAt: resolvedExpiresAt,
          planName: 'Suscripción Mensual VIP ($2 USD/mes)',
          paymentMethod: `Supabase [${matchedCode}]`,
          autoRenew: true,
          activationCode: matchedCode
        });

        this.saveConsentLog({
          consentType: 'vip_checkout_paypal',
          termsAccepted: true,
          privacyAccepted: true,
          refundPolicyAccepted: true,
          codigo: matchedCode
        });

        return {
          success: true,
          message: supRes.message,
          sub: subData
        };
      }

      // Si acaba de completar el pago oficial de PayPal en esta sesión, permitir su ID aprobado
      if (this.approvedPayPalIds.has(cleanCode.toUpperCase())) {
        this.resetFailedAttempts();
        return this.activateWithCode(cleanCode, email);
      }

      this.recordFailedAttempt();
      return {
        success: false,
        message: supRes.message || 'El código ingresado no es válido o no se encuentra activo.'
      };
    } catch (e) {
      console.warn('Error consultando Supabase:', e);
      if (this.approvedPayPalIds.has(cleanCode.toUpperCase())) {
        this.resetFailedAttempts();
        return this.activateWithCode(cleanCode, email);
      }
      return {
        success: false,
        message: 'No se pudo conectar con Supabase para verificar tu código. Intenta de nuevo.'
      };
    }
  }

  public activateWithCode(code: string, email?: string): { success: boolean; message: string; sub?: VipSubscriptionData } {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { 
        success: false, 
        message: 'Por favor, introduce el código de activación en la casilla.' 
      };
    }

    // Únicamente permite activación directa si corresponde a un pago recién aprobado por PayPal en esta sesión
    if (!this.approvedPayPalIds.has(cleanCode)) {
      return {
        success: false,
        message: 'Código de activación no verificado en Supabase. Revisa tu código o contacta a soporte en nekolover.online@nekolover.online.'
      };
    }

    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    const subData = this.persistVerifiedSubscription({
      isVip: true,
      subscribedAt: now,
      expiresAt: now + thirtyDays,
      planName: 'Suscripción Mensual VIP ($2 USD/mes)',
      paymentMethod: `Código Activación (${cleanCode})`,
      email: email?.trim() || undefined,
      autoRenew: false,
      activationCode: cleanCode
    });

    this.saveConsentLog({
      consentType: 'vip_checkout_paypal',
      termsAccepted: true,
      privacyAccepted: true,
      refundPolicyAccepted: true,
      email: email?.trim()
    });

    return {
      success: true,
      message: `¡Código [${cleanCode}] verificado con éxito! Membresía VIP ($2 USD/mes) activada correctamente.`,
      sub: subData
    };
  }

  public cancel(): void {
    this.memorySubscription = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...FREE_PLAN_DATA }));
      localStorage.removeItem(LEGACY_PREMIUM_KEY);
    } catch {}
    this.notify(this.isVip());
  }

  public onVipChange(listener: (isVip: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(isVip: boolean) {
    this.listeners.forEach((l) => {
      try {
        l(isVip);
      } catch (e) {
        console.error(e);
      }
    });
  }

  // Legal Consent Audit Trail
  public getConsentLogs(): ConsentLogRecord[] {
    const raw = localStorage.getItem(CONSENT_LOGS_KEY);
    return safeJsonParse<ConsentLogRecord[]>(
      raw,
      [],
      (val): val is ConsentLogRecord[] => Array.isArray(val)
    );
  }

  public getLatestConsent(): ConsentLogRecord | null {
    const logs = this.getConsentLogs();
    return logs.length > 0 ? logs[0] : null;
  }

  public saveConsentLog(record: Omit<ConsentLogRecord, 'id' | 'timestamp' | 'formattedDate' | 'isoDate' | 'legalVersion'>): ConsentLogRecord {
    const now = new Date();
    const fullRecord: ConsentLogRecord = {
      id: 'consent_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: now.getTime(),
      formattedDate: now.toLocaleString(),
      isoDate: now.toISOString(),
      legalVersion: LEGAL_VERSION,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
      ...record
    };

    try {
      const logs = this.getConsentLogs();
      logs.unshift(fullRecord);
      localStorage.setItem(CONSENT_LOGS_KEY, JSON.stringify(logs.slice(0, 50)));
      localStorage.setItem(COOKIE_CONSENT_KEY, 'true');
    } catch (e) {
      console.warn('Error writing consent log:', e);
    }

    // Enviar respaldo asíncrono a la tabla "consentimientos" en Supabase
    void registrarConsentimientoEnSupabase({
      consent_id: fullRecord.id,
      consent_type: fullRecord.consentType,
      terms_accepted: fullRecord.termsAccepted,
      privacy_accepted: fullRecord.privacyAccepted,
      refund_policy_accepted: fullRecord.refundPolicyAccepted,
      legal_version: fullRecord.legalVersion,
      accepted_at: fullRecord.isoDate,
      user_agent: fullRecord.userAgent,
      codigo_activacion: fullRecord.codigo
    });

    return fullRecord;
  }

  public hasAcceptedCookieConsent(): boolean {
    return localStorage.getItem(COOKIE_CONSENT_KEY) === 'true';
  }

  public getCookiePreference(): 'all' | 'essential' | null {
    const val = localStorage.getItem(COOKIE_PREFERENCE_KEY);
    if (val === 'all' || val === 'essential') return val;
    return this.hasAcceptedCookieConsent() ? 'all' : null;
  }

  public acceptCookieConsent(mode: 'all' | 'essential' = 'all'): void {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'true');
    localStorage.setItem(COOKIE_PREFERENCE_KEY, mode);
    this.saveConsentLog({
      consentType: 'cookie_banner',
      termsAccepted: true,
      privacyAccepted: true,
      refundPolicyAccepted: true,
      cookiePreference: mode
    });
  }

  public resetCookieConsent(): void {
    try {
      localStorage.removeItem(COOKIE_CONSENT_KEY);
      localStorage.removeItem(COOKIE_PREFERENCE_KEY);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('nl:cookie-consent-reset'));
      }
    } catch (e) {
      console.warn('Error resetting cookie consent:', e);
    }
  }
}

export const vipManager = new VipManager();

// Feature limits for Free users
export const FREE_LIMITS = {
  MAX_FONTS: 4, // Solo las primeras 4 fuentes son gratuitas
  ONLY_CAT_STICKERS_FREE: true, // Únicamente los stickers de gatitos (😸😹😻😼😽🙀😿😾😺🐈‍⬛🐱🐾) son gratuitos
  MAX_NOTES: 3, // Solo 3 notas en el plan gratuito
  ALLOWED_HIGHLIGHT_COLORS: ['gold', 'gris'] as const, // Solo amarillo y gris son gratuitos; los demás requieren VIP
  CUSTOM_SHELF_IMAGE: false, // Subir foto personalizada de estantería requiere VIP
  MUSIC_PLAYER: false // Reproductor de música requiere VIP
};
