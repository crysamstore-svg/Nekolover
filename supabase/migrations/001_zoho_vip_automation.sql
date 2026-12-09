-- =============================================================================
-- NekoLover Read — Automatización Supabase + Zoho Mail + PayPal + Pago Móvil
-- =============================================================================
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase:
-- https://supabase.com/dashboard/project/jeplkoloixbkvgqwxkez/sql
-- Es idempotente (puedes ejecutarlo de forma segura sobre tablas ya existentes).
-- =============================================================================

-- 1. Ampliar tabla "suscripciones" para sincronización automática con PayPal y Zoho Mail
CREATE TABLE IF NOT EXISTS public.suscripciones (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo text UNIQUE,
  codigo_activacion text,
  estado text NOT NULL DEFAULT 'activo',
  device_id text,
  expires_at timestamptz,
  email text,
  paypal_subscription_id text,
  origen text DEFAULT 'manual',
  zoho_message_id text,
  email_enviado_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS codigo text;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS codigo_activacion text;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS estado text DEFAULT 'activo';
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS device_id text;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS paypal_subscription_id text;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS origen text DEFAULT 'manual';
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS zoho_message_id text;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS email_enviado_at timestamptz;
ALTER TABLE public.suscripciones ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_suscripciones_codigo_upper
  ON public.suscripciones (upper(codigo))
  WHERE codigo IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_suscripciones_paypal_sub_unique
  ON public.suscripciones (paypal_subscription_id)
  WHERE paypal_subscription_id IS NOT NULL;

-- 2. Ampliar tabla "pagos_moviles" para seguimiento automático por Zoho Mail
CREATE TABLE IF NOT EXISTS public.pagos_moviles (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reporte_id text UNIQUE NOT NULL,
  referencia text NOT NULL,
  banco_emisor text NOT NULL,
  telefono_emisor text NOT NULL,
  monto_bs text,
  monto_usd numeric DEFAULT 2.0,
  tasa_bcv numeric,
  contacto_usuario text NOT NULL,
  banco_destino text DEFAULT 'Banesco',
  estado text NOT NULL DEFAULT 'pendiente',
  codigo_asignado text,
  admin_notified boolean NOT NULL DEFAULT false,
  email_enviado boolean NOT NULL DEFAULT false,
  aprobado_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.pagos_moviles ADD COLUMN IF NOT EXISTS codigo_asignado text;
ALTER TABLE public.pagos_moviles ADD COLUMN IF NOT EXISTS admin_notified boolean NOT NULL DEFAULT false;
ALTER TABLE public.pagos_moviles ADD COLUMN IF NOT EXISTS email_enviado boolean NOT NULL DEFAULT false;
ALTER TABLE public.pagos_moviles ADD COLUMN IF NOT EXISTS aprobado_at timestamptz;

-- 3. Tabla de auditoría para envíos y sincronizaciones con Zoho Mail (solo service_role)
CREATE TABLE IF NOT EXISTS public.zoho_mail_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  direction text NOT NULL CHECK (direction IN ('outbound', 'inbound')),
  event_type text NOT NULL,
  recipient text,
  sender text,
  subject text,
  codigo_vip text,
  paypal_subscription_id text,
  reporte_id text,
  zoho_message_id text,
  status text NOT NULL DEFAULT 'pending',
  error_detail text,
  external_event_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_zoho_logs_external_event
  ON public.zoho_mail_logs (external_event_id)
  WHERE external_event_id IS NOT NULL;

-- 4. Seguridad RLS (el cliente nunca lee listas de suscripciones ni correos)
ALTER TABLE public.suscripciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos_moviles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zoho_mail_logs ENABLE ROW LEVEL SECURITY;

-- Nota: zoho_mail_logs no tiene políticas públicas (solo service_role desde la Edge Function).

-- 5. Función RPC segura de canje por dispositivo (actualizada con expiración automática)
DROP FUNCTION IF EXISTS public.canjear_codigo_vip(text, text);
CREATE OR REPLACE FUNCTION public.canjear_codigo_vip(
  p_codigo text,
  p_device_id text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean_code text := upper(regexp_replace(coalesce(p_codigo, ''), '\s+', '', 'g'));
  v_clean_device text := trim(coalesce(p_device_id, ''));
  v_row record;
  v_effective_expiry timestamptz;
BEGIN
  IF length(v_clean_code) < 4 OR length(v_clean_device) < 12 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  SELECT s.ctid AS _row_ctid, s.*
  INTO v_row
  FROM public.suscripciones s
  WHERE upper(coalesce(s.codigo, s.codigo_activacion, '')) = v_clean_code
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  IF lower(coalesce(v_row.estado, '')) NOT IN ('activo', 'active') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'inactive');
  END IF;

  IF v_row.expires_at IS NOT NULL AND v_row.expires_at <= now() THEN
    UPDATE public.suscripciones
    SET estado = 'expirado', updated_at = now()
    WHERE ctid = v_row._row_ctid;

    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'expired',
      'expires_at', v_row.expires_at
    );
  END IF;

  IF v_row.device_id IS NOT NULL AND v_row.device_id <> '' AND v_row.device_id <> v_clean_device THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_used');
  END IF;

  v_effective_expiry := coalesce(v_row.expires_at, now() + interval '30 days');

  IF v_row.device_id IS NULL OR v_row.device_id = '' OR v_row.expires_at IS NULL THEN
    UPDATE public.suscripciones
    SET
      device_id = v_clean_device,
      expires_at = v_effective_expiry,
      updated_at = now()
    WHERE ctid = v_row._row_ctid;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'matched_code', upper(coalesce(v_row.codigo, v_row.codigo_activacion, v_clean_code)),
    'expires_at', v_effective_expiry
  );
END;
$$;

REVOKE ALL ON FUNCTION public.canjear_codigo_vip(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.canjear_codigo_vip(text, text) TO anon, authenticated;
