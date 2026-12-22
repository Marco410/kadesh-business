"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  CheckmarkCircle01Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Delete02Icon,
  EyeIcon,
  FlashIcon,
  Settings02Icon,
  ViewOffIcon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { ToneIcon } from "kadesh/components/app-shell";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { skipPollWhenHidden } from "kadesh/utils/pageVisibility";
import {
  COMPANY_WHATSAPP_SETTINGS_QUERY,
  COMPANY_WHATSAPP_WEBHOOK_INFO_QUERY,
  TEST_COMPANY_WHATSAPP_CONNECTION_MUTATION,
  UPDATE_COMPANY_WHATSAPP_SETTINGS_MUTATION,
  type CompanyWhatsappSettingsResponse,
  type CompanyWhatsappSettingsVariables,
  type CompanyWhatsappWebhookInfoResponse,
  type CompanyWhatsappWebhookInfoVariables,
  type TestCompanyWhatsappConnectionResponse,
  type TestCompanyWhatsappConnectionVariables,
  type UpdateCompanyWhatsappSettingsResponse,
  type UpdateCompanyWhatsappSettingsVariables,
} from "./queries";
import { WhatsAppChatImportSection } from "./WhatsAppChatImportSection";
import { WhatsAppConnectWizard } from "./WhatsAppConnectWizard";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  CARD_TITLE_CLASS,
  CARD_TITLE_ROW_CLASS,
  CODE_CLASS,
  CONFIG_CARD_CLASS,
  CONNECTION_TONE,
  DANGER_PILL_CLASS,
  DANGER_TEXT_BUTTON_CLASS,
  FORM_LABEL_CLASS,
  GHOST_PILL_CLASS,
  INPUT_CLASS,
  MINI_ICON_BUTTON_CLASS,
  SECRET_TOGGLE_CLASS,
  SECTION_TONE,
  SMALL_GHOST_PILL_CLASS,
  SPINNER_CLASS,
  inkPillClass,
  noticeClass,
  toneChipClass,
  type ConnectionState,
} from "./whatsappStyles";

export interface WhatsAppConfigTabProps {
  companyId: string | null;
}

/** Status pill of the connection (the page title already carries the Beta tag). */
const CONNECTION_LABEL: Record<ConnectionState, string> = {
  connected: "Conectado",
  pending: "Pendiente de Meta",
  error: "Con error",
  off: "Sin conectar",
};

/** Botón pequeño para copiar un valor de la guía (URL del webhook, verify token, etc.). */
function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={MINI_ICON_BUTTON_CLASS}
      aria-label={copied ? `${label} copiado` : `Copiar ${label}`}
    >
      <HugeiconsIcon
        icon={copied ? CheckmarkCircle01Icon : Copy01Icon}
        className="size-3.5"
      />
    </button>
  );
}

function HealthRow({ ok, label, hint }: { ok: boolean; label: string; hint?: string }) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className={`mt-px grid size-5 shrink-0 place-items-center rounded-full ${
          ok ? "bg-tint-green text-tint-green-fg" : "bg-tint-amber text-tint-amber-fg"
        }`}
      >
        <HugeiconsIcon icon={ok ? CheckmarkCircle02Icon : Alert02Icon} size={13} />
      </span>
      <span className="text-dash-ink">
        {label}
        {hint ? <span className="mt-0.5 block text-xs text-dash-muted">{hint}</span> : null}
      </span>
    </li>
  );
}

/** Cada cuánto se revisa mientras se espera algo de Meta (plantilla o primer mensaje). */
const WAITING_ON_META_POLL_MS = 20_000;

/**
 * Conectar WhatsApp Business (Cloud API de Meta) a la empresa: BYOK, cada empresa trae su
 * propia App de Meta. Mismo patrón de UI que AiSettingsSection (guardar / probar / quitar).
 */
export function WhatsAppConfigTab({ companyId }: WhatsAppConfigTabProps) {
  const { data, loading, refetch, startPolling, stopPolling } = useQuery<
    CompanyWhatsappSettingsResponse,
    CompanyWhatsappSettingsVariables
  >(COMPANY_WHATSAPP_SETTINGS_QUERY, {
    variables: { id: companyId ?? "" },
    skip: !companyId,
    skipPollAttempt: skipPollWhenHidden,
  });

  const saved = data?.saasCompany ?? null;

  // Solo se sondea mientras hay algo que esperar: que Meta apruebe la plantilla de inicio (creada
  // sola al probar la conexión) o que llegue el primer mensaje real por el webhook. Antes se
  // pedía cada 20 s siempre, aunque todo estuviera ya en verde.
  const waitingOnMeta =
    Boolean(saved?.whatsappConnectedAt) &&
    (saved?.whatsappTemplateStatus === "pending" ||
      Boolean(saved?.whatsappWebhookConfiguredAt && !saved?.whatsappLastWebhookAt));
  useEffect(() => {
    if (!waitingOnMeta) return;
    startPolling(WAITING_ON_META_POLL_MS);
    return () => stopPolling();
  }, [waitingOnMeta, startPolling, stopPolling]);

  // Callback URL + Verify Token del webhook: nunca hardcodeados aquí, se piden autenticados
  // (ver COMPANY_WHATSAPP_WEBHOOK_INFO_QUERY) y solo se resuelven para quien ya puede
  // administrar el WhatsApp de esta empresa (canManageCompanyWhatsapp en el backend).
  const { data: webhookInfoData } = useQuery<
    CompanyWhatsappWebhookInfoResponse,
    CompanyWhatsappWebhookInfoVariables
  >(COMPANY_WHATSAPP_WEBHOOK_INFO_QUERY, {
    variables: { companyId: companyId ?? "" },
    skip: !companyId,
  });
  const webhookInfo = webhookInfoData?.companyWhatsappWebhookInfo ?? null;

  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [businessAccountId, setBusinessAccountId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [showSecrets, setShowSecrets] = useState(false);
  const [showWebhookToken, setShowWebhookToken] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [formError, setFormError] = useState("");
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  // Motivo real (de Meta) de que no se creó la plantilla. Solo llega en la respuesta de la
  // prueba de conexión (no se guarda en el back), así que vive aquí hasta la siguiente prueba.
  const [templateError, setTemplateError] = useState<string | null>(null);

  useApplyOnKeyChange(
    [
      saved?.id,
      saved?.whatsappPhoneNumberId,
      saved?.whatsappBusinessAccountId,
      saved?.whatsappTokenPreview,
      saved?.whatsappConnectedAt,
    ].join("\0"),
    () => {
      setPhoneNumberId(saved?.whatsappPhoneNumberId ?? "");
      setBusinessAccountId(saved?.whatsappBusinessAccountId ?? "");
      setAccessToken("");
      setAppSecret("");
      setShowSecrets(false);
      setConfirmClear(false);
      setFormError("");
      // testResult NO se limpia aquí: un test exitoso actualiza whatsappConnectedAt en el
      // backend (ver testCompanyWhatsappConnection.ts), y el refetch de handleTestConnection
      // vuelve a disparar esta sincronización — si limpiáramos testResult aquí, el mensaje de
      // "Conexión OK" desaparecería solo justo después de aparecer. Ya se limpia explícitamente
      // al iniciar cada prueba nueva.
    },
  );

  const [updateSettings, { loading: saving }] = useMutation<
    UpdateCompanyWhatsappSettingsResponse,
    UpdateCompanyWhatsappSettingsVariables
  >(UPDATE_COMPANY_WHATSAPP_SETTINGS_MUTATION);

  const [testConnection, { loading: testing }] = useMutation<
    TestCompanyWhatsappConnectionResponse,
    TestCompanyWhatsappConnectionVariables
  >(TEST_COMPANY_WHATSAPP_CONNECTION_MUTATION);

  const isConnected = Boolean(saved?.whatsappConnectedAt);
  const templateStatus = saved?.whatsappTemplateStatus ?? "none";
  const busy = saving || testing;

  const isDirty = Boolean(
    saved &&
      (phoneNumberId.trim() !== (saved.whatsappPhoneNumberId ?? "") ||
        businessAccountId.trim() !== (saved.whatsappBusinessAccountId ?? "") ||
        accessToken.trim() !== "" ||
        appSecret.trim() !== ""),
  );

  const persist = async (overrides?: { clear?: boolean }) => {
    if (!companyId) return;
    setFormError("");

    const input = overrides?.clear
      ? {
          companyId,
          phoneNumberId: "",
          businessAccountId: "",
          accessToken: "",
          appSecret: "",
        }
      : {
          companyId,
          phoneNumberId: phoneNumberId.trim(),
          businessAccountId: businessAccountId.trim(),
          ...(accessToken.trim() ? { accessToken: accessToken.trim() } : {}),
          ...(appSecret.trim() ? { appSecret: appSecret.trim() } : {}),
        };

    try {
      const result = await updateSettings({ variables: { input } });
      const payload = result.data?.updateCompanyWhatsappSettings;
      if (!payload?.success) {
        const message = payload?.message || "No se pudo guardar la configuración.";
        setFormError(message);
        sileo.error({ title: message });
        return;
      }
      setAccessToken("");
      setAppSecret("");
      setConfirmClear(false);
      await refetch();
      sileo.success({ title: payload.message || "Configuración de WhatsApp guardada" });
    } catch (err) {
      const message =
        friendlyErrorText(err, "No se pudo guardar la configuración.");
      setFormError(message);
      sileo.error({ title: message });
    }
  };

  const handleClear = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    await persist({ clear: true });
  };

  const handleTestConnection = async () => {
    if (!companyId || isDirty) return;
    setTestResult(null);
    setTemplateError(null);
    try {
      const result = await testConnection({ variables: { companyId } });
      const payload = result.data?.testCompanyWhatsappConnection;
      const success = payload?.success ?? false;
      const message = success
        ? `Conexión OK: ${payload?.displayPhoneNumber || "número verificado"}`
        : payload?.message || "No se pudo probar la conexión.";
      setTestResult({ success, message });
      setTemplateError(payload?.templateError ?? null);
      success ? sileo.success({ title: message }) : sileo.error({ title: message });
      if (success) await refetch();
    } catch (err) {
      const message = friendlyErrorText(err, "No se pudo probar la conexión.");
      setTestResult({ success: false, message });
      sileo.error({ title: message });
    }
  };

  if (loading && !saved) {
    return (
      <div className={`${CONFIG_CARD_CLASS} flex items-center justify-center py-16`}>
        <span className={`${SPINNER_CLASS} size-8`} />
      </div>
    );
  }

  // Status pill: green when everything works, amber while waiting on Meta (template pending or
  // no real message yet), red when the template was rejected or could not be created.
  const connectionState: ConnectionState = !isConnected
    ? "off"
    : templateStatus === "rejected" || templateStatus === "none"
      ? "error"
      : waitingOnMeta
        ? "pending"
        : "connected";

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <section className={CONFIG_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className={CARD_TITLE_ROW_CLASS}>
            <ToneIcon icon={WhatsappIcon} tone={SECTION_TONE} size="card" />
            <h3 className={CARD_TITLE_CLASS}>Conexión con Meta</h3>
          </div>
          <span className={toneChipClass(CONNECTION_TONE[connectionState])}>
            <span aria-hidden="true" className="size-[6px] shrink-0 rounded-full bg-current" />
            {CONNECTION_LABEL[connectionState]}
          </span>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-dash-muted">
          Conecta tu propia cuenta de WhatsApp Business (Cloud API de Meta) para mandar y
          recibir mensajes con tus leads desde el CRM.
        </p>

      {!isConnected && (
        <div className={`${noticeClass("amber")} mt-4`}>
          <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            <strong>Antes de conectar tu número:</strong> si ya lo usas en la app normal de
            WhatsApp, exporta cada conversación que quieras conservar (en el chat, menú → Más →
            Exportar chat). Al mover un número a la Cloud API de Meta dejas de poder usarlo en
            la app normal, así que después no vas a poder sacar ese historial. Luego sube esos
            archivos en &quot;Importar historial de chats&quot;, más abajo.
          </p>
        </div>
      )}

      {isConnected && (
        <div className={`${noticeClass("green", "center")} mt-4`}>
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} className="shrink-0" />
          <span>
            Conectado
            {saved?.whatsappDisplayPhoneNumber ? (
              <>
                {" — "}
                <span className="font-k-mono tabular-nums">{saved.whatsappDisplayPhoneNumber}</span>
              </>
            ) : null}
            {saved?.whatsappConnectedAt
              ? ` (actualizado ${formatDateShort(saved.whatsappConnectedAt)})`
              : ""}
          </span>
        </div>
      )}

      {isConnected && templateStatus !== "approved" && (
        <div className={`${noticeClass(templateStatus === "rejected" ? "red" : "amber")} mt-3`}>
          <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            {templateStatus === "rejected" ? (
              <>
                La plantilla para iniciar conversaciones con leads nuevos fue{" "}
                <strong>rechazada por Meta</strong>. Contacta a soporte de Kadesh para
                resolverlo — mientras tanto solo podrás contestar a leads que ya te
                escribieron.
              </>
            ) : templateStatus === "pending" ? (
              <>
                La plantilla para iniciar conversaciones con leads nuevos está{" "}
                <strong>pendiente de aprobación de Meta</strong> (puede tardar de minutos a un
                par de días). Mientras tanto solo podrás contestar a leads que ya te
                escribieron.
                <span className="mt-1 block">
                  Si en WhatsApp Manager ya te aparece aprobada, dale a{" "}
                  <strong>&quot;Probar conexión&quot;</strong> para actualizar el estado aquí.
                </span>
              </>
            ) : (
              <>
                No se pudo crear la plantilla para iniciar conversaciones. Vuelve a darle{" "}
                <strong>&quot;Probar conexión&quot;</strong> para reintentarlo.
                {templateError ? (
                  <>
                    {" "}
                    <span className="mt-1 block">
                      Meta respondió: <em>{templateError}</em>
                    </span>
                  </>
                ) : null}
              </>
            )}
          </p>
        </div>
      )}

      {formError && (
        <div className={`${noticeClass("red", "block")} mt-4 font-medium`}>
          {formError}
        </div>
      )}

      {isConnected && (
        <div className="mt-4 rounded-2xl border border-dash-line bg-dash-surface-2 p-4 text-sm">
          <p className={CARD_TITLE_CLASS}>Estado de la conexión</p>
          <ul className="mt-3 space-y-2">
            <HealthRow ok label="Conexión" />
            <HealthRow
              ok={Boolean(saved?.whatsappWebhookConfiguredAt)}
              label="Webhook configurado"
              hint={saved?.whatsappWebhookConfiguredAt ? undefined : "Configúralo a mano (ver Configuración manual)."}
            />
            <HealthRow
              ok={Boolean(saved?.whatsappLastWebhookAt)}
              label="Mensajes reales recibidos"
              hint={
                saved?.whatsappLastWebhookAt
                  ? `Último: ${formatDateShort(saved.whatsappLastWebhookAt)}`
                  : saved?.whatsappWebhookConfiguredAt
                    ? "Aún no llega ninguno. ¿Publicaste la App en modo Live? (paso 5)"
                    : undefined
              }
            />
            <HealthRow
              ok={templateStatus === "approved"}
              label={`Plantilla de inicio: ${
                templateStatus === "approved"
                  ? "aprobada"
                  : templateStatus === "pending"
                    ? "pendiente de Meta"
                    : templateStatus === "rejected"
                      ? "rechazada"
                      : "no creada"
              }`}
              hint={templateStatus === "none" && templateError ? templateError : undefined}
            />
          </ul>
          <p className="mt-3 text-xs text-dash-muted">
            Meta pide un método de pago en tu cuenta de WhatsApp Business para las plantillas de
            inicio de conversación; el cobro es directo de Meta a tu tarjeta.
          </p>
        </div>
      )}

      {isConnected && (
        <div className="mt-4 flex justify-end">
            {confirmClear ? (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <span className="text-sm text-dash-muted">¿Quitar la conexión?</span>
                <button
                  type="button"
                  onClick={() => void handleClear()}
                  disabled={busy}
                  className={DANGER_PILL_CLASS}
                >
                  Sí, quitar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  disabled={busy}
                  className={SMALL_GHOST_PILL_CLASS}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={busy}
                className={DANGER_TEXT_BUTTON_CLASS}
              >
                <HugeiconsIcon icon={Delete02Icon} size={16} />
                Quitar conexión
              </button>
            )}
        </div>
      )}
      </section>

      {companyId && (
        <WhatsAppConnectWizard
          companyId={companyId}
          saved={saved}
          onConnected={async () => {
            await refetch();
          }}
        />
      )}

      <details className={`${CONFIG_CARD_CLASS} group`}>
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl [&::-webkit-details-marker]:hidden">
          <ToneIcon icon={Settings02Icon} tone="gray" size="card" />
          <span className={`${CARD_TITLE_CLASS} flex-1`}>Configuración manual (avanzado)</span>
          <span aria-hidden="true" className="font-k-mono text-sm text-dash-muted transition-transform group-open:rotate-45">+</span>
        </summary>
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="wa-phone-number-id" className={FORM_LABEL_CLASS}>
            Phone Number ID
          </label>
          <input
            id="wa-phone-number-id"
            type="text"
            value={phoneNumberId}
            onChange={(e) => setPhoneNumberId(e.target.value)}
            disabled={busy}
            placeholder="Ej. 109876543210987"
            className={`${INPUT_CLASS} font-k-mono`}
          />
          <p className="mt-1.5 text-xs text-dash-muted">
            Tu App → WhatsApp → Configuración de la API, campo &quot;De&quot;.
          </p>
        </div>

        <div>
          <label htmlFor="wa-waba-id" className={FORM_LABEL_CLASS}>
            WhatsApp Business Account ID
          </label>
          <input
            id="wa-waba-id"
            type="text"
            value={businessAccountId}
            onChange={(e) => setBusinessAccountId(e.target.value)}
            disabled={busy}
            placeholder="Ej. 123456789012345"
            className={`${INPUT_CLASS} font-k-mono`}
          />
          <p className="mt-1.5 text-xs text-dash-muted">
            Mismo panel, arriba a la derecha: &quot;ID de la cuenta de WhatsApp Business&quot;.
          </p>
        </div>

        <div>
          <label htmlFor="wa-access-token" className={FORM_LABEL_CLASS}>
            Access Token
          </label>
          <div className="relative">
            <input
              id="wa-access-token"
              type={showSecrets ? "text" : "password"}
              value={accessToken}
              onChange={(e) => {
                setAccessToken(e.target.value);
                setConfirmClear(false);
              }}
              autoComplete="new-password"
              spellCheck={false}
              disabled={busy}
              placeholder={
                saved?.whatsappTokenPreview
                  ? `Guardado: ${saved.whatsappTokenPreview}`
                  : "Pega el access token permanente"
              }
              className={`${INPUT_CLASS} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowSecrets((prev) => !prev)}
              className={SECRET_TOGGLE_CLASS}
              aria-label={showSecrets ? "Ocultar" : "Mostrar"}
            >
              <HugeiconsIcon icon={showSecrets ? ViewOffIcon : EyeIcon} className="size-5" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-dash-muted">
            Configuración de la empresa → Usuarios del sistema → genera uno permanente con
            los permisos <code className={CODE_CLASS}>whatsapp_business_messaging</code> y{" "}
            <code className={CODE_CLASS}>whatsapp_business_management</code>. Déjalo vacío para conservar el actual.
          </p>
        </div>

        <div>
          <label htmlFor="wa-app-secret" className={FORM_LABEL_CLASS}>
            App Secret
          </label>
          <input
            id="wa-app-secret"
            type={showSecrets ? "text" : "password"}
            value={appSecret}
            onChange={(e) => {
              setAppSecret(e.target.value);
              setConfirmClear(false);
            }}
            autoComplete="new-password"
            spellCheck={false}
            disabled={busy}
            placeholder={isConnected ? "Guardado" : "App Secret de tu App de Meta"}
            className={INPUT_CLASS}
          />
          <p className="mt-1.5 text-xs text-dash-muted">
            Configuración de la app → Básica → Mostrar, junto a &quot;Clave secreta de la
            aplicación&quot;. Verifica la firma de los mensajes entrantes. Déjalo vacío para
            conservar el actual.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Ink: the screen's one orange is «Conectar» in the guide. */}
        <button
          type="button"
          onClick={() => void persist()}
          disabled={busy || !isDirty}
          className={inkPillClass("lg")}
        >
          {saving ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
              Guardando...
            </>
          ) : (
            "Guardar configuración"
          )}
        </button>
        <button
          type="button"
          onClick={() => void handleTestConnection()}
          disabled={busy || isDirty || !isConnected}
          className={`${GHOST_PILL_CLASS} h-11 px-5 text-sm`}
        >
          {testing ? (
            <>
              <span className={`${SPINNER_CLASS} size-4`} />
              Probando...
            </>
          ) : (
            <>
              <HugeiconsIcon icon={FlashIcon} size={16} />
              Probar conexión
            </>
          )}
        </button>
      </div>
      {isDirty && (
        <p className="mt-2 text-xs text-dash-muted">
          Guarda los cambios para poder probar la conexión con la configuración nueva.
        </p>
      )}
      {testResult && (
        <div className={`${noticeClass(testResult.success ? "green" : "red", "block")} mt-5`}>
          {testResult.message}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-dash-line bg-dash-surface-2 p-4 text-sm leading-relaxed text-dash-muted">
        <p className="font-k-display font-semibold text-dash-ink">Webhook (solo si Kadesh no pudo configurarlo)</p>
        <p className="mt-1">
          En <strong>WhatsApp → Configuración → Webhook</strong> de tu App, usa esta Callback URL y
          Verify Token, guarda y suscríbete al campo <code className={CODE_CLASS}>messages</code>.
        </p>
        {webhookInfo?.success && webhookInfo.webhookUrl && webhookInfo.verifyToken ? (
          <div className="mt-3 space-y-2">
            <span className="flex min-w-0 items-center gap-1.5 rounded-xl border border-dash-line bg-dash-surface py-1 pl-3 pr-1">
              <code className="min-w-0 flex-1 select-all break-all font-k-mono text-[0.78rem] text-dash-ink">{webhookInfo.webhookUrl}</code>
              <CopyButton value={webhookInfo.webhookUrl} label="URL del webhook" />
            </span>
            <span className="flex min-w-0 items-center gap-1.5 rounded-xl border border-dash-line bg-dash-surface py-1 pl-3 pr-1">
              <code className="min-w-0 flex-1 select-all break-all font-k-mono text-[0.78rem] text-dash-ink">
                {showWebhookToken ? webhookInfo.verifyToken : "\u2022".repeat(24)}
              </code>
              <button
                type="button"
                onClick={() => setShowWebhookToken((prev) => !prev)}
                className={MINI_ICON_BUTTON_CLASS}
                aria-label={showWebhookToken ? "Ocultar Verify Token" : "Mostrar Verify Token"}
              >
                <HugeiconsIcon icon={showWebhookToken ? ViewOffIcon : EyeIcon} className="size-3.5" />
              </button>
              <CopyButton value={webhookInfo.verifyToken} label="Verify Token" />
            </span>
          </div>
        ) : (
          <p className="mt-2 italic">Pídeselos a tu contacto en Kadesh.</p>
        )}
      </div>
      </details>

      <WhatsAppChatImportSection />
    </div>
  );
}
