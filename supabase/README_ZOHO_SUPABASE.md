# Sincronización Automática: Zoho Mail + Supabase + PayPal + Pago Móvil

Esta guía usa directamente los 4 secretos que ya configuraste en **Edge Functions -> Secrets**:
- `ZOHO_EMAIL`
- `ZOHO_APP_PASSWORD`
- `PAYPAL_CLIENTE_ID`
- `PAYPAL_SECRET`

## 1. Ejecutar el SQL en Supabase
1. Abre **SQL Editor** en tu proyecto de Supabase (`jeplkoloixbkvgqwxkez`).
2. Copia y ejecuta `supabase/migrations/001_zoho_vip_automation.sql`.

## 2. Desplegar / Actualizar las Funciones en Supabase
Tienes dos opciones (puedes desplegar `zoho-vip-sync` directo desde **Deploy a new function -> Via Editor** en tu pantalla de Supabase):

1. **Función unificada recomendada (`zoho-vip-sync`):**
   - Copia el código de `supabase/functions/zoho-vip-sync/index.ts`.
   - En **Deploy a new function -> Via Editor**, ponle nombre **`zoho-vip-sync`**, pega el código y guarda/despliega.
   - Si usas CLI:
     ```bash
     supabase functions deploy zoho-vip-sync --no-verify-jwt
     ```
   - **Nota sobre Zoho Mail:** La función prueba automáticamente `smtppro.zoho.com` y `smtp.zoho.com` con tu `ZOHO_EMAIL` y `ZOHO_APP_PASSWORD`, por lo que funciona tanto en cuentas Zoho gratis como en dominios personalizados de pago (`@nekolover.Online`).

2. **Función `subscription-approved-email` (opcional):**
   - Como esa función actualmente responde `Email service is not configured`, puedes reemplazar su código en Supabase Editor con `supabase/functions/subscription-approved-email/index.ts` para que también lea `ZOHO_EMAIL` y `ZOHO_APP_PASSWORD`.

## 3. Secretos opcionales recomendados (solo si conectas Webhooks)
En **Edge Functions -> Secrets**:
- `PAYPAL_WEBHOOK_ID`: el Webhook ID que te da PayPal Developer al registrar `https://jeplkoloixbkvgqwxkez.supabase.co/functions/v1/zoho-vip-sync?source=paypal`.
- `SUPABASE_DB_WEBHOOK_SECRET`: clave secreta aleatoria para tu Database Webhook de `pagos_moviles` (header `x-webhook-secret`).
- `ADMIN_SYNC_SECRET`: clave secreta para acciones administrativas protegidas.

## 4. Conectar Webhooks
- **PayPal Webhook URL:** `https://jeplkoloixbkvgqwxkez.supabase.co/functions/v1/zoho-vip-sync?source=paypal`
  Eventos: `BILLING.SUBSCRIPTION.ACTIVATED`, `PAYMENT.SALE.COMPLETED`, `BILLING.SUBSCRIPTION.CANCELLED`, `BILLING.SUBSCRIPTION.EXPIRED`, `BILLING.SUBSCRIPTION.SUSPENDED`.
- **Supabase Database Webhook (`pagos_moviles` INSERT y UPDATE):**
  URL: `https://jeplkoloixbkvgqwxkez.supabase.co/functions/v1/zoho-vip-sync`
  Header: `x-webhook-secret` (con tu `SUPABASE_DB_WEBHOOK_SECRET`) o `Authorization: Bearer <SERVICE_ROLE_KEY>`.
