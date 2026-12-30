import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  ShieldCheck, 
  Cookie, 
  RotateCcw, 
  CheckCircle2, 
  ExternalLink,
  Clock,
  Layers,
  Sparkles,
  Lock,
  HeartHandshake
} from 'lucide-react';
import { vipManager, LEGAL_VERSION, LEGAL_UPDATED_AT } from '../utils/vipManager';

export type LegalTab = 'terms' | 'privacy' | 'cookies' | 'refund' | 'audit';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: LegalTab;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'terms'
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const consentLogs = vipManager.getConsentLogs();
  const cookiePreference = vipManager.getCookiePreference();

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleResetCookies = () => {
    vipManager.resetCookieConsent();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none overflow-y-auto">
      <div 
        data-theme-preview="true"
        className="bg-gradient-to-b from-[#181324] via-[#120f1d] to-[#0a0812] border-2 border-[var(--accent-pink)]/40 rounded-3xl max-w-2xl w-full shadow-[0_0_40px_rgba(255,121,198,0.2)] flex flex-col max-h-[92dvh] overflow-hidden modal-animate my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-black/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[var(--accent-pink)] to-[var(--accent-purple)] flex items-center justify-center text-lg shadow-md text-white">
              ⚖️
            </div>
            <div>
              <h3 className="dark-reborn-font font-bold text-base sm:text-lg text-[var(--accent-pink)] flex flex-wrap items-center gap-2">
                <span>Centro Legal y Transparencia</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-mono">
                  v{LEGAL_VERSION}
                </span>
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Actualizado el {LEGAL_UPDATED_AT} · Privacidad, Cookies, Modo Niños, Reembolsos y Propiedad Intelectual
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-2 bg-black/40 border-b border-white/5 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'terms'
                ? 'bg-[var(--accent-pink)] text-black font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Términos y Condiciones</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'privacy'
                ? 'bg-[var(--accent-pink)] text-black font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacidad</span>
          </button>

          <button
            onClick={() => setActiveTab('cookies')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'cookies'
                ? 'bg-[var(--accent-pink)] text-black font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
            }`}
          >
            <Cookie className="w-3.5 h-3.5" />
            <span>Cookies y Almacenamiento</span>
          </button>

          <button
            onClick={() => setActiveTab('refund')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'refund'
                ? 'bg-[var(--accent-pink)] text-black font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reembolsos</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
              activeTab === 'audit'
                ? 'bg-amber-400 text-black font-bold shadow-md'
                : 'text-amber-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Registro de Consentimiento</span>
            {consentLogs.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/60 text-white font-mono">
                {consentLogs.length}
              </span>
            )}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs text-white/90 leading-relaxed scrollbar-none flex-1">
          {/* 1. TÉRMINOS Y CONDICIONES */}
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1 flex items-center gap-1.5">
                  <span>1.</span> Naturaleza del Servicio y Modo Niños (hasta 16 años)
                </h4>
                <p className="text-[11px] text-white/80 mb-1.5">
                  <strong>NekoLover Read</strong> es un proyecto independiente desarrollado a título personal como un visor digital local para que el usuario abra, lea, organice y personalice sus propios archivos (<strong>EPUB, PDF, TXT</strong>) y audios locales directamente en su dispositivo.
                </p>
                <p className="text-[11px] text-white/75">
                  La app incluye un <strong>Modo Niños y Jóvenes (hasta 16 años)</strong> con bibliotecas exclusivas infantiles/juveniles (como Jardín de Hadas, Casa del Árbol, Estudio Cómic y Estación Galaxia), stickers e insignias basadas únicamente en lectura local. Para menores de edad se recomienda el acompañamiento de su representante legal; <strong>contratar suscripciones o realizar pagos VIP está reservado exclusivamente a mayores de edad o representantes legales autorizados</strong>.
                </p>
              </div>

              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1 flex items-center gap-1.5">
                  <span>2.</span> Responsabilidad del Contenido y Derechos de Autor
                </h4>
                <p className="text-[11px] text-white/80 mb-2">
                  El Desarrollador <strong>no aloja, no almacena en la nube ni distribuye libros o música comercial protegida por derechos de autor</strong>. Las obras de ejemplo integradas son contenido original del proyecto o clásicos del siglo XIX en dominio público. Es responsabilidad exclusiva del usuario contar con los derechos o licencias legítimas sobre los archivos e imágenes personalizadas que cargue en su dispositivo.
                </p>
                <div className="bg-pink-950/40 border border-pink-500/30 p-2.5 rounded-xl text-[10px] text-pink-200 space-y-1">
                  <p>
                    <strong>🖼️ Recursos visuales y audio:</strong> Los sonidos ambientales de lluvia y ronroneo se sintetizan en el navegador. Las estanterías, bibliotecas infantiles, adornos, fondos temáticos (incluido Hadas Kawaii) e iconos integrados son diseño propio en <strong>CSS/SVG puro</strong> o estándar Unicode libre; las imágenes de fondo personalizadas son subidas localmente por el usuario.
                  </p>
                  <p>
                    <strong>🔎 Portadas y sinopsis:</strong> Cuando solicitas buscar la ficha de un libro, la app consulta APIs públicas (Google Books, Apple Books y Open Library) enviando solo título/autor. Las portadas mostradas siguen siendo propiedad intelectual de sus respectivas editoriales o autores y se guardan solo en tu navegador.
                  </p>
                </div>
              </div>

              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1 flex items-center gap-1.5">
                  <span>3.</span> Marcas de Terceros e Independencia
                </h4>
                <p className="text-[11px] text-white/80">
                  PayPal, WhatsApp, Banesco, Google Books, Apple Books, Open Library y Google Fonts son marcas comerciales de sus respectivos propietarios. Se mencionan exclusivamente para describir métodos de pago, soporte o integraciones técnicas públicas, sin que exista patrocinio, asociación ni respaldo oficial hacia <strong>NekoLover Read</strong>.
                </p>
              </div>

              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1 flex items-center gap-1.5">
                  <span>4.</span> Acceso VIP y Promoción «Rumbo al 2027»
                </h4>
                <p className="text-[11px] text-white/80 mb-2">
                  Durante el pase especial <strong>Rumbo al 2027</strong> (hasta el <strong>31 de diciembre de 2026, 23:59 VET / 2027-01-01 04:00 UTC</strong>), las funciones VIP permanecen abiertas de forma gratuita para todos los usuarios sin requerir tarjeta ni generar cargos automáticos. Al finalizar ese periodo, cada usuario regresa automáticamente a su plan anterior (Gratuito o VIP activo).
                </p>
                <p className="text-[11px] text-white/80 mb-2">
                  Fuera del periodo promocional, la suscripción VIP ($2.00 USD/mes) desbloquea tipografías adicionales, colección completa de stickers, fondos propios, decoraciones exclusivas, notas ilimitadas, todos los colores de subrayado y el reproductor de música de fondo mediante <strong>PayPal</strong> (recurrente con 3 días de prueba gratis) o <strong>Pago Móvil en Venezuela</strong> (pago único mensual en Bs. a tasa BCV).
                </p>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-white/80 pl-1">
                  <li>
                    <strong>Importante sobre PayPal:</strong> El botón «Cancelar VIP» dentro de la app solo desactiva la sesión en este dispositivo. Para detener renovaciones automáticas debes cancelar directamente en tu cuenta de{' '}
                    <a
                      href="https://www.paypal.com/myaccount/autopay/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-300 underline hover:text-white"
                    >
                      PayPal (Pagos automáticos)
                    </a>.
                  </li>
                  <li>En Pago Móvil no existen cobros automáticos; el acceso dura 30 días tras validar tu referencia.</li>
                  <li>La app se ofrece «tal cual» con soporte directo para incidencias técnicas de activación; no garantizamos compatibilidad con archivos dañados o protegidos con DRM externo.</li>
                </ul>
              </div>
            </div>
          )}

          {/* 2. POLÍTICA DE PRIVACIDAD */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1">
                  Principio de Minimización de Datos (Privacy by Design)
                </h4>
                <p className="text-[11px] text-white/80">
                  De acuerdo con los principios del RGPD y buenas prácticas internacionales de privacidad, <strong>NekoLover Read recopila únicamente los datos estrictamente necesarios</strong> según las funciones o métodos de pago que decidas utilizar:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">
                  <div className="p-2.5 rounded-xl bg-black/60 border border-emerald-500/30">
                    <span className="text-emerald-300 font-bold block text-[11px]">✅ Datos mínimos que tratamos:</span>
                    <span className="text-[10px] text-white/75 block mt-1 leading-relaxed">
                      • <strong>PayPal:</strong> El pago ocurre en PayPal; opcionalmente puedes ingresar un correo para enviarte tu código VIP vía Zoho Mail.<br />
                      • <strong>Pago Móvil (Venezuela):</strong> Guardamos tu reporte (banco emisor, teléfono emisor, número de referencia, monto en Bs. y correo/WhatsApp) para validar tu pago y enviarte el código.<br />
                      • <strong>Consentimiento técnico:</strong> Identificador aleatorio de dispositivo, versión legal, fecha/hora y agente de navegador.
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/60 border border-red-500/30">
                    <span className="text-red-300 font-bold block text-[11px]">❌ Lo que NUNCA recopilamos ni vendemos:</span>
                    <span className="text-[10px] text-white/75 block mt-1 leading-relaxed">
                      No subimos ni leemos tus libros, notas o audios; no recopilamos ubicación GPS, contactos, contraseñas bancarias, números de tarjetas ni historial externo de navegación. Tampoco vendemos ni cedemos tus datos a terceros con fines publicitarios.
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-pink-950/35 border border-pink-400/35 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-pink-200 mb-1">
                  🧚‍♀️ Protección de Menores — Modo Niños y Jóvenes (hasta 16 años)
                </h4>
                <p className="text-[11px] text-white/85 leading-relaxed">
                  El Modo Niños funciona <strong>100% en el dispositivo</strong>. El apodo opcional, el rango de edad seleccionado y las preferencias visuales/seguras se guardan únicamente en <code className="text-pink-300">localStorage</code> (<code className="text-pink-300">nl_kids_mode_v1</code>). <strong>No creamos perfiles en servidores, no mostramos anuncios, no rastreamos hábitos de lectura ni recopilamos datos personales de menores</strong> (en línea con el RGPD Art. 8, COPPA y LOPNNA). Los padres o representantes pueden desactivar el modo o borrar esos datos locales en cualquier momento.
                </p>
              </div>

              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1">
                  Almacenamiento Local y Consultas Externas
                </h4>
                <p className="text-[11px] text-white/80 leading-relaxed">
                  Todos tus libros (PDF/EPUB/TXT), portadas, pistas musicales, notas, subrayados, estadísticas (en blanco para usuarios nuevos) y personalización permanecen exclusivamente en el almacenamiento local (<code className="text-pink-300">IndexedDB</code> y <code className="text-pink-300">localStorage</code>) de tu dispositivo. La conexión con Supabase se utiliza únicamente para verificar códigos VIP, registrar reportes de Pago Móvil y guardar el registro de consentimiento. Para mostrar el monto referencial en bolívares, el panel de Pago Móvil consulta la tasa oficial BCV en <code className="text-pink-300">ve.dolarapi.com</code> sin enviar datos personales.
                </p>
              </div>

              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1">
                  Conservación, Derechos de Acceso y Supresión (ARCO / RGPD)
                </h4>
                <p className="text-[11px] text-white/80 leading-relaxed">
                  Puedes eliminar todos tus datos locales de lectura, preferencias infantiles y estadísticas en cualquier momento desde <strong>Ajustes → Reiniciar estadísticas y datos</strong> o borrando los datos del navegador. Los reportes de Pago Móvil y consentimientos se conservan únicamente durante el tiempo necesario para validar tu suscripción, brindar soporte y atender posibles auditorías o contracargos. Puedes solicitar acceso, corrección o eliminación de tus datos de contacto/reporte escribiendo a{' '}
                  <a
                    href="mailto:nekolover.online@nekolover.online"
                    className="text-amber-300 underline font-mono font-bold hover:text-white"
                  >
                    nekolover.online@nekolover.online
                  </a>.
                </p>
              </div>
            </div>
          )}

          {/* 3. POLÍTICA DE COOKIES Y ALMACENAMIENTO */}
          {activeTab === 'cookies' && (
            <div className="space-y-4">
              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl space-y-2.5">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] flex items-center gap-1.5">
                  <span>1.</span> Cookies y Almacenamiento Local Estrictamente Necesarios
                </h4>
                <p className="text-[11px] text-white/80 leading-relaxed">
                  <strong>NekoLover Read utiliza 0 cookies publicitarias, 0 analítica de terceros y 0 rastreadores de comportamiento.</strong> Emplea únicamente almacenamiento técnico local del navegador (<code className="text-pink-300 bg-black/60 px-1 py-0.5 rounded">localStorage</code>, <code className="text-pink-300 bg-black/60 px-1 py-0.5 rounded">IndexedDB</code> y caché PWA del Service Worker):
                </p>

                <div className="space-y-1.5 text-[10.5px]">
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                    <strong className="text-emerald-300 block">• Biblioteca y lectura local (IndexedDB / localStorage):</strong>
                    <span className="text-white/75">
                      Libros importados, portadas, progreso, citas, subrayados, notas, marcadores, diario y lista de deseos (<code className="text-pink-300">nl_books</code>, <code className="text-pink-300">nl_quotes</code>, <code className="text-pink-300">nl_highlights</code>, <code className="text-pink-300">nl_bookmarks</code>, <code className="text-pink-300">nl_page_notes</code>, <code className="text-pink-300">nl_journal_entries</code>, <code className="text-pink-300">nl_wishlist_books</code>, <code className="text-pink-300">nl_collections</code>).
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                    <strong className="text-pink-300 block">• Personalización y Modo Niños:</strong>
                    <span className="text-white/75">
                      Tema visual, tipografía, modo noche, estilo/decoración/fondo de estantería (<code className="text-pink-300">nl_theme</code>, <code className="text-pink-300">nl_font</code>, <code className="text-pink-300">nl_night_mode</code>, <code className="text-pink-300">nl_shelf_style</code>, <code className="text-pink-300">nl_shelf_decor_v1</code>, <code className="text-pink-300">nl_shelf_bg_config</code>) y ajustes del Modo Niños (<code className="text-pink-300">nl_kids_mode_v1</code>: activado, rango de edad, apodo opcional y filtro seguro).
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                    <strong className="text-amber-300 block">• Membresía y consentimiento legal:</strong>
                    <span className="text-white/75">
                      Estado VIP local (<code className="text-amber-300">nl_vip_subscription</code>), preferencia de cookies (<code className="text-emerald-300">consentimiento_privacidad</code>, <code className="text-emerald-300">consentimiento_privacidad_modo</code>) y registro técnico de aceptación (<code className="text-amber-300">nl_legal_consent_logs</code>).
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
                  <span className="text-[10.5px] text-white/75">
                    Preferencia actual:{' '}
                    <strong className="text-emerald-300">
                      {cookiePreference === 'essential'
                        ? 'Solo esenciales'
                        : cookiePreference === 'all'
                        ? 'Aceptación completa'
                        : 'Pendiente de elección'}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetCookies}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-white transition cursor-pointer"
                  >
                    Cambiar preferencia de cookies
                  </button>
                </div>
              </div>

              <div className="bg-black/40 border border-white/10 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-[var(--accent-pink)] mb-1 flex items-center gap-1.5">
                  <span>2.</span> Servicios Externos Opcionales (Solo Bajo tu Acción)
                </h4>
                <p className="text-[11px] text-white/80 mb-2">
                  Solo cuando usas pagos, búsqueda de portadas o tasa BCV, tu navegador se conecta directamente a estos servicios bajo sus propias políticas:
                </p>
                <div className="space-y-2 text-[11px] text-white/80">
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                    <strong className="text-amber-300">🅿️ PayPal:</strong> Al abrir el checkout oficial de PayPal, esta plataforma emplea sus propias cookies estrictamente necesarias para procesar tu suscripción, prevenir fraudes y autenticar tu cuenta.
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                    <strong className="text-emerald-300">⚡ Supabase, Zoho Mail y WhatsApp:</strong> Supabase almacena de forma privada la verificación de códigos VIP, reportes de Pago Móvil y registro de consentimiento; Zoho Mail se usa únicamente para enviarte tu código VIP por correo; y el botón de WhatsApp abre un chat directo opcional con soporte.
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/5">
                    <strong className="text-pink-300">📚 Google Books / Apple Books / Open Library / DolarAPI / Google Fonts:</strong> Se consultan únicamente para obtener portadas/sinopsis solicitadas por ti, tipografías y tasa BCV referencial.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. POLÍTICA DE CANCELACIÓN Y REEMBOLSO */}
          {activeTab === 'refund' && (
            <div className="space-y-4">
              <div className="bg-black/40 border border-amber-400/40 p-4 rounded-2xl space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                  <span className="text-xl">💸</span>
                  <h4 className="font-bold text-sm text-amber-300">
                    Política de Cancelación y Reembolso
                  </h4>
                </div>

                {/* 1. Política de Bienes Digitales */}
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-400/30 space-y-1.5">
                  <h5 className="font-bold text-xs text-amber-300 flex items-center gap-1.5">
                    <span>1.</span> Naturaleza Digital y Regla General de Reembolsos
                  </h5>
                  <p className="text-[11px] text-white/90 leading-relaxed">
                    El acceso promocional <strong>«Rumbo al 2027»</strong> (vigente hasta el 31 de diciembre de 2026) es completamente gratuito y <strong>no genera ningún cobro ni renovación</strong>. En planes de pago, al tratarse de acceso digital con desbloqueo inmediato, por regla general <strong>no se realizan reembolsos por cambio de opinión ni prorrateos</strong> por días no utilizados de un ciclo mensual ya iniciado, sin perjuicio de los derechos irrenunciables que reconozca la normativa de protección al consumidor aplicable en tu jurisdicción.
                  </p>
                </div>

                {/* 2. Cancelación de la Suscripción */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-2">
                  <h5 className="font-bold text-xs text-amber-300 flex items-center gap-1.5">
                    <span>2.</span> Cancelación de la Suscripción y Modalidades
                  </h5>
                  <p className="text-[11px] text-white/80 leading-relaxed">
                    El usuario mantiene el control sobre su membresía mensual ($2.00 USD/mes) según el método elegido:
                  </p>
                  <ul className="list-disc list-inside space-y-1.5 text-[11px] text-white/80 pl-1">
                    <li>
                      <strong>PayPal (3 días de prueba gratis y renovación automática):</strong> Si cancelas directamente en tu cuenta de{' '}
                      <a
                        href="https://www.paypal.com/myaccount/autopay/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-amber-300 underline hover:text-white"
                      >
                        PayPal (Pagos automáticos / Suscripciones)
                      </a>{' '}
                      antes de concluir los 3 días de prueba, no se realizará ningún cargo. Si cancelas luego, no se cobrará el siguiente mes y conservarás el VIP hasta terminar el periodo pagado. <em>Nota: pulsar «Cancelar VIP» dentro de la app solo apaga el modo VIP en este dispositivo y no detiene los cobros en PayPal.</em>
                    </li>
                    <li>
                      <strong>Pago Móvil Venezuela (30 días sin renovación automática):</strong> Es un pago único manual de 30 días en Bolívares a tasa BCV; no genera cobros automáticos ni requiere cancelación posterior.
                    </li>
                  </ul>
                </div>

                {/* 3. Excepciones Garantizadas y Soporte */}
                <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-400/30 space-y-1.5">
                  <h5 className="font-bold text-xs text-blue-300 flex items-center gap-1.5">
                    <span>3.</span> Garantía ante Fallos Técnicos o Cobros Duplicados
                  </h5>
                  <p className="text-[11px] text-white/90 leading-relaxed">
                    Si realizaste un pago por PayPal o Pago Móvil y ocurrió un <strong>error técnico de entrega, pago no acreditado o cobro duplicado involuntario</strong>, contáctanos dentro de los 14 días siguientes a{' '}
                    <a 
                      href="mailto:nekolover.online@nekolover.online" 
                      className="text-amber-300 underline font-mono font-bold hover:text-white"
                    >
                      nekolover.online@nekolover.online
                    </a>{' '}
                    o por WhatsApp (+58 412-8432704) adjuntando tu comprobante o número de referencia. Verificaremos la transacción para activar tu acceso manualmente o reembolsar el cobro duplicado o no suministrado.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 5. REGISTRO DE CONSENTIMIENTO (AUDIT LOG) */}
          {activeTab === 'audit' && (
            <div className="space-y-3">
              <div className="bg-black/40 border border-amber-400/30 p-3.5 rounded-2xl">
                <h4 className="font-bold text-sm text-amber-300 mb-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>Tu Registro de Consentimiento Legal</span>
                </h4>
                <p className="text-[11px] text-white/80 leading-relaxed">
                  Para tu garantía y cumplimiento de las leyes de privacidad, guardamos constancia técnica de cuándo y cómo aceptaste cada término en este dispositivo.
                </p>
              </div>

              {consentLogs.length === 0 ? (
                <div className="text-center py-8 bg-black/30 rounded-2xl border border-white/5 space-y-2">
                  <span className="text-3xl">📜</span>
                  <p className="text-xs text-[var(--text-muted)]">
                    Aún no se ha registrado un consentimiento explícito en este dispositivo.
                  </p>
                  <p className="text-[10px] text-white/50">
                    Aparecerá aquí cuando aceptes el cartel de cookies o las casillas del checkout VIP.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {consentLogs.map((log) => (
                    <div key={log.id} className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-amber-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>
                            {log.consentType === 'vip_checkout_paypal'
                              ? 'Checkout PayPal VIP ($2/mes)'
                              : log.consentType === 'vip_checkout_pago_movil'
                                ? 'Checkout Pago Móvil VIP ($2/mes)'
                                : 'Cartel de Cookies & Privacidad'}
                          </span>
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)] font-mono">
                          {log.formattedDate}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1 text-[10px] text-white/80 pt-1 border-t border-white/5">
                        <span>• Términos Aceptados: <strong>{log.termsAccepted ? 'Sí' : 'No'}</strong></span>
                        <span>• Privacidad Aceptada: <strong>{log.privacyAccepted ? 'Sí' : 'No'}</strong></span>
                        <span>• Política Reembolso: <strong>{log.refundPolicyAccepted ? 'Sí' : 'No'}</strong></span>
                        <span>• Versión Legal: <strong>{log.legalVersion}</strong></span>
                        {log.cookiePreference && (
                          <span className="col-span-2">
                            • Preferencia de Cookies:{' '}
                            <strong>{log.cookiePreference === 'essential' ? 'Solo esenciales' : 'Aceptación completa'}</strong>
                          </span>
                        )}
                      </div>

                      {log.email && (
                        <div className="text-[10px] text-[var(--accent-pink)]">
                          Correo asociado: <span className="font-mono text-white">{log.email}</span>
                        </div>
                      )}

                      <div className="text-[9px] text-[var(--text-muted)] font-mono truncate">
                        ID: {log.id} | Fecha ISO: {log.isoDate}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-black/60 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
          <span className="text-[10px] text-[var(--text-muted)]">
            🔒 Transparencia RGPD, ePrivacy, protección de menores (Modo Niños) y consumo digital.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black font-cute font-bold rounded-xl shadow-md hover:opacity-90 active:scale-95 transition"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
