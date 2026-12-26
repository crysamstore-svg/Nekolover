// =============================================================================
// Supabase Edge Function: subscription-approved-email
// Compatible con los secretos existentes: ZOHO_EMAIL y ZOHO_APP_PASSWORD
// Soporta tanto webhooks de tabla `suscripciones` (`INSERT`/`UPDATE`) como llamadas
// directas autenticadas con x-webhook-secret o Service Role Bearer token.
// =============================================================================

import nodemailer from 'npm:nodemailer@6.9.16';

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
};

const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s"]+@[^\s@<>()[\]\\,;:\s"]+\.[^\s@<>()[\]\\,;:\s"]{2,}$/;

function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    const allowedRaw = Deno.env.get('ALLOWED_ORIGINS')?.trim();
    const origin = req.headers.get('origin') || '';
    let allowOrigin = '*';
    if (allowedRaw) {
      const allowedList = allowedRaw.split(',').map((s) => s.trim()).filter(Boolean);
      allowOrigin = allowedList.includes(origin) ? origin : allowedList[0] || '';
    }
    return new Response('ok', {
      headers: {
        ...(allowOrigin ? { 'Access-Control-Allow-Origin': allowOrigin } : {}),
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      }
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const zohoEmail = (Deno.env.get('ZOHO_EMAIL') || Deno.env.get('ZOHO_FROM_EMAIL') || '').trim();
  const zohoPass = (Deno.env.get('ZOHO_APP_PASSWORD') || Deno.env.get('ZOHO_MAIL_APP_PASSWORD') || '').trim();
  if (!zohoEmail || !zohoPass) {
    return new Response(
      JSON.stringify({ error: 'Faltan ZOHO_EMAIL o ZOHO_APP_PASSWORD en Edge Functions -> Secrets' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const serviceKey = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '').trim();
  const webhookSecret = (Deno.env.get('SUPABASE_DB_WEBHOOK_SECRET') || Deno.env.get('ADMIN_SYNC_SECRET') || '').trim();
  const providedBearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const providedSecret = (req.headers.get('x-webhook-secret') || '').trim();

  const isAuthorized =
    (serviceKey && constantTimeEqual(providedBearer, serviceKey)) ||
    (webhookSecret && constantTimeEqual(providedSecret, webhookSecret));

  if (!isAuthorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const body = await req.json().catch(() => ({}));
  const record = body?.record && typeof body.record === 'object' ? body.record : body;

  const recipientEmail = String(record?.email || record?.contacto_usuario || '').trim();
  const codigo = String(record?.codigo || record?.codigo_activacion || record?.codigo_asignado || '').trim();
  const estado = String(record?.estado || '').trim().toLowerCase();

  if (body?.table && estado && !['activo', 'active', 'aprobado'].includes(estado)) {
    return new Response(JSON.stringify({ ok: true, skipped: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!EMAIL_REGEX.test(recipientEmail) || !codigo) {
    return new Response(JSON.stringify({ error: 'Falta email válido o código VIP' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const isCustomDomain = !/@(zoho|zohomail)\./i.test(zohoEmail);
  const hosts = isCustomDomain ? ['smtppro.zoho.com', 'smtp.zoho.com'] : ['smtp.zoho.com', 'smtppro.zoho.com'];

  const html = `
    <div style="font-family: Arial, sans-serif; background:#0d0a16; color:#f5f3ff; padding:26px; border-radius:16px; max-width:540px; margin:0 auto; border:1px solid #f59e0b55;">
      <h2 style="color:#fcd34d; text-align:center;">👑 ¡Tu Membresía VIP de NekoLover Read está lista!</h2>
      <div style="background:#1a1429; border:2px dashed #fbbf24; border-radius:12px; padding:16px; text-align:center; margin:18px 0;">
        <div style="font-size:12px; color:#fde68a; margin-bottom:6px;">CÓDIGO DE ACTIVACIÓN VIP</div>
        <div style="font-family:monospace; font-size:22px; font-weight:bold; color:#ffffff;">${escapeHtml(codigo)}</div>
      </div>
      <p style="font-size:13px; color:#e9d5ff;">
        Abre <strong>NekoLover Read</strong> → <strong>Club VIP</strong> e introduce este código para activar tus beneficios.
      </p>
    </div>
  `;

  let lastError = '';
  for (const host of hosts) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: 465,
        secure: true,
        auth: { user: zohoEmail, pass: zohoPass }
      });

      const info = await transporter.sendMail({
        from: `"NekoLover Read VIP" <${stripCrlf(zohoEmail)}>`,
        to: stripCrlf(recipientEmail),
        subject: '👑 Tu Código de Activación VIP — NekoLover Read',
        html
      });

      return new Response(JSON.stringify({ ok: true, host, messageId: info?.messageId || null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  console.error('subscription-approved-email SMTP error:', lastError);
  return new Response(JSON.stringify({ error: 'No se pudo enviar el correo en este momento' }), {
    status: 500,
    headers: { 'Content-Type': 'application/json' }
  });
});
