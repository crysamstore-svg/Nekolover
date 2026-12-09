// Supabase REST Integration for NekoLover Read
// Validación de código de suscripción Premium mediante Supabase REST API (GET fetch)

const DEFAULT_SUPABASE_URL = "https://jeplkoloixbkvgqwxkez.supabase.co/rest/v1/";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_7P6iF17OzgWWgWfbc3rg9Q_LXP_Gp1v";

const DEFAULT_SUPABASE_FUNCTIONS_URL = "https://jeplkoloixbkvgqwxkez.supabase.co/functions/v1/";

const resolveEnv = (
  key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY' | 'VITE_SUPABASE_FUNCTIONS_URL',
  fallback: string
): string => {
  try {
    const val = (import.meta as any)?.env?.[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  } catch {
    // Fallback outside Vite runtime
  }
  return fallback;
};

const normalizeSupabaseRestUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed || !/^https:\/\//i.test(trimmed)) return DEFAULT_SUPABASE_URL;
  if (/\/rest\/v1$/i.test(trimmed)) return `${trimmed}/`;
  return `${trimmed}/rest/v1/`;
};

const normalizeSupabaseFunctionsUrl = (rawFnUrl: string, restUrl: string): string => {
  const trimmed = rawFnUrl.trim().replace(/\/+$/, '');
  if (trimmed && /^https:\/\//i.test(trimmed)) {
    return /\/functions\/v1$/i.test(trimmed) ? `${trimmed}/` : `${trimmed}/functions/v1/`;
  }
  if (/\/rest\/v1\/?$/i.test(restUrl)) {
    return restUrl.replace(/\/rest\/v1\/?$/i, '/functions/v1/');
  }
  return DEFAULT_SUPABASE_FUNCTIONS_URL;
};

export const SUPABASE_URL = normalizeSupabaseRestUrl(resolveEnv('VITE_SUPABASE_URL', DEFAULT_SUPABASE_URL));
export const SUPABASE_FUNCTIONS_URL = normalizeSupabaseFunctionsUrl(
  resolveEnv('VITE_SUPABASE_FUNCTIONS_URL', ''),
  SUPABASE_URL
);
export const SUPABASE_ANON_KEY = resolveEnv('VITE_SUPABASE_ANON_KEY', DEFAULT_SUPABASE_ANON_KEY);

export interface SupabaseSuscripcion {
  id?: string | number;
  codigo?: string;
  codigo_activacion?: string;
  estado: string;
  expires_at?: string;
  created_at?: string;
}

export interface VerificarCodigoResult {
  success: boolean;
  message: string;
  matchedCode?: string;
  expiresAt?: number;
  data?: SupabaseSuscripcion;
}

const VALID_CODE_REGEX = /^[A-Za-z0-9._:/+#-]{4,64}$/;
const VALID_DEVICE_ID_REGEX = /^[A-Za-z0-9_-]{12,80}$/;
const VALID_EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s"]+@[^\s@<>()[\]\\,;:\s"]+\.[^\s@<>()[\]\\,;:\s"]{2,}$/;
const DEVICE_ID_STORAGE_KEY = 'nl_device_id';
export const PENDING_VIP_EMAIL_KEY = 'nl_pending_vip_email';
let memoryFallbackDeviceId: string | null = null;

export function isValidVipEmail(email: string): boolean {
  if (typeof email !== 'string') return false;
  const clean = email.trim();
  return clean.length > 0 && clean.length <= 120 && VALID_EMAIL_REGEX.test(clean);
}

export function getStoredPendingVipEmail(): string {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(PENDING_VIP_EMAIL_KEY);
      if (typeof saved === 'string' && saved.trim()) {
        return saved.trim().slice(0, 120);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return '';
}

export function savePendingVipEmail(email: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      const clean = typeof email === 'string' ? email.trim().slice(0, 120) : '';
      if (clean) {
        localStorage.setItem(PENDING_VIP_EMAIL_KEY, clean);
      } else {
        localStorage.removeItem(PENDING_VIP_EMAIL_KEY);
      }
    }
  } catch {
    // Ignore storage write errors
  }
}

/**
 * Obtiene o crea un identificador único persistente para este dispositivo/navegador
 * (usado para vincular cada código VIP a 1 solo dispositivo).
 */
export function getOrCreateDeviceId(): string {
  try {
    if (typeof localStorage !== 'undefined') {
      const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
      if (existing && VALID_DEVICE_ID_REGEX.test(existing)) {
        return existing;
      }
    }
  } catch {
    // Ignore storage access failures
  }

  if (memoryFallbackDeviceId) return memoryFallbackDeviceId;

  let generated = '';
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      generated = `nl_${crypto.randomUUID().replace(/-/g, '')}`;
    } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      generated = `nl_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
    }
  } catch {
    // Fallback below if crypto API unavailable
  }

  if (!generated || !VALID_DEVICE_ID_REGEX.test(generated)) {
    generated = `nl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }

  memoryFallbackDeviceId = generated;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    }
  } catch {
    // Ignore write failures
  }
  return generated;
}

function parseSupabaseExpiryMs(raw: unknown): number | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function sanitizeSuscripcionRecord(row: Record<string, any>): SupabaseSuscripcion {
  const rawExpiry =
    typeof row.expires_at === 'string'
      ? row.expires_at
      : typeof row.fecha_expiracion === 'string'
        ? row.fecha_expiracion
        : undefined;
  return {
    id: row.id,
    codigo: typeof row.codigo === 'string' ? row.codigo.trim() : undefined,
    codigo_activacion: typeof row.codigo_activacion === 'string' ? row.codigo_activacion.trim() : undefined,
    estado: String(row.estado ?? '').trim(),
    expires_at: rawExpiry,
    created_at: typeof row.created_at === 'string' ? row.created_at : undefined
  };
}

interface RpcRedeemOutcome {
  state: 'ok' | 'already_used' | 'inactive' | 'expired' | 'not_found' | 'rpc_unavailable' | 'server_error' | 'network_error';
  matchedCode?: string;
  expiresAt?: number;
}

async function callRedeemCodeRpc(code: string, deviceId: string, timeoutMs = 12000): Promise<RpcRedeemOutcome> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(`${SUPABASE_URL}rpc/canjear_codigo_vip`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      referrerPolicy: 'no-referrer',
      signal: controller?.signal,
      body: JSON.stringify({
        p_codigo: code,
        p_device_id: deviceId
      })
    });

    if (response.status === 404) {
      return { state: 'rpc_unavailable' };
    }

    if (!response.ok) {
      let errCode = '';
      try {
        const body = await response.json();
        errCode = String(body?.code ?? '');
      } catch {}
      if (errCode === 'PGRST202' || errCode === '42883') {
        return { state: 'rpc_unavailable' };
      }
      if (response.status !== 408 && response.status !== 429) {
        return { state: 'server_error' };
      }
      return { state: 'network_error' };
    }

    const data = await response.json();
    const result = Array.isArray(data) ? data[0] : data;
    if (!result || typeof result !== 'object') {
      return { state: 'network_error' };
    }

    if (result.ok === true) {
      const matched = typeof result.matched_code === 'string' ? result.matched_code.trim().toUpperCase() : code.toUpperCase();
      const expiresAt = parseSupabaseExpiryMs(result.expires_at ?? result.fecha_expiracion);
      if (expiresAt && expiresAt <= Date.now()) {
        return { state: 'expired', matchedCode: matched, expiresAt };
      }
      return { state: 'ok', matchedCode: matched, expiresAt };
    }

    const reason = String(result.reason ?? '').toLowerCase();
    if (reason === 'already_used') return { state: 'already_used' };
    if (reason === 'expired') return { state: 'expired' };
    if (reason === 'inactive') return { state: 'inactive' };
    return { state: 'not_found' };
  } catch {
    return { state: 'network_error' };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

/**
 * Función verificarCodigo(codigo):
 * Valida y vincula el código VIP a 1 único dispositivo mediante la función segura RPC
 * `canjear_codigo_vip` en Supabase (con respaldo temporal si aún no se ha creado la RPC).
 */
export async function verificarCodigo(codigo: string): Promise<VerificarCodigoResult> {
  if (!codigo || typeof codigo !== 'string' || !codigo.trim()) {
    return {
      success: false,
      message: 'Por favor introduce un código de activación en la casilla.'
    };
  }

  const cleanCode = codigo.replace(/\s+/g, '').trim();
  const upperCode = cleanCode.toUpperCase();

  if (cleanCode.length < 4 || cleanCode.length > 64) {
    return {
      success: false,
      message: 'El código de activación debe tener entre 4 y 64 caracteres.'
    };
  }

  if (!VALID_CODE_REGEX.test(cleanCode)) {
    return {
      success: false,
      message: 'El código contiene caracteres no permitidos.'
    };
  }

  const deviceId = getOrCreateDeviceId();
  let rpcResult = await callRedeemCodeRpc(upperCode, deviceId, 12000);
  if (rpcResult.state === 'not_found' && cleanCode !== upperCode) {
    const exactCaseResult = await callRedeemCodeRpc(cleanCode, deviceId, 12000);
    if (exactCaseResult.state !== 'not_found') {
      rpcResult = exactCaseResult;
    }
  }

  if (rpcResult.state === 'ok') {
    const matchedCode = rpcResult.matchedCode || cleanCode;
    return {
      success: true,
      message: `¡Código [${matchedCode}] verificado y vinculado a este dispositivo con éxito! Membresía VIP activada.`,
      matchedCode,
      expiresAt: rpcResult.expiresAt
    };
  }
  if (rpcResult.state === 'already_used') {
    return {
      success: false,
      message: 'Este código ya fue activado en otro dispositivo o navegador. Cada código VIP es válido para 1 solo dispositivo.'
    };
  }
  if (rpcResult.state === 'expired') {
    return {
      success: false,
      message: 'Este código VIP ya venció. Renueva tu suscripción para recibir un código activo.'
    };
  }
  if (rpcResult.state === 'inactive' || rpcResult.state === 'not_found') {
    return {
      success: false,
      message: 'El código ingresado no es válido o no se encuentra activo.'
    };
  }
  if (rpcResult.state === 'server_error') {
    return {
      success: false,
      message: 'Supabase devolvió un error interno al validar el código. Por favor intenta de nuevo en unos minutos o escribe a nekolover.online@nekolover.online.'
    };
  }
  if (rpcResult.state === 'network_error') {
    return {
      success: false,
      message: 'No se pudo conectar con Supabase para verificar tu código. Revisa tu internet e intenta de nuevo.'
    };
  }

  // Respaldo temporal si la función RPC `canjear_codigo_vip` aún no ha sido creada en Supabase
  const candidateCodes = cleanCode === upperCode ? [cleanCode] : [upperCode, cleanCode];
  const urlsToTry: string[] = [
    ...candidateCodes.map((c) => `${SUPABASE_URL}suscripciones?codigo=eq.${encodeURIComponent(c)}`),
    `${SUPABASE_URL}suscripciones?codigo_activacion=eq.${encodeURIComponent(upperCode)}`
  ];

  let foundRecord: SupabaseSuscripcion | null = null;
  let inactiveRecord: SupabaseSuscripcion | null = null;

  for (const url of urlsToTry) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Accept': 'application/json'
        },
        referrerPolicy: 'no-referrer',
        signal: controller?.signal
      });

      if (response.ok) {
        const data: Record<string, any>[] = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const matchingRows = data.filter((row) => {
            const rowCode = String(row?.codigo ?? row?.codigo_activacion ?? '').trim();
            return rowCode.toUpperCase() === upperCode;
          });

          const activeMatch = matchingRows.find((row) => {
            const est = String(row?.estado ?? '').trim().toLowerCase();
            return est === 'activo' || est === 'active';
          });
          if (activeMatch) {
            foundRecord = sanitizeSuscripcionRecord(activeMatch);
            break;
          } else if (!inactiveRecord && matchingRows.length > 0) {
            inactiveRecord = sanitizeSuscripcionRecord(matchingRows[0]);
          }
        }
      }
    } catch (e) {
      console.warn('Fallo en intento de consulta a Supabase:', e);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  if (foundRecord) {
    const matchedCode = String(foundRecord.codigo || foundRecord.codigo_activacion || upperCode).trim().toUpperCase();
    const fallbackExpiry = parseSupabaseExpiryMs(foundRecord.expires_at);
    if (fallbackExpiry && fallbackExpiry <= Date.now()) {
      return {
        success: false,
        message: 'Este código VIP ya venció. Renueva tu suscripción para recibir un código activo.'
      };
    }
    return {
      success: true,
      message: `¡Código [${matchedCode}] verificado en Supabase con éxito! Membresía VIP activada.`,
      matchedCode,
      expiresAt: fallbackExpiry,
      data: foundRecord
    };
  } else {
    return {
      success: false,
      message: 'El código ingresado no es válido o no se encuentra activo.'
    };
  }
}

/**
 * Revalidación silenciosa en segundo plano al iniciar la app.
 * Verifica tanto si el código sigue activo como si sigue perteneciendo a este dispositivo.
 */
export async function revalidarCodigoSilencioso(codigo: string): Promise<'active' | 'invalid' | 'network_error'> {
  const cleanCode = typeof codigo === 'string' ? codigo.replace(/\s+/g, '').trim() : '';
  if (!cleanCode || !VALID_CODE_REGEX.test(cleanCode)) {
    return 'invalid';
  }
  const upperCode = cleanCode.toUpperCase();
  const deviceId = getOrCreateDeviceId();

  let rpcResult = await callRedeemCodeRpc(upperCode, deviceId, 6000);
  if (rpcResult.state === 'not_found' && cleanCode !== upperCode) {
    const exactCaseResult = await callRedeemCodeRpc(cleanCode, deviceId, 6000);
    if (exactCaseResult.state !== 'not_found') {
      rpcResult = exactCaseResult;
    }
  }
  if (rpcResult.state === 'ok') return 'active';
  if (
    rpcResult.state === 'already_used' ||
    rpcResult.state === 'inactive' ||
    rpcResult.state === 'expired' ||
    rpcResult.state === 'not_found'
  ) {
    return 'invalid';
  }
  if (rpcResult.state === 'network_error' || rpcResult.state === 'server_error') {
    return 'network_error';
  }

  // Respaldo si RPC aún no existe en Supabase
  const urlsToTry: string[] = [
    `${SUPABASE_URL}suscripciones?codigo=eq.${encodeURIComponent(upperCode)}`,
    `${SUPABASE_URL}suscripciones?codigo_activacion=eq.${encodeURIComponent(upperCode)}`
  ];

  let sawSuccessfulResponse = false;
  let sawNetworkOrServerError = false;

  for (const url of urlsToTry) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 6000) : null;
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Accept': 'application/json'
        },
        referrerPolicy: 'no-referrer',
        signal: controller?.signal
      });

      if (response.ok) {
        sawSuccessfulResponse = true;
        const data: Record<string, any>[] = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const matchingRows = data.filter((row) => {
            const rowCode = String(row?.codigo ?? row?.codigo_activacion ?? '').trim();
            return rowCode.toUpperCase() === upperCode;
          });
          if (matchingRows.some((row) => {
            const est = String(row?.estado ?? '').trim().toLowerCase();
            if (est !== 'activo' && est !== 'active') return false;
            const expMs = parseSupabaseExpiryMs(row?.expires_at ?? row?.fecha_expiracion);
            return !expMs || expMs > Date.now();
          })) {
            return 'active';
          }
          if (matchingRows.length > 0) {
            return 'invalid';
          }
        }
      } else if (response.status >= 500) {
        sawNetworkOrServerError = true;
      }
    } catch {
      sawNetworkOrServerError = true;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  if (sawSuccessfulResponse && !sawNetworkOrServerError) {
    return 'invalid';
  }
  return 'network_error';
}

export interface ConsentimientoPayload {
  consent_id: string;
  consent_type: 'cookie_banner' | 'vip_checkout_paypal' | 'vip_checkout_pago_movil';
  terms_accepted: boolean;
  privacy_accepted: boolean;
  refund_policy_accepted: boolean;
  legal_version: string;
  accepted_at: string;
  user_agent?: string;
  codigo_activacion?: string;
}

/**
 * Envía el registro de consentimiento legal a la tabla "consentimientos" de Supabase (POST).
 * Si la tabla aún no existe o el dispositivo está sin conexión, falla silenciosamente sin afectar la app.
 */
export async function registrarConsentimientoEnSupabase(payload: ConsentimientoPayload): Promise<boolean> {
  try {
    const cleanPayload: ConsentimientoPayload = {
      consent_id: String(payload.consent_id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
      consent_type: payload.consent_type,
      terms_accepted: Boolean(payload.terms_accepted),
      privacy_accepted: Boolean(payload.privacy_accepted),
      refund_policy_accepted: Boolean(payload.refund_policy_accepted),
      legal_version: String(payload.legal_version || '1.1.0').slice(0, 24),
      accepted_at: String(payload.accepted_at || new Date().toISOString()).slice(0, 40),
      user_agent: typeof payload.user_agent === 'string' ? payload.user_agent.slice(0, 220) : undefined,
      codigo_activacion:
        typeof payload.codigo_activacion === 'string'
          ? payload.codigo_activacion.replace(/[^A-Za-z0-9._:/+#-]/g, '').slice(0, 64)
          : undefined
    };
    const response = await fetch(`${SUPABASE_URL}consentimientos`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(cleanPayload)
    });

    return response.ok;
  } catch (e) {
    console.warn('No se pudo sincronizar el consentimiento con Supabase:', e);
    return false;
  }
}

export interface PagoMovilReportePayload {
  referencia: string;
  bancoEmisor: string;
  telefonoEmisor: string;
  montoBs: string;
  contactoUsuario: string;
  tasaBcvReferencia?: number | null;
}

export interface PagoMovilReporteResult {
  success: boolean;
  savedToSupabase: boolean;
  reportId: string;
  message: string;
}

/**
 * Registra un reporte de Pago Móvil (Venezuela) en la tabla "pagos_moviles" de Supabase (POST)
 * para verificación manual del administrador sin requerir cuenta jurídica ni API bancaria.
 */
export async function registrarPagoMovilEnSupabase(
  payload: PagoMovilReportePayload
): Promise<PagoMovilReporteResult> {
  const cleanRef = payload.referencia.replace(/[^A-Za-z0-9-]/g, '').trim().slice(0, 32);
  const cleanBank = payload.bancoEmisor.trim().slice(0, 80);
  const cleanPhone = payload.telefonoEmisor.replace(/[^\d+\-\s]/g, '').trim().slice(0, 24);
  const cleanAmount = payload.montoBs.replace(/[^\d.,]/g, '').trim().slice(0, 24);
  const cleanContact = payload.contactoUsuario.trim().slice(0, 120);

  if (cleanRef.length < 4) {
    return {
      success: false,
      savedToSupabase: false,
      reportId: '',
      message: 'Introduce al menos los últimos 4 dígitos del número de referencia.'
    };
  }
  if (!cleanBank) {
    return {
      success: false,
      savedToSupabase: false,
      reportId: '',
      message: 'Selecciona el banco desde el cual realizaste el Pago Móvil.'
    };
  }
  if (cleanPhone.replace(/\D/g, '').length < 7) {
    return {
      success: false,
      savedToSupabase: false,
      reportId: '',
      message: 'Introduce un número de teléfono emisor válido.'
    };
  }
  if (!cleanContact || !VALID_EMAIL_REGEX.test(cleanContact)) {
    return {
      success: false,
      savedToSupabase: false,
      reportId: '',
      message: 'Debes ingresar un correo electrónico válido para que Supabase te envíe tu código VIP directamente.'
    };
  }

  const reportId = `PM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const safeBcvRate =
    typeof payload.tasaBcvReferencia === 'number' &&
    Number.isFinite(payload.tasaBcvReferencia) &&
    payload.tasaBcvReferencia > 1 &&
    payload.tasaBcvReferencia < 100000
      ? Number(payload.tasaBcvReferencia.toFixed(4))
      : null;

  const body = {
    reporte_id: reportId,
    referencia: cleanRef,
    banco_emisor: cleanBank,
    telefono_emisor: cleanPhone,
    monto_bs: cleanAmount || 'Tasa BCV del día ($2 USD)',
    monto_usd: 2.0,
    tasa_bcv: safeBcvRate,
    contacto_usuario: cleanContact,
    banco_destino: 'Banesco',
    estado: 'pendiente',
    created_at: new Date().toISOString()
  };

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;

  try {
    const response = await fetch(`${SUPABASE_URL}pagos_moviles`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      referrerPolicy: 'no-referrer',
      signal: controller?.signal,
      body: JSON.stringify(body)
    });

    if (response.ok) {
      return {
        success: true,
        savedToSupabase: true,
        reportId,
        message: `Reporte [${reportId}] guardado en Supabase correctamente. En cuanto se verifique el pago, Supabase enviará tu código VIP directamente a ${cleanContact}. También puedes enviarlo por WhatsApp para acelerar la validación.`
      };
    }

    return {
      success: true,
      savedToSupabase: false,
      reportId,
      message: `Comprobante [${reportId}] generado. Envíalo por WhatsApp con el botón verde para validar tu referencia y recibir tu código VIP.`
    };
  } catch (err) {
    console.warn('Error de red al conectar con Supabase Pago Móvil:', err);
    return {
      success: true,
      savedToSupabase: false,
      reportId,
      message: `Comprobante [${reportId}] listo (sin conexión con Supabase en este momento). Envíalo por WhatsApp para validar tu pago y recibir tu código VIP.`
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export interface ZohoSyncResult {
  success: boolean;
  emailSent: boolean;
  maskedEmail?: string | null;
  pendingSetup?: boolean;
  message: string;
}

const VALID_PAYPAL_SUB_REGEX = /^[A-Za-z0-9-]{6,64}$/;

/**
 * Sincroniza una suscripción de PayPal recién aprobada con la Edge Function `zoho-vip-sync`
 * en Supabase para verificarla en el servidor, crear el código VIP y enviarlo por Zoho Mail.
 */
export async function sincronizarPayPalConZoho(
  subscriptionId: string,
  email?: string
): Promise<ZohoSyncResult> {
  const cleanSubId = typeof subscriptionId === 'string' ? subscriptionId.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';

  if (!VALID_PAYPAL_SUB_REGEX.test(cleanSubId)) {
    return {
      success: false,
      emailSent: false,
      message: 'ID de suscripción de PayPal inválido para sincronizar.'
    };
  }

  if (!cleanEmail || !VALID_EMAIL_REGEX.test(cleanEmail)) {
    return {
      success: false,
      emailSent: false,
      message: 'Debes ingresar un correo electrónico válido antes de pagar para que Supabase te envíe tu código VIP directamente.'
    };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 10000) : null;

  try {
    const response = await fetch(`${SUPABASE_FUNCTIONS_URL}zoho-vip-sync`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      referrerPolicy: 'no-referrer',
      signal: controller?.signal,
      body: JSON.stringify({
        action: 'paypal_checkout_sync',
        subscriptionId: cleanSubId,
        email: cleanEmail
      })
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 404 || response.status === 503 || data?.pendingSetup) {
      return {
        success: false,
        emailSent: false,
        pendingSetup: true,
        message:
          'Pago registrado en PayPal. Si aún no recibes el código en tu correo, usa tu ID de transacción o escríbenos a nekolover.online@nekolover.online.'
      };
    }

    if (!response.ok || !data?.ok) {
      return {
        success: false,
        emailSent: false,
        message: typeof data?.error === 'string' ? data.error : 'No se pudo completar la sincronización automática con Zoho Mail.'
      };
    }

    if (data.emailSent) {
      const target = data.maskedEmail ? ` (${data.maskedEmail})` : '';
      return {
        success: true,
        emailSent: true,
        maskedEmail: data.maskedEmail ?? null,
        message: `✅ ¡Pago verificado en Supabase! Enviamos tu código VIP por Zoho Mail a tu correo${target}. Revísalo e introdúcelo abajo.`
      };
    }

    return {
      success: true,
      emailSent: false,
      maskedEmail: data.maskedEmail ?? null,
      message:
        `✅ Pago verificado en Supabase. Si no ves el correo en ${cleanEmail}, revisa spam o pulsa "Reenviar código por Zoho Mail".`
    };
  } catch {
    return {
      success: false,
      emailSent: false,
      pendingSetup: true,
      message:
        'Pago aprobado en PayPal. No se pudo contactar con el envío automático en este momento; revisa tu correo o usa el botón de reenvío.'
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

/**
 * Dispara en segundo plano la alerta de Zoho Mail para un reporte de Pago Móvil recién guardado.
 */
export async function notificarPagoMovilZoho(reportId: string): Promise<boolean> {
  const cleanId = typeof reportId === 'string' ? reportId.trim() : '';
  if (!/^PM-[A-Za-z0-9-]{4,48}$/.test(cleanId)) return false;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 7000) : null;

  try {
    const res = await fetch(`${SUPABASE_FUNCTIONS_URL}zoho-vip-sync`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      referrerPolicy: 'no-referrer',
      signal: controller?.signal,
      body: JSON.stringify({
        action: 'pago_movil_notify',
        reportId: cleanId
      })
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

