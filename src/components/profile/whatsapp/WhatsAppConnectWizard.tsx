"use client";

import { useState, type ReactNode } from "react";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  CheckmarkCircle01Icon,
  Copy01Icon,
  EyeIcon,
  PlugSocketIcon,
  Tick02Icon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import {
  DISCOVER_WHATSAPP_ACCOUNT_MUTATION,
  type CompanyWhatsappSettings,
  type DiscoverWhatsappAccountResponse,
  type DiscoverWhatsappAccountResult,
  type DiscoverWhatsappAccountVariables,
} from "./queries";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { ToneIcon } from "kadesh/components/app-shell";
import {
  ACCENT_BLOCK_PILL_CLASS,
  CARD_TITLE_CLASS,
  CODE_CLASS,
  CONFIG_CARD_CLASS,
  FORM_LABEL_CLASS,
  INK_LINK_CLASS,
  INPUT_CLASS,
  OPTION_ROW_CLASS,
  SECRET_TOGGLE_CLASS,
  SMALL_GHOST_PILL_CLASS,
  STEP_DONE_CLASS,
  STEP_NUMBER_CLASS,
  STEP_TITLE_CLASS,
  noticeClass,
} from "./whatsappStyles";

const META_APPS_URL = "https://developers.facebook.com/apps";

/**
 * Instrucciones para reenviar a quien administra el Meta de la empresa (pasos 2 a 5).
 * NO incluyen el Verify Token: Kadesh configura el webhook por API y el token nunca sale
 * escrito en el front.
 */
const TECH_CONTACT_INSTRUCTIONS = `Necesito conectar WhatsApp Business a Kadesh. Te pido estos pasos en Meta:

1. En ${META_APPS_URL} crea una App de tipo "Empresa" y agrégale el producto WhatsApp.
2. En la App: Configuración de la app → Básica. Pásame el "ID de la aplicación" (App ID) y la "Clave secreta de la aplicación" (App Secret, botón Mostrar).
3. En business.facebook.com → Configuración de la empresa → Usuarios del sistema: crea un usuario Admin, asígnale esta App y la cuenta de WhatsApp Business, y genera un token PERMANENTE (sin fecha de expiración) con los DOS permisos: whatsapp_business_messaging y whatsapp_business_management. Pásame el token.
4. Publica la App (arriba en el panel de la App, cambia de "Desarrollo" a "Publicada / Live"). Meta pedirá la URL de una política de privacidad. Sin este paso no llegan los mensajes reales.
5. Agrega un método de pago en la cuenta de WhatsApp Business (Meta lo pide para las plantillas de inicio de conversación).`;

/** Numbered step: ink circle; once the step is done (from the saved connection), a green check. */
function Step({
  n,
  title,
  done = false,
  children,
}: {
  n: number;
  title: string;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-3">
      {done ? (
        <span className={STEP_DONE_CLASS} title="Listo">
          <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2.2} />
          <span className="sr-only">Paso {n} listo</span>
        </span>
      ) : (
        <span className={STEP_NUMBER_CLASS}>{n}</span>
      )}
      <div className="min-w-0 flex-1">
        <p className={`${STEP_TITLE_CLASS} pt-1`}>{title}</p>
        <div className="mt-2 space-y-3 text-sm leading-relaxed text-dash-muted">
          {children}
        </div>
      </div>
    </li>
  );
}

export interface WhatsAppConnectWizardProps {
  companyId: string;
  saved: CompanyWhatsappSettings | null;
  onConnected: () => Promise<unknown> | void;
}

/**
 * Asistente guiado: el usuario pega App ID, App Secret y un token; Kadesh descubre el WABA y
 * el número, configura el webhook por API y crea la plantilla. Publicar la App (modo Live) sigue
 * siendo un paso manual en Meta.
 */
export function WhatsAppConnectWizard({
  companyId,
  saved,
  onConnected,
}: WhatsAppConnectWizardProps) {
  const [appId, setAppId] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [showSecrets, setShowSecrets] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<DiscoverWhatsappAccountResult | null>(null);

  const [discover, { loading }] = useMutation<
    DiscoverWhatsappAccountResponse,
    DiscoverWhatsappAccountVariables
  >(DISCOVER_WHATSAPP_ACCOUNT_MUTATION);

  const isConnected = Boolean(saved?.whatsappConnectedAt);
  const canSubmit = appId.trim() && appSecret.trim() && accessToken.trim();

  const run = async (phoneNumberId?: string) => {
    if (!canSubmit) return;
    setResult(null);
    try {
      const res = await discover({
        variables: {
          input: {
            companyId,
            appId: appId.trim(),
            appSecret: appSecret.trim(),
            accessToken: accessToken.trim(),
            ...(phoneNumberId ? { phoneNumberId } : {}),
          },
        },
      });
      const payload = res.data?.discoverWhatsappAccount;
      if (!payload) return;
      setResult(payload);
      if (payload.needsSelection) return;
      if (payload.success) {
        setAppSecret("");
        setAccessToken("");
        await onConnected();
        sileo.success({ title: `Conectado: ${payload.displayPhoneNumber ?? "WhatsApp"}` });
      } else {
        sileo.error({ title: payload.message });
      }
    } catch (err) {
      const message = friendlyErrorText(err, "No se pudo conectar.");
      setResult({
        success: false,
        message,
        detail: null,
        needsSelection: false,
        phoneOptions: [],
        displayPhoneNumber: null,
        verifiedName: null,
        webhookConfigured: false,
        webhookError: null,
        templateError: null,
      });
      sileo.error({ title: message });
    }
  };

  const copyInstructions = async () => {
    try {
      await navigator.clipboard.writeText(TECH_CONTACT_INSTRUCTIONS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      sileo.error({ title: "No se pudo copiar. Selecciona el texto manualmente." });
    }
  };

  const label = FORM_LABEL_CLASS;
  // Steps 1–4 end in a connected number; step 5 (App in Live) shows once a real message arrived.
  const setupDone = isConnected;
  const liveDone = Boolean(saved?.whatsappLastWebhookAt);

  return (
    <section className={CONFIG_CARD_CLASS}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <ToneIcon icon={PlugSocketIcon} tone="green" size="card" />
          <h3 className={CARD_TITLE_CLASS}>
            {isConnected ? "Reconectar o cambiar de número" : "Conecta tu WhatsApp en 5 pasos"}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => void copyInstructions()}
          className={`${SMALL_GHOST_PILL_CLASS} max-w-full`}
        >
          <HugeiconsIcon icon={copied ? CheckmarkCircle01Icon : Copy01Icon} className="size-3.5" />
          {copied ? "Copiado" : "Copiar instrucciones para mi contacto técnico"}
        </button>
      </div>

      <ol className="mt-5 space-y-6">
        <Step n={1} title="Prepara tu número" done={setupDone}>
          <p>
            El número no puede seguir activo en la app normal de WhatsApp. Antes, exporta los
            chats que quieras conservar (en el chat: menú → Más → Exportar chat) y súbelos en
            &quot;Importar historial de chats&quot; más abajo.
          </p>
        </Step>

        <Step n={2} title="Crea tu App de Meta" done={setupDone}>
          <p>
            Entra a{" "}
            <a
              href={META_APPS_URL}
              target="_blank"
              rel="noreferrer"
              className={`${INK_LINK_CLASS} font-k-mono text-[0.86em] font-medium underline`}
            >
              developers.facebook.com/apps
            </a>
            , crea una App de tipo <strong>Empresa</strong> y agrégale el producto{" "}
            <strong>WhatsApp</strong>.
          </p>
        </Step>

        <Step n={3} title="Copia el App ID y el App Secret" done={setupDone}>
          <p>
            En tu App: <strong>Configuración de la app → Básica</strong>. El App Secret aparece
            al darle &quot;Mostrar&quot;.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wa-wiz-app-id" className={label}>
                App ID
              </label>
              <input
                id="wa-wiz-app-id"
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                disabled={loading}
                placeholder={saved?.whatsappAppId ? `Actual: ${saved.whatsappAppId}` : "Ej. 1234567890"}
                className={`${INPUT_CLASS} font-k-mono`}
              />
            </div>
            <div>
              <label htmlFor="wa-wiz-app-secret" className={label}>
                App Secret
              </label>
              <input
                id="wa-wiz-app-secret"
                type={showSecrets ? "text" : "password"}
                value={appSecret}
                onChange={(e) => setAppSecret(e.target.value)}
                autoComplete="new-password"
                spellCheck={false}
                disabled={loading}
                placeholder="Clave secreta de la aplicación"
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </Step>

        <Step n={4} title="Genera un token permanente y conecta" done={setupDone}>
          <p>
            En <strong>Configuración de la empresa → Usuarios del sistema</strong>: crea un
            usuario Admin, asígnale esta App y tu cuenta de WhatsApp Business, y genera un token{" "}
            <strong>sin fecha de expiración</strong> con{" "}
            <strong>los dos permisos</strong>: <code className={CODE_CLASS}>whatsapp_business_messaging</code> y{" "}
            <code className={CODE_CLASS}>whatsapp_business_management</code>.
          </p>
          <div>
            <label htmlFor="wa-wiz-token" className={label}>
              Token de acceso
            </label>
            <div className="relative">
              <input
                id="wa-wiz-token"
                type={showSecrets ? "text" : "password"}
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                autoComplete="new-password"
                spellCheck={false}
                disabled={loading}
                placeholder={
                  saved?.whatsappTokenPreview
                    ? `Guardado: ${saved.whatsappTokenPreview}`
                    : "Pega el token permanente"
                }
                className={`${INPUT_CLASS} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowSecrets((p) => !p)}
                className={SECRET_TOGGLE_CLASS}
                aria-label={showSecrets ? "Ocultar" : "Mostrar"}
              >
                <HugeiconsIcon icon={showSecrets ? ViewOffIcon : EyeIcon} className="size-5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void run()}
            disabled={loading || !canSubmit}
            // The screen's one strong orange (Configuración).
            className={`${ACCENT_BLOCK_PILL_CLASS} sm:w-auto`}
          >
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-[#141414] border-t-transparent motion-reduce:animate-none" />
                Conectando...
              </>
            ) : (
              "Conectar"
            )}
          </button>

          {result && !result.success && (
            <div className={noticeClass("red", "block")}>
              <p className="font-medium">{result.message}</p>
              {result.detail && result.detail !== result.message && (
                <p className="mt-1 text-xs opacity-80">Meta respondió: {result.detail}</p>
              )}
            </div>
          )}

          {result?.needsSelection && (
            <div className="rounded-2xl border border-dash-line bg-dash-surface-2 p-4">
              <p className="font-medium text-dash-ink">{result.message}</p>
              <ul className="mt-3 space-y-2">
                {result.phoneOptions.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => void run(o.id)}
                      disabled={loading}
                      className={OPTION_ROW_CLASS}
                    >
                      <span className="min-w-0">
                        <span className="font-k-mono font-semibold tabular-nums text-dash-ink">
                          {o.displayPhoneNumber}
                        </span>
                        {o.verifiedName ? ` — ${o.verifiedName}` : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result?.success && !result.needsSelection && (
            <div className={noticeClass("green", "block")}>
              Encontramos <strong>{result.displayPhoneNumber}</strong>
              {result.verifiedName ? ` (${result.verifiedName})` : ""} y quedó conectado.
              {result.webhookError && (
                <p className="mt-2 text-tint-amber-fg">
                  No pudimos configurar el webhook solos: {result.webhookError} Usa la
                  &quot;Configuración manual (avanzado)&quot; más abajo.
                </p>
              )}
              {result.templateError && (
                <p className="mt-2 text-tint-amber-fg">
                  La plantilla de inicio no se creó: {result.templateError}
                </p>
              )}
            </div>
          )}
        </Step>

        <Step n={5} title="Publica tu App (modo Live)" done={liveDone}>
          <div className={noticeClass("amber")}>
            <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0" />
            <p>
              Arriba en el panel de tu App cambia el modo de <em>Desarrollo</em> a{" "}
              <strong>Publicada / Live</strong>. Mientras esté en desarrollo Meta{" "}
              <strong>no manda al webhook los mensajes reales</strong> y aquí nunca aparecerán,
              aunque todo lo demás esté bien. Meta pedirá la URL de una política de privacidad
              (Configuración de la app → Básica).
            </p>
          </div>
        </Step>
      </ol>
    </section>
  );
}
