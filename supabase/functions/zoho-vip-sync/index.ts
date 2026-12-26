// =============================================================================
// Supabase Edge Function: zoho-vip-sync
// Sincroniza PayPal + Pago Móvil + Supabase + Zoho Mail de forma automatizada.
//
// Soporta:
// 1) PayPal Webhook (BILLING.SUBSCRIPTION.ACTIVATED, PAYMENT.SALE.COMPLETED,
//    BILLING.SUBSCRIPTION.CANCELLED, EXPIRED, SUSPENDED) con verificación de firma.
// 2) Checkout directo desde la app (`action: "paypal_checkout_sync"`),
//    verificando la suscripción directamente con la API oficial de PayPal.
// 3) Database Webhook de Supabase sobre `pagos_moviles` (`INSERT` notifica al admin
//    por Zoho Mail; `UPDATE estado = 'aprobado'` genera código VIP y lo envía por Zoho).
// 4) Notificación segura de Pago Móvil desde el frontend (`action: "pago_movil_notify"`).
// 5) Webhook entrante desde Zoho Mail / Zoho Flow (`action: "zoho_inbound_email"`).
// 6) Acciones administrativas protegidas por `x-admin-secret` (`approve_pago_movil`,
//    `issue_vip_code`, `resend_vip_email`).
// =============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import nodemailer from 'npm:nodemailer@6.9.16';

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
};

const DEFAULT_PAYPAL_PLAN_ID = 'P-0GH31223S1526604TNLUBBEQ';
const DEFAULT_SENDER_EMAIL = 'nekolover.online@nekolover.online';
const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s"]+@[^\s@<>()[\]\\,;:\s"]+\.[^\s@<>()[\]\\,;:\s"]{2,}$/;
const PAYPAL_SUB_ID_REGEX = /^[A-Za-z0-9-]{6,64}$/;
const REPORTE_ID_REGEX = /^PM-[A-Za-z0-9-]{4,48}$/;

function getCorsHeaders(req: Request): Record<string, string> {
  const allowedRaw = Deno.env.get('ALLOWED_ORIGINS')?.trim();
  const origin = req.headers.get('origin') || '';
  let allowOrigin = '*';
  if (allowedRaw) {
    const allowedList = allowedRaw.split(',').map((s) => s.trim()).filter(Boolean);
    allowOrigin = allowedList.includes(origin) ? origin : allowedList[0] || '*';
  }
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-secret, x-webhook-secret',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function jsonResponse(req: Request, status: number, payload: Record<string, unknown>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: getCorsHeaders(req)
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const [local, domain] = parts;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

function generateVipCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < bytes.length; i++) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  return `NEKO-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

// =============================================================================
// Zoho Mail Delivery (OAuth REST API + SMTP App Password fallback)
// =============================================================================

interface ZohoSendParams {
  to: string;
  subject: string;
  html: string;
}

interface ZohoSendResult {
  sent: boolean;
  provider: 'zoho_api' | 'zoho_smtp' | 'none';
  messageId?: string;
  error?: string;
}

async function sendViaZohoRestApi(params: ZohoSendParams): Promise<ZohoSendResult | null> {
  const clientId = Deno.env.get('ZOHO_CLIENT_ID')?.trim();
  const clientSecret = Deno.env.get('ZOHO_CLIENT_SECRET')?.trim();
  const refreshToken = Deno.env.get('ZOHO_REFRESH_TOKEN')?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const accountsDomain = (Deno.env.get('ZOHO_ACCOUNTS_DOMAIN') || 'https://accounts.zoho.com').replace(/\/+$/, '');
  const mailApiDomain = (Deno.env.get('ZOHO_MAIL_API_DOMAIN') || 'https://mail.zoho.com').replace(/\/+$/, '');
  const fromEmail = stripCrlf(Deno.env.get('ZOHO_FROM_EMAIL') || DEFAULT_SENDER_EMAIL);

  // 1. Obtener access_token desde Zoho OAuth
  const tokenRes = await fetch(`${accountsDomain}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token'
    })
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    return { sent: false, provider: 'zoho_api', error: `Zoho OAuth HTTP ${tokenRes.status}: ${errText.slice(0, 200)}` };
  }

  const tokenData = await tokenRes.json();
  const accessToken = String(tokenData?.access_token || '');
  if (!accessToken) {
    return { sent: false, provider: 'zoho_api', error: 'Zoho OAuth no devolvió access_token' };
  }

  // 2. Resolver accountId automáticamente si no se definió en Secrets
  let accountId = Deno.env.get('ZOHO_ACCOUNT_ID')?.trim() || '';
  if (!accountId) {
    const accRes = await fetch(`${mailApiDomain}/api/accounts`, {
      headers: { Authorization: `Zoho-oauthtoken ${accessToken}` }
    });
    if (accRes.ok) {
      const accJson = await accRes.json();
      const firstAccount = Array.isArray(accJson?.data) ? accJson.data[0] : null;
      if (firstAccount?.accountId) {
        accountId = String(firstAccount.accountId);
      }
    }
  }

  if (!accountId) {
    return { sent: false, provider: 'zoho_api', error: 'Falta ZOHO_ACCOUNT_ID y no se pudo autodetectar' };
  }

  // 3. Enviar correo con Zoho Mail REST API
  const sendRes = await fetch(`${mailApiDomain}/api/accounts/${encodeURIComponent(accountId)}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Zoho-oauthtoken ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fromAddress: fromEmail,
      toAddress: stripCrlf(params.to),
      subject: stripCrlf(params.subject),
      content: params.html,
      mailFormat: 'html'
    })
  });

  const sendBodyText = await sendRes.text();
  if (!sendRes.ok) {
    return { sent: false, provider: 'zoho_api', error: `Zoho Mail API HTTP ${sendRes.status}: ${sendBodyText.slice(0, 200)}` };
  }

  try {
    const parsed = JSON.parse(sendBodyText);
    const messageId = String(parsed?.data?.messageId || parsed?.data?.msgId || '');
    return { sent: true, provider: 'zoho_api', messageId: messageId || undefined };
  } catch {
    return { sent: true, provider: 'zoho_api' };
  }
}

async function sendViaZohoSmtp(params: ZohoSendParams): Promise<ZohoSendResult | null> {
  const smtpUser = (
    Deno.env.get('ZOHO_EMAIL') ||
    Deno.env.get('ZOHO_MAIL_USER') ||
    Deno.env.get('ZOHO_FROM_EMAIL') ||
    ''
  ).trim();
  const smtpPass = (
    Deno.env.get('ZOHO_APP_PASSWORD') ||
    Deno.env.get('ZOHO_MAIL_APP_PASSWORD') ||
    ''
  ).trim();

  if (!smtpUser || !smtpPass) {
    return null;
  }

  const explicitHost = Deno.env.get('ZOHO_SMTP_HOST')?.trim();
  const smtpPort = Number(Deno.env.get('ZOHO_SMTP_PORT') || '465') || 465;
  const fromEmail = stripCrlf(Deno.env.get('ZOHO_FROM_EMAIL') || smtpUser);
  const fromName = stripCrlf(Deno.env.get('ZOHO_FROM_NAME') || 'NekoLover Read VIP');

  const isCustomDomain = !/@(zoho|zohomail)\./i.test(smtpUser);
  const hostsToTry = explicitHost
    ? [explicitHost]
    : isCustomDomain
      ? ['smtppro.zoho.com', 'smtp.zoho.com']
      : ['smtp.zoho.com', 'smtppro.zoho.com'];

  let lastErr = '';
  for (const smtpHost of hostsToTry) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass
        }
      });

      const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: stripCrlf(params.to),
        subject: stripCrlf(params.subject),
        html: params.html
      });

      return {
        sent: true,
        provider: 'zoho_smtp',
        messageId: info?.messageId ? String(info.messageId) : undefined
      };
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
    }
  }

  return {
    sent: false,
    provider: 'zoho_smtp',
    error: `Error SMTP Zoho: ${lastErr.slice(0, 220)}`
  };
}

async function sendEmailViaZoho(params: ZohoSendParams): Promise<ZohoSendResult> {
  if (!EMAIL_REGEX.test(params.to.trim())) {
    return { sent: false, provider: 'none', error: 'Correo destinatario inválido' };
  }

  try {
    const apiResult = await sendViaZohoRestApi(params);
    if (apiResult) {
      if (apiResult.sent) return apiResult;
      // Intentar SMTP si API falló y hay SMTP configurado
      const smtpFallback = await sendViaZohoSmtp(params);
      if (smtpFallback) return smtpFallback;
      return apiResult;
    }

    const smtpResult = await sendViaZohoSmtp(params);
    if (smtpResult) return smtpResult;

    return {
      sent: false,
      provider: 'none',
      error: 'Zoho Mail no configurado (define ZOHO_MAIL_USER + ZOHO_MAIL_APP_PASSWORD o credenciales OAuth de Zoho Mail).'
    };
  } catch (err) {
    return {
      sent: false,
      provider: 'none',
      error: err instanceof Error ? err.message.slice(0, 240) : 'Error enviando por Zoho Mail'
    };
  }
}

// =============================================================================
// Plantillas HTML para Zoho Mail
// =============================================================================

function buildVipCodeEmailHtml(options: {
  codigo: string;
  origen: string;
  expiresAtIso: string;
}): string {
  const safeCode = escapeHtml(options.codigo);
  const safeOrigen = escapeHtml(options.origen);
  const formattedExpiry = new Date(options.expiresAtIso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return `
    <div style="font-family: Arial, Helvetica, sans-serif; background:#0d0a16; color:#f5f3ff; padding:28px; border-radius:16px; max-width:560px; margin:0 auto; border:1px solid #f59e0b55;">
      <div style="text-align:center; margin-bottom:20px;">
        <div style="font-size:36px;">👑🐱</div>
        <h1 style="color:#fcd34d; margin:8px 0 4px; font-size:22px;">¡Bienvenido al Club VIP de NekoLover Read!</h1>
        <p style="color:#c4b5fd; font-size:13px; margin:0;">Tu suscripción ha sido validada (${safeOrigen})</p>
      </div>
      <div style="background:#1a1429; border:2px dashed #fbbf24; border-radius:14px; padding:18px; text-align:center; margin:20px 0;">
        <div style="font-size:12px; color:#fde68a; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px;">Tu Código de Activación VIP</div>
        <div style="font-family: monospace; font-size:24px; font-weight:bold; color:#ffffff; letter-spacing:2px;">${safeCode}</div>
      </div>
      <p style="font-size:13px; line-height:1.6; color:#e9d5ff;">
        <strong>Cómo activarlo:</strong><br/>
        1. Abre <strong>NekoLover Read</strong> y entra en el botón <strong>Club VIP</strong>.<br/>
        2. Pega el código de arriba en la casilla <em>"Insertar Código de Activación VIP"</em>.<br/>
        3. Pulsa <strong>Activar Membresía VIP</strong>.
      </p>
      <p style="font-size:12px; color:#a78bfa; margin-top:16px;">
        • Válido hasta: <strong>${escapeHtml(formattedExpiry)}</strong><br/>
        • Vinculación de seguridad: cada código es válido para 1 dispositivo.
      </p>
      <hr style="border:none; border-top:1px solid #ffffff1a; margin:20px 0;" />
      <p style="font-size:11px; color:#9ca3af; text-align:center; margin:0;">
        Soporte oficial: ${escapeHtml(DEFAULT_SENDER_EMAIL)}
      </p>
    </div>
  `;
}

function buildAdminPagoMovilAlertHtml(record: Record<string, unknown>): string {
  return `
    <div style="font-family: Arial, sans-serif; background:#0f172a; color:#f8fafc; padding:22px; border-radius:14px; max-width:560px;">
      <h2 style="color:#34d399; margin-top:0;">🇻🇪 Nuevo Reporte de Pago Móvil — NekoLover VIP</h2>
      <table style="width:100%; border-collapse:collapse; font-size:13px;">
        <tr><td style="padding:6px 0; color:#94a3b8;">ID Reporte:</td><td><strong>${escapeHtml(String(record.reporte_id || ''))}</strong></td></tr>
        <tr><td style="padding:6px 0; color:#94a3b8;">Referencia:</td><td><code>${escapeHtml(String(record.referencia || ''))}</code></td></tr>
        <tr><td style="padding:6px 0; color:#94a3b8;">Banco Emisor:</td><td>${escapeHtml(String(record.banco_emisor || ''))}</td></tr>
        <tr><td style="padding:6px 0; color:#94a3b8;">Teléfono Emisor:</td><td>${escapeHtml(String(record.telefono_emisor || ''))}</td></tr>
        <tr><td style="padding:6px 0; color:#94a3b8;">Monto Bs.:</td><td>${escapeHtml(String(record.monto_bs || ''))}</td></tr>
        <tr><td style="padding:6px 0; color:#94a3b8;">Contacto Usuario:</td><td><strong>${escapeHtml(String(record.contacto_usuario || ''))}</strong></td></tr>
      </table>
      <p style="font-size:12px; color:#cbd5e1; margin-top:16px;">
        Para aprobar automáticamente y enviar el código VIP por Zoho Mail (si dejó correo), cambia la columna <code>estado</code> a <strong>aprobado</strong> en Supabase Table Editor sobre la tabla <code>pagos_moviles</code>.
      </p>
    </div>
  `;
}

// =============================================================================
// PayPal REST API Helpers
// =============================================================================

function getPayPalApiBase(): string {
  const env = (Deno.env.get('PAYPAL_ENV') || 'live').trim().toLowerCase();
  return env === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
}

async function getPayPalAccessToken(): Promise<string | null> {
  const clientId = (
    Deno.env.get('PAYPAL_CLIENTE_ID') ||
    Deno.env.get('PAYPAL_CLIENT_ID') ||
    ''
  ).trim();
  const clientSecret = (
    Deno.env.get('PAYPAL_SECRET') ||
    Deno.env.get('PAYPAL_CLIENT_SECRET') ||
    ''
  ).trim();
  if (!clientId || !clientSecret) return null;

  const auth = btoa(`${clientId}:${clientSecret}`);
  const res = await fetch(`${getPayPalApiBase()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) return null;
  const data = await res.json();
  return typeof data?.access_token === 'string' ? data.access_token : null;
}

async function fetchPayPalSubscription(subscriptionId: string, accessToken: string) {
  const res = await fetch(`${getPayPalApiBase()}/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  });
  if (!res.ok) return null;
  return await res.json();
}

async function verifyPayPalWebhookSignature(req: Request, rawBody: string, accessToken: string): Promise<boolean> {
  const webhookId = Deno.env.get('PAYPAL_WEBHOOK_ID')?.trim();
  if (!webhookId) return false;

  const transmissionId = req.headers.get('paypal-transmission-id') || '';
  const transmissionTime = req.headers.get('paypal-transmission-time') || '';
  const certUrl = req.headers.get('paypal-cert-url') || '';
  const authAlgo = req.headers.get('paypal-auth-algo') || '';
  const transmissionSig = req.headers.get('paypal-transmission-sig') || '';

  if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig) {
    return false;
  }

  let parsedEvent: unknown;
  try {
    parsedEvent = JSON.parse(rawBody);
  } catch {
    return false;
  }

  const verifyRes = await fetch(`${getPayPalApiBase()}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      auth_algo: authAlgo,
      cert_url: certUrl,
      transmission_id: transmissionId,
      transmission_sig: transmissionSig,
      transmission_time: transmissionTime,
      webhook_id: webhookId,
      webhook_event: parsedEvent
    })
  });

  if (!verifyRes.ok) return false;
  const verifyData = await verifyRes.json();
  return verifyData?.verification_status === 'SUCCESS';
}

// =============================================================================
// Core Sync Handlers
// =============================================================================

async function upsertAndDeliverPayPalCode(params: {
  supabase: ReturnType<typeof createClient>;
  subscriptionId: string;
  recipientEmail: string | null;
  preferVerifiedEmail?: boolean;
  expiresAtIso: string;
  eventType: string;
  externalEventId?: string;
}): Promise<{ codigo: string; emailSent: boolean; emailError?: string; effectiveEmail: string | null }> {
  const { supabase, subscriptionId, recipientEmail, expiresAtIso, eventType, externalEventId } = params;

  const { data: existing } = await supabase
    .from('suscripciones')
    .select('codigo, email, email_enviado_at')
    .eq('paypal_subscription_id', subscriptionId)
    .maybeSingle();

  let codigo = existing?.codigo ? String(existing.codigo) : generateVipCode();
  const existingEmail = existing?.email ? String(existing.email).trim() : null;
  const targetEmail =
    params.preferVerifiedEmail && recipientEmail
      ? recipientEmail
      : existingEmail || recipientEmail || null;

  if (existing?.codigo) {
    await supabase
      .from('suscripciones')
      .update({
        estado: 'activo',
        expires_at: expiresAtIso,
        email: targetEmail,
        updated_at: new Date().toISOString()
      })
      .eq('paypal_subscription_id', subscriptionId);
  } else {
    const { error: insertErr } = await supabase.from('suscripciones').insert({
      codigo,
      codigo_activacion: codigo,
      estado: 'activo',
      expires_at: expiresAtIso,
      email: targetEmail,
      paypal_subscription_id: subscriptionId,
      origen: 'paypal'
    });
    if (insertErr) {
      throw new Error(`Error insertando suscripción en Supabase: ${insertErr.message}`);
    }
  }

  let emailSent = false;
  let emailError: string | undefined;

  // Evitar duplicar correo en el mismo checkout si ya fue enviado recientemente al mismo correo
  const emailChanged = Boolean(
    targetEmail &&
      existing?.email &&
      String(existing.email).trim().toLowerCase() !== targetEmail.trim().toLowerCase()
  );
  const recentlySent =
    !emailChanged &&
    existing?.email_enviado_at &&
    Date.now() - Date.parse(String(existing.email_enviado_at)) < 5 * 60 * 1000 &&
    eventType === 'paypal_checkout_sync';

  if (targetEmail && EMAIL_REGEX.test(targetEmail) && !recentlySent) {
    const sendRes = await sendEmailViaZoho({
      to: targetEmail,
      subject: '👑 Tu Código de Activación VIP — NekoLover Read',
      html: buildVipCodeEmailHtml({
        codigo,
        origen: 'PayPal Suscripción Mensual',
        expiresAtIso
      })
    });

    emailSent = sendRes.sent;
    emailError = sendRes.error;

    if (sendRes.sent) {
      await supabase
        .from('suscripciones')
        .update({
          zoho_message_id: sendRes.messageId || null,
          email_enviado_at: new Date().toISOString()
        })
        .eq('paypal_subscription_id', subscriptionId);
    }

    await supabase.from('zoho_mail_logs').insert({
      direction: 'outbound',
      event_type: eventType,
      recipient: targetEmail,
      sender: Deno.env.get('ZOHO_FROM_EMAIL') || DEFAULT_SENDER_EMAIL,
      subject: 'Tu Código de Activación VIP — NekoLover Read',
      codigo_vip: codigo,
      paypal_subscription_id: subscriptionId,
      zoho_message_id: sendRes.messageId || null,
      status: sendRes.sent ? 'sent' : 'failed',
      error_detail: sendRes.error || null,
      external_event_id: externalEventId || null
    });
  } else if (recentlySent) {
    emailSent = true;
  }

  return { codigo, emailSent, emailError, effectiveEmail: targetEmail };
}

async function handlePagoMovilApproval(params: {
  supabase: ReturnType<typeof createClient>;
  record: Record<string, unknown>;
  eventType: string;
}) {
  const { supabase, record, eventType } = params;
  const reporteId = String(record.reporte_id || '').trim();
  const contacto = String(record.contacto_usuario || '').trim();

  if (!reporteId || record.codigo_asignado) {
    return { ok: true, skipped: true };
  }

  const codigo = generateVipCode();
  const expiresAtIso = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const isEmail = EMAIL_REGEX.test(contacto);

  const { error: subErr } = await supabase.from('suscripciones').insert({
    codigo,
    codigo_activacion: codigo,
    estado: 'activo',
    expires_at: expiresAtIso,
    email: isEmail ? contacto : null,
    origen: 'pago_movil'
  });

  if (subErr) {
    throw new Error(`Error creando código Pago Móvil: ${subErr.message}`);
  }

  let emailSent = false;
  let emailError: string | undefined;
  let zohoMessageId: string | undefined;

  if (isEmail) {
    const sendRes = await sendEmailViaZoho({
      to: contacto,
      subject: '👑 Tu Código VIP (Pago Móvil Aprobado) — NekoLover Read',
      html: buildVipCodeEmailHtml({
        codigo,
        origen: 'Pago Móvil Venezuela (30 días)',
        expiresAtIso
      })
    });
    emailSent = sendRes.sent;
    emailError = sendRes.error;
    zohoMessageId = sendRes.messageId;

    await supabase.from('zoho_mail_logs').insert({
      direction: 'outbound',
      event_type: eventType,
      recipient: contacto,
      sender: Deno.env.get('ZOHO_FROM_EMAIL') || DEFAULT_SENDER_EMAIL,
      subject: 'Tu Código VIP (Pago Móvil Aprobado) — NekoLover Read',
      codigo_vip: codigo,
      reporte_id: reporteId,
      zoho_message_id: zohoMessageId || null,
      status: sendRes.sent ? 'sent' : 'failed',
      error_detail: sendRes.error || null
    });
  } else {
    // Avisar al admin en Zoho Mail con el código generado para enviarlo por WhatsApp
    const adminEmail = (Deno.env.get('ADMIN_ALERT_EMAIL') || DEFAULT_SENDER_EMAIL).trim();
    const adminAlert = await sendEmailViaZoho({
      to: adminEmail,
      subject: `✅ Pago Móvil ${reporteId} aprobado — Código para WhatsApp`,
      html: `<p>Pago Móvil <strong>${escapeHtml(reporteId)}</strong> aprobado.</p><p>Código VIP generado: <code>${escapeHtml(codigo)}</code></p><p>Enviar por WhatsApp a: <strong>${escapeHtml(contacto)}</strong></p>`
    });
    zohoMessageId = adminAlert.messageId;
  }

  await supabase
    .from('pagos_moviles')
    .update({
      estado: 'aprobado',
      codigo_asignado: codigo,
      email_enviado: emailSent,
      aprobado_at: new Date().toISOString()
    })
    .eq('reporte_id', reporteId);

  return { ok: true, codigo, emailSent, emailError };
}

// =============================================================================
// HTTP Entrypoint
// =============================================================================

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: getCorsHeaders(req) });
  }

  if (req.method !== 'POST') {
    return jsonResponse(req, 405, { ok: false, error: 'Método no permitido' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();
  if (!supabaseUrl || !serviceKey) {
    return jsonResponse(req, 500, { ok: false, error: 'Falta configuración interna de Supabase' });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const rawBody = await req.text();
  let body: Record<string, any> = {};
  try {
    body = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return jsonResponse(req, 400, { ok: false, error: 'JSON inválido' });
  }

  try {
    // -------------------------------------------------------------------------
    // CASO A: PayPal Webhook oficial
    // -------------------------------------------------------------------------
    const isPayPalWebhook =
      typeof body?.event_type === 'string' &&
      (req.headers.has('paypal-transmission-sig') || new URL(req.url).searchParams.get('source') === 'paypal');

    if (isPayPalWebhook) {
      const accessToken = await getPayPalAccessToken();
      if (!accessToken) {
        return jsonResponse(req, 500, { ok: false, error: 'Faltan credenciales PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET' });
      }

      const validSig = await verifyPayPalWebhookSignature(req, rawBody, accessToken);
      if (!validSig) {
        return jsonResponse(req, 401, { ok: false, error: 'Firma de PayPal Webhook inválida' });
      }

      const eventType = String(body.event_type);
      const eventId = typeof body.id === 'string' ? body.id : undefined;
      const resource = (body.resource || {}) as Record<string, any>;
      const subscriptionId = String(resource.billing_agreement_id || resource.id || '').trim();

      if (!PAYPAL_SUB_ID_REGEX.test(subscriptionId)) {
        return jsonResponse(req, 200, { ok: true, ignored: true });
      }

      if (eventType === 'BILLING.SUBSCRIPTION.ACTIVATED' || eventType === 'PAYMENT.SALE.COMPLETED') {
        const subDetails = await fetchPayPalSubscription(subscriptionId, accessToken);
        const expectedPlan = (Deno.env.get('PAYPAL_PLAN_ID') || DEFAULT_PAYPAL_PLAN_ID).trim();
        if (subDetails?.plan_id && subDetails.plan_id !== expectedPlan) {
          return jsonResponse(req, 200, { ok: true, ignored: 'different_plan' });
        }

        const nextBillingRaw = subDetails?.billing_info?.next_billing_time;
        const nextBillingMs = typeof nextBillingRaw === 'string' ? Date.parse(nextBillingRaw) : NaN;
        const expiresAtIso =
          Number.isFinite(nextBillingMs) && nextBillingMs > Date.now()
            ? new Date(nextBillingMs + 24 * 60 * 60 * 1000).toISOString()
            : new Date(Date.now() + 33 * 24 * 60 * 60 * 1000).toISOString();

        const subscriberEmail =
          typeof subDetails?.subscriber?.email_address === 'string'
            ? subDetails.subscriber.email_address.trim()
            : null;

        const res = await upsertAndDeliverPayPalCode({
          supabase,
          subscriptionId,
          recipientEmail: subscriberEmail,
          preferVerifiedEmail: Boolean(subscriberEmail),
          expiresAtIso,
          eventType,
          externalEventId: eventId
        });

        return jsonResponse(req, 200, { ok: true, emailSent: res.emailSent });
      }

      if (
        eventType === 'BILLING.SUBSCRIPTION.EXPIRED' ||
        eventType === 'BILLING.SUBSCRIPTION.SUSPENDED' ||
        eventType === 'BILLING.SUBSCRIPTION.CANCELLED'
      ) {
        if (eventType !== 'BILLING.SUBSCRIPTION.CANCELLED') {
          await supabase
            .from('suscripciones')
            .update({ estado: 'inactivo', updated_at: new Date().toISOString() })
            .eq('paypal_subscription_id', subscriptionId);
        }
        return jsonResponse(req, 200, { ok: true, status: 'updated' });
      }

      return jsonResponse(req, 200, { ok: true, ignored: eventType });
    }

    // -------------------------------------------------------------------------
    // CASO B: Supabase Database Webhook sobre `pagos_moviles`
    // -------------------------------------------------------------------------
    if (body?.table === 'pagos_moviles' && (body?.type === 'INSERT' || body?.type === 'UPDATE')) {
      const expectedWebhookSecret = (
        Deno.env.get('SUPABASE_DB_WEBHOOK_SECRET') ||
        Deno.env.get('ADMIN_SYNC_SECRET') ||
        ''
      ).trim();
      const providedSecret = (req.headers.get('x-webhook-secret') || '').trim();
      const providedBearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();

      const validWebhookSecret = Boolean(expectedWebhookSecret && constantTimeEqual(providedSecret, expectedWebhookSecret));
      const validServiceBearer = Boolean(serviceKey && constantTimeEqual(providedBearer, serviceKey));

      if (!validWebhookSecret && !validServiceBearer) {
        return jsonResponse(req, 401, { ok: false, error: 'Secreto de webhook no autorizado' });
      }

      const record = (body.record || {}) as Record<string, unknown>;
      const oldRecord = (body.old_record || {}) as Record<string, unknown>;

      if (body.type === 'INSERT' && !record.admin_notified) {
        const adminEmail = (Deno.env.get('ADMIN_ALERT_EMAIL') || DEFAULT_SENDER_EMAIL).trim();
        const sendRes = await sendEmailViaZoho({
          to: adminEmail,
          subject: `🇻🇪 Nuevo Pago Móvil reportado (${String(record.reporte_id || '')})`,
          html: buildAdminPagoMovilAlertHtml(record)
        });

        if (sendRes.sent && record.reporte_id) {
          await supabase
            .from('pagos_moviles')
            .update({ admin_notified: true })
            .eq('reporte_id', String(record.reporte_id));
        }

        await supabase.from('zoho_mail_logs').insert({
          direction: 'outbound',
          event_type: 'pago_movil_insert_alert',
          recipient: adminEmail,
          sender: Deno.env.get('ZOHO_FROM_EMAIL') || DEFAULT_SENDER_EMAIL,
          subject: `Nuevo Pago Móvil reportado (${String(record.reporte_id || '')})`,
          reporte_id: String(record.reporte_id || ''),
          zoho_message_id: sendRes.messageId || null,
          status: sendRes.sent ? 'sent' : 'failed',
          error_detail: sendRes.error || null
        });

        return jsonResponse(req, 200, { ok: true, adminAlertSent: sendRes.sent });
      }

      if (
        body.type === 'UPDATE' &&
        String(record.estado || '').toLowerCase() === 'aprobado' &&
        String(oldRecord.estado || '').toLowerCase() !== 'aprobado'
      ) {
        const result = await handlePagoMovilApproval({
          supabase,
          record,
          eventType: 'pago_movil_approved_webhook'
        });
        return jsonResponse(req, 200, result);
      }

      return jsonResponse(req, 200, { ok: true, ignored: true });
    }

    // -------------------------------------------------------------------------
    // CASO C: Acciones desde la app o administración
    // -------------------------------------------------------------------------
    const action = String(body?.action || '').trim();

    if (action === 'paypal_checkout_sync') {
      const subscriptionId = String(body.subscriptionId || '').trim();
      const clientEmail = typeof body.email === 'string' ? body.email.trim() : '';

      if (!PAYPAL_SUB_ID_REGEX.test(subscriptionId)) {
        return jsonResponse(req, 400, { ok: false, error: 'ID de suscripción PayPal inválido' });
      }
      if (clientEmail && !EMAIL_REGEX.test(clientEmail)) {
        return jsonResponse(req, 400, { ok: false, error: 'Correo electrónico inválido' });
      }

      const accessToken = await getPayPalAccessToken();
      if (!accessToken) {
        return jsonResponse(req, 503, {
          ok: false,
          pendingSetup: true,
          error: 'Configura PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET en Supabase para verificar pagos automáticamente.'
        });
      }

      const subDetails = await fetchPayPalSubscription(subscriptionId, accessToken);
      if (!subDetails) {
        return jsonResponse(req, 404, { ok: false, error: 'No se encontró la suscripción en PayPal' });
      }

      const expectedPlan = (Deno.env.get('PAYPAL_PLAN_ID') || DEFAULT_PAYPAL_PLAN_ID).trim();
      if (subDetails.plan_id && subDetails.plan_id !== expectedPlan) {
        return jsonResponse(req, 403, { ok: false, error: 'La suscripción no corresponde al plan VIP de NekoLover Read' });
      }

      const paypalStatus = String(subDetails.status || '').toUpperCase();
      if (!['ACTIVE', 'APPROVED'].includes(paypalStatus)) {
        return jsonResponse(req, 409, {
          ok: false,
          error: `La suscripción aún está en estado ${paypalStatus}.`
        });
      }

      const paypalSubscriberEmail =
        typeof subDetails?.subscriber?.email_address === 'string' && EMAIL_REGEX.test(subDetails.subscriber.email_address)
          ? subDetails.subscriber.email_address.trim()
          : null;
      // Seguridad: priorizar siempre el correo verificado por PayPal; solo usar el correo enviado por el cliente
      // si PayPal no devolvió uno y la suscripción aún no tiene correo registrado.
      const fallbackClientEmail = clientEmail && EMAIL_REGEX.test(clientEmail) ? clientEmail : null;
      const subscriberEmail = paypalSubscriberEmail || fallbackClientEmail;

      const nextBillingRaw = subDetails?.billing_info?.next_billing_time;
      const nextBillingMs = typeof nextBillingRaw === 'string' ? Date.parse(nextBillingRaw) : NaN;
      const expiresAtIso =
        Number.isFinite(nextBillingMs) && nextBillingMs > Date.now()
          ? new Date(nextBillingMs + 24 * 60 * 60 * 1000).toISOString()
          : new Date(Date.now() + 33 * 24 * 60 * 60 * 1000).toISOString();

      const res = await upsertAndDeliverPayPalCode({
        supabase,
        subscriptionId,
        recipientEmail: subscriberEmail,
        preferVerifiedEmail: Boolean(paypalSubscriberEmail),
        expiresAtIso,
        eventType: 'paypal_checkout_sync'
      });

      const resolvedEmail = res.effectiveEmail || subscriberEmail;
      return jsonResponse(req, 200, {
        ok: true,
        emailSent: res.emailSent,
        maskedEmail: resolvedEmail ? maskEmail(resolvedEmail) : null,
        error: res.emailSent ? undefined : 'No se pudo enviar el correo en este momento'
      });
    }

    if (action === 'pago_movil_notify') {
      const reportId = String(body.reportId || '').trim();
      if (!REPORTE_ID_REGEX.test(reportId)) {
        return jsonResponse(req, 400, { ok: false, error: 'ID de reporte inválido' });
      }

      // Reclamar atómicamente admin_notified para evitar envíos duplicados o spam concurrente
      const { data: claimed } = await supabase
        .from('pagos_moviles')
        .update({ admin_notified: true })
        .eq('reporte_id', reportId)
        .eq('admin_notified', false)
        .select('*')
        .maybeSingle();

      if (!claimed) {
        const { data: exists } = await supabase
          .from('pagos_moviles')
          .select('reporte_id')
          .eq('reporte_id', reportId)
          .maybeSingle();
        if (!exists) {
          return jsonResponse(req, 404, { ok: false, error: 'Reporte no encontrado' });
        }
        return jsonResponse(req, 200, { ok: true, alreadyNotified: true });
      }

      const adminEmail = (Deno.env.get('ADMIN_ALERT_EMAIL') || DEFAULT_SENDER_EMAIL).trim();
      const sendRes = await sendEmailViaZoho({
        to: adminEmail,
        subject: `🇻🇪 Nuevo Pago Móvil reportado (${reportId})`,
        html: buildAdminPagoMovilAlertHtml(claimed)
      });

      if (!sendRes.sent) {
        await supabase.from('pagos_moviles').update({ admin_notified: false }).eq('reporte_id', reportId);
      }

      await supabase.from('zoho_mail_logs').insert({
        direction: 'outbound',
        event_type: 'pago_movil_notify',
        recipient: adminEmail,
        sender: Deno.env.get('ZOHO_FROM_EMAIL') || DEFAULT_SENDER_EMAIL,
        subject: `Nuevo Pago Móvil reportado (${reportId})`,
        reporte_id: reportId,
        zoho_message_id: sendRes.messageId || null,
        status: sendRes.sent ? 'sent' : 'failed',
        error_detail: sendRes.error || null
      });

      return jsonResponse(req, 200, { ok: true, adminAlertSent: sendRes.sent });
    }

    // -------------------------------------------------------------------------
    // CASO D: Webhook entrante de Zoho Mail / Zoho Flow -> Supabase
    // -------------------------------------------------------------------------
    if (action === 'zoho_inbound_email') {
      const expectedSecret = (
        Deno.env.get('ZOHO_INBOUND_WEBHOOK_SECRET') ||
        Deno.env.get('ADMIN_SYNC_SECRET') ||
        ''
      ).trim();
      const provided = (req.headers.get('x-webhook-secret') || '').trim();
      if (!expectedSecret || !constantTimeEqual(provided, expectedSecret)) {
        return jsonResponse(req, 401, { ok: false, error: 'Secreto de Zoho webhook no autorizado' });
      }

      const sender = typeof body.from === 'string' ? stripCrlf(body.from).slice(0, 160) : '';
      const subject = typeof body.subject === 'string' ? stripCrlf(body.subject).slice(0, 240) : '';
      const textBody = typeof body.text === 'string' ? body.text.slice(0, 12000) : '';
      const subIdMatch = `${subject} ${textBody}`.match(/\bI-[A-Z0-9]{10,24}\b/);
      const matchedSubId = subIdMatch ? subIdMatch[0] : null;

      await supabase.from('zoho_mail_logs').insert({
        direction: 'inbound',
        event_type: 'zoho_inbound_email',
        sender: sender || null,
        recipient: Deno.env.get('ZOHO_FROM_EMAIL') || DEFAULT_SENDER_EMAIL,
        subject: subject || '(sin asunto)',
        paypal_subscription_id: matchedSubId,
        status: 'received'
      });

      // Si el correo entrante contiene un ID de suscripción PayPal, verificarlo directo con PayPal API
      if (matchedSubId) {
        const accessToken = await getPayPalAccessToken();
        if (accessToken) {
          const subDetails = await fetchPayPalSubscription(matchedSubId, accessToken);
          if (subDetails && ['ACTIVE', 'APPROVED'].includes(String(subDetails.status || '').toUpperCase())) {
            const subscriberEmail =
              typeof subDetails?.subscriber?.email_address === 'string' ? subDetails.subscriber.email_address.trim() : null;
            const expiresAtIso = new Date(Date.now() + 33 * 24 * 60 * 60 * 1000).toISOString();
            const synced = await upsertAndDeliverPayPalCode({
              supabase,
              subscriptionId: matchedSubId,
              recipientEmail: subscriberEmail,
              expiresAtIso,
              eventType: 'zoho_inbound_paypal_sync'
            });
            return jsonResponse(req, 200, { ok: true, synced });
          }
        }
      }

      return jsonResponse(req, 200, { ok: true, logged: true });
    }

    // -------------------------------------------------------------------------
    // CASO E: Acciones administrativas protegidas por x-admin-secret
    // -------------------------------------------------------------------------
    const adminSecret = (Deno.env.get('ADMIN_SYNC_SECRET') || '').trim();
    const providedAdmin = (req.headers.get('x-admin-secret') || '').trim();

    if (action === 'approve_pago_movil' || action === 'issue_vip_code') {
      if (!adminSecret || !constantTimeEqual(providedAdmin, adminSecret)) {
        return jsonResponse(req, 401, { ok: false, error: 'No autorizado' });
      }

      if (action === 'approve_pago_movil') {
        const reportId = String(body.reportId || '').trim();
        if (!REPORTE_ID_REGEX.test(reportId)) {
          return jsonResponse(req, 400, { ok: false, error: 'reportId inválido' });
        }
        const { data: row } = await supabase
          .from('pagos_moviles')
          .select('*')
          .eq('reporte_id', reportId)
          .maybeSingle();

        if (!row) {
          return jsonResponse(req, 404, { ok: false, error: 'Reporte no encontrado' });
        }

        const result = await handlePagoMovilApproval({
          supabase,
          record: row,
          eventType: 'admin_approve_pago_movil'
        });
        return jsonResponse(req, 200, result);
      }

      if (action === 'issue_vip_code') {
        const email = typeof body.email === 'string' ? body.email.trim() : '';
        const days = Math.min(365, Math.max(1, Number(body.days || 30)));
        if (email && !EMAIL_REGEX.test(email)) {
          return jsonResponse(req, 400, { ok: false, error: 'Correo inválido' });
        }

        const codigo = generateVipCode();
        const expiresAtIso = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

        const { error: insErr } = await supabase.from('suscripciones').insert({
          codigo,
          codigo_activacion: codigo,
          estado: 'activo',
          expires_at: expiresAtIso,
          email: email || null,
          origen: 'admin_zoho'
        });
        if (insErr) {
          console.error('issue_vip_code insert error:', insErr);
          return jsonResponse(req, 500, { ok: false, error: 'Error creando el código VIP en la base de datos' });
        }

        let emailSent = false;
        let emailError: string | undefined;
        if (email) {
          const sendRes = await sendEmailViaZoho({
            to: email,
            subject: '👑 Tu Código de Activación VIP — NekoLover Read',
            html: buildVipCodeEmailHtml({
              codigo,
              origen: 'Activación Directa NekoLover VIP',
              expiresAtIso
            })
          });
          emailSent = sendRes.sent;
          emailError = sendRes.error;
        }

        return jsonResponse(req, 200, { ok: true, codigo, expiresAtIso, emailSent, emailError });
      }
    }

    return jsonResponse(req, 400, { ok: false, error: 'Acción no reconocida' });
  } catch (err) {
    console.error('zoho-vip-sync error:', err);
    return jsonResponse(req, 500, {
      ok: false,
      error: 'Error interno procesando la solicitud'
    });
  }
});
