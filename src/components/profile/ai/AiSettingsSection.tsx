"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Coins01Icon,
  Delete02Icon,
  EyeIcon,
  FlashIcon,
  UserEdit01Icon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { useRemainingCredits } from "kadesh/components/panel/hooks";
import {
  KADESH_URIM_AI_NAME,
  AI_BILLING_MODE,
  AI_BILLING_MODE_OPTIONS,
  AI_MANAGED_MAX_PER_DAY,
  AI_MANAGED_MAX_PER_MINUTE,
  AI_OUTPUT_TOKEN_WEIGHT,
  AI_PROVIDER_OPTIONS,
  AI_TOKENS_PER_CREDIT,
  DEFAULT_AI_MODELS,
  ONBOARDING_CONTEXT_FIELDS,
  TYPICAL_DIGEST_CREDITS,
  isAiBillingMode,
  isAiProviderKey,
  type AiBillingMode,
  type AiProviderKey,
} from "./constants";
import { ByokApiKeyGuide } from "./ByokApiKeyGuide";
import {
  COMPANY_AI_SETTINGS_QUERY,
  COMPANY_AI_LIVE_QUERY,
  TEST_COMPANY_AI_CONNECTION_MUTATION,
  UPDATE_COMPANY_AI_SETTINGS_MUTATION,
  type CompanyAiSettingsResponse,
  type CompanyAiSettingsVariables,
  type TestCompanyAiConnectionResponse,
  type TestCompanyAiConnectionVariables,
  type UpdateCompanyAiSettingsResponse,
  type UpdateCompanyAiSettingsVariables,
} from "./queries";
import { aiMotionTransition } from "./motion";
import { ToneIcon } from "kadesh/components/app-shell";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { cn } from "kadesh/utils/cn";
import { AiCardHeader, AiSpinner } from "./AiVisuals";
import {
  AI_TONE,
  CARD_CLASS,
  CHIP_DOT_CLASS,
  FIELD_HINT_CLASS,
  FIELD_LABEL_CLASS,
  FOCUS_RING_CLASS,
  GHOST_BUTTON_LG_CLASS,
  INPUT_CLASS,
  INSET_CLASS,
  META_CLASS,
  PANEL_CLASS,
  QUIET_LINK_CLASS,
  SAVE_PILL_CLASS,
  SMALL_GHOST_BUTTON_CLASS,
  choiceCardClass,
  noticeClass,
  toneChipClass,
} from "./aiStyles";
import { friendlyErrorText } from "kadesh/utils/errorText";

function formatCreditPeriod(year: number | null, month: number | null): string {
  if (!year || !month) return "";
  return new Date(year, month - 1, 1).toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });
}

function defaultModelForProvider(provider: string): string {
  if (!isAiProviderKey(provider)) return "";
  return DEFAULT_AI_MODELS[provider];
}

export interface AiSettingsSectionProps {
  companyId: string | null;
  onOpenCompanyInfo?: () => void;
}

/**
 * Settings de Kadesh Urim AI a nivel empresa: BYOK vs administrado, proveedor, API key y prueba de conexión.
 */
export function AiSettingsSection({
  companyId,
  onOpenCompanyInfo,
}: AiSettingsSectionProps) {
  const { data, loading, refetch } = useQuery<
    CompanyAiSettingsResponse,
    CompanyAiSettingsVariables
  >(COMPANY_AI_SETTINGS_QUERY, {
    variables: { id: companyId ?? "" },
    skip: !companyId,
  });

  const saved = data?.saasCompany ?? null;

  const {
    remainingQuota,
    extraCredits,
    planLeadLimit,
    year,
    month,
    loading: creditsLoading,
  } = useRemainingCredits(companyId);

  const [billingMode, setBillingMode] = useState<AiBillingMode>(
    AI_BILLING_MODE.BYOK,
  );
  const [provider, setProvider] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [confirmClearKey, setConfirmClearKey] = useState(false);
  const [formError, setFormError] = useState("");
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useApplyOnKeyChange(
    [
      saved?.id,
      saved?.aiBillingMode,
      saved?.aiProvider,
      saved?.aiModel,
      saved?.aiApiKeyPreview,
      saved?.aiKeyUpdatedAt,
    ].join("\0"),
    () => {
      if (!saved) {
        setBillingMode(AI_BILLING_MODE.BYOK);
        setProvider("");
        setModel("");
        setApiKey("");
        setShowApiKey(false);
        setConfirmClearKey(false);
        setFormError("");
        setTestResult(null);
        return;
      }
      const nextMode = saved.aiBillingMode ?? "";
      setBillingMode(isAiBillingMode(nextMode) ? nextMode : AI_BILLING_MODE.BYOK);
      setProvider(saved.aiProvider ?? "");
      setModel(saved.aiModel ?? "");
      setApiKey("");
      setShowApiKey(false);
      setConfirmClearKey(false);
      setFormError("");
      setTestResult(null);
    },
  );

  const [updateSettings, { loading: saving }] = useMutation<
    UpdateCompanyAiSettingsResponse,
    UpdateCompanyAiSettingsVariables
  >(UPDATE_COMPANY_AI_SETTINGS_MUTATION);

  const [testConnection, { loading: testing }] = useMutation<
    TestCompanyAiConnectionResponse,
    TestCompanyAiConnectionVariables
  >(TEST_COMPANY_AI_CONNECTION_MUTATION);

  const savedModeRaw = saved?.aiBillingMode ?? "";
  const savedBillingMode = isAiBillingMode(savedModeRaw)
    ? savedModeRaw
    : AI_BILLING_MODE.BYOK;
  const savedProvider = saved?.aiProvider ?? "";
  const savedModel = saved?.aiModel ?? "";
  const hasSavedKey = Boolean(saved?.aiApiKeyPreview);

  const isDirty = Boolean(
    saved &&
    (billingMode !== savedBillingMode ||
      provider !== savedProvider ||
      model.trim() !== savedModel.trim() ||
      apiKey.trim() !== ""),
  );

  const missingContext = useMemo(() => {
    if (!saved) return ONBOARDING_CONTEXT_FIELDS.map((field) => field.label);
    return ONBOARDING_CONTEXT_FIELDS.filter((field) => {
      const value = saved[field.key];
      return !value?.trim();
    }).map((field) => field.label);
  }, [saved]);

  const contextComplete = missingContext.length === 0;
  const isManaged = billingMode === AI_BILLING_MODE.MANAGED;
  const modelPlaceholder =
    defaultModelForProvider(provider) || "Modelo default del proveedor";
  const creditPeriod = formatCreditPeriod(year, month);
  const busy = saving || testing;
  const reduce = useReducedMotion();

  const persistSettings = async (overrides?: {
    apiKey?: string;
    clearKey?: boolean;
  }) => {
    if (!companyId) return false;
    const nextKey = overrides?.clearKey
      ? ""
      : overrides?.apiKey !== undefined
        ? overrides.apiKey
        : apiKey.trim();
    const shouldSendKey = overrides?.clearKey || nextKey !== "";

    if (
      billingMode === AI_BILLING_MODE.BYOK &&
      (shouldSendKey ? nextKey !== "" : hasSavedKey) &&
      !provider
    ) {
      setFormError(
        "Elige un proveedor (Claude, OpenAI o Gemini) antes de guardar la API key.",
      );
      return false;
    }

    setFormError("");
    try {
      const result = await updateSettings({
        variables: {
          input: {
            companyId,
            billingMode,
            provider: provider || null,
            model: model.trim() || null,
            ...(shouldSendKey ? { apiKey: nextKey } : {}),
          },
        },
        refetchQueries: [
          { query: COMPANY_AI_LIVE_QUERY, variables: { companyId } },
        ],
      });
      const payload = result.data?.updateCompanyAiSettings;
      if (!payload?.success) {
        const message =
          payload?.message || "No se pudo guardar la configuración.";
        setFormError(message);
        sileo.error({ title: message });
        return false;
      }
      setApiKey("");
      setConfirmClearKey(false);
      await refetch();
      sileo.success({
        title: payload.message || "Configuración de IA guardada",
      });
      return true;
    } catch (err) {
      const message =
        friendlyErrorText(err, "No se pudo guardar la configuración.");
      setFormError(message);
      sileo.error({ title: message });
      return false;
    }
  };

  const handleSave = async () => {
    if (!isDirty) return;
    await persistSettings();
  };

  const handleClearKey = async () => {
    if (!confirmClearKey) {
      setConfirmClearKey(true);
      return;
    }
    await persistSettings({ clearKey: true });
  };

  const handleTestConnection = async () => {
    if (!companyId || isDirty) return;
    setTestResult(null);
    try {
      const result = await testConnection({
        variables: { companyId },
        refetchQueries: [
          { query: COMPANY_AI_LIVE_QUERY, variables: { companyId } },
        ],
      });
      const payload = result.data?.testCompanyAiConnection;
      const success = payload?.success ?? false;
      const message = success
        ? `Conexión OK con ${KADESH_URIM_AI_NAME}`
        : payload?.message || "No se pudo probar la conexión.";
      setTestResult({ success, message });
      if (success) {
        sileo.success({ title: message });
      } else {
        sileo.error({ title: message });
      }
    } catch (err) {
      const message =
        friendlyErrorText(err, "No se pudo probar la conexión.");
      setTestResult({ success: false, message });
      sileo.error({ title: message });
    }
  };

  const saveAndTest = (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={busy || !isDirty}
          className={SAVE_PILL_CLASS}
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
          disabled={busy || isDirty}
          className={GHOST_BUTTON_LG_CLASS}
        >
          {testing ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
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
        <p className={FIELD_HINT_CLASS}>
          Guarda los cambios para poder probar la conexión con la configuración
          nueva.
        </p>
      )}
      {testResult ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={aiMotionTransition(reduce)}
          className={cn(noticeClass(testResult.success ? "green" : "red"), "mt-5")}
        >
          <p className="flex items-start gap-2">
            <HugeiconsIcon
              icon={testResult.success ? CheckmarkCircle02Icon : FlashIcon}
              size={18}
              className="mt-0.5 shrink-0"
            />
            {testResult.message}
          </p>
        </motion.div>
      ) : null}
    </>
  );

  if (loading && !saved) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={cn(CARD_CLASS, "flex items-center justify-center py-16")}
      >
        <div className="text-center">
          <AiSpinner className="mx-auto block" />
          <p className="mt-3 text-sm text-dash-muted">
            Cargando {KADESH_URIM_AI_NAME}...
          </p>
        </div>
      </motion.div>
    );
  }

  /** Key status: saved green, missing amber; a failed test shows the red notice below. */
  const keyStatus = hasSavedKey
    ? { tone: "green" as const, label: "Guardada" }
    : { tone: "amber" as const, label: "Sin API key" };

  return (
    <div className="min-w-0 space-y-4">
      <section className={PANEL_CLASS}>
        <AiCardHeader
          icon={UserEdit01Icon}
          tone={AI_TONE}
          title="Contexto de tu negocio"
          action={
            <span className={toneChipClass(contextComplete ? "green" : "amber")}>
              <span aria-hidden="true" className={CHIP_DOT_CLASS} />
              {contextComplete ? "Completo" : "Falta afinar"}
            </span>
          }
        />
        <p className="mt-2.5 text-sm leading-relaxed text-dash-muted">
          {contextComplete
            ? `${KADESH_URIM_AI_NAME} ya tiene el perfil de tu empresa: oferta, cliente ideal, ticket y cómo vendes.`
            : `Cuéntale a ${KADESH_URIM_AI_NAME} qué vendes, a quién y cómo cierras. Lo que agregues aquí y lo que uses en Kadesh es lo que ya sabe de tu negocio.`}
        </p>
        {!contextComplete && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {missingContext.map((label) => (
              <li key={label} className={toneChipClass("amber")}>
                {label}
              </li>
            ))}
          </ul>
        )}
        {onOpenCompanyInfo ? (
          <button
            type="button"
            onClick={onOpenCompanyInfo}
            className={cn(QUIET_LINK_CLASS, "mt-4")}
          >
            {contextComplete ? "Editar información" : "Completar información"}
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
          </button>
        ) : (
          <Link href={Routes.panelProfile} className={cn(QUIET_LINK_CLASS, "mt-4")}>
            {contextComplete ? "Editar en el perfil" : "Completar en el perfil"}
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
          </Link>
        )}
      </section>

      <section className={cn(CARD_CLASS, "h-full min-h-0 p-4 sm:p-6")}>
        <AnimatePresence>
          {formError ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={aiMotionTransition(reduce)}
              className={cn(noticeClass("red"), "mb-6")}
            >
              {formError}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <fieldset className="min-w-0">
          <legend className="font-k-display text-[1.05rem] font-bold tracking-[-0.015em] text-dash-ink">
            Cómo paga tu empresa la IA
          </legend>
          <div
            role="radiogroup"
            aria-label="Modalidad de pago de IA"
            className="mt-3 grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-2"
          >
            {AI_BILLING_MODE_OPTIONS.map((option) => {
              const selected = billingMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={busy}
                  onClick={() => setBillingMode(option.value)}
                  className={cn(
                    choiceCardClass(selected),
                    "flex h-full min-h-0 items-start gap-3 p-4",
                    FOCUS_RING_CLASS,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px]",
                      selected ? "border-dash-ink" : "border-dash-line-strong",
                    )}
                  >
                    {selected ? (
                      <span className="size-2 rounded-full bg-dash-ink" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-k-display text-[0.95rem] font-semibold tracking-[-0.01em] text-dash-ink">
                      {option.label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-dash-muted">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {isManaged ? (
          <>
            <div className={cn(INSET_CLASS, "mt-6 p-4 sm:p-5")}>
              <div className="flex items-center gap-2">
                <ToneIcon icon={Coins01Icon} tone="orange" size="card" />
                <p className={cn(META_CLASS, "text-dash-ink")}>
                  Saldo de créditos
                </p>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-dash-muted">
                Es la misma bolsa que usas para extraer leads. Probar la
                conexión no cobra.
              </p>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                <span className="font-k-display text-[2.2rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-dash-ink">
                  {creditsLoading ? "…" : (remainingQuota ?? "—")}
                </span>
                <span className="text-sm font-medium text-dash-muted">
                  créditos disponibles
                </span>
              </p>
              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                {planLeadLimit != null && (
                  <div>
                    <dt className={META_CLASS}>Incluidos en el plan</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums text-dash-ink">
                      {planLeadLimit}
                    </dd>
                  </div>
                )}
                {extraCredits != null && (
                  <div>
                    <dt className={META_CLASS}>Recargas extra</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums text-dash-ink">
                      {extraCredits}
                    </dd>
                  </div>
                )}
                {creditPeriod && (
                  <div className="sm:col-span-2">
                    <dt className={META_CLASS}>Periodo</dt>
                    <dd className="mt-0.5 capitalize text-dash-ink">
                      {creditPeriod}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="mt-4 space-y-3 border-t border-dash-line pt-4">
                <div>
                  <p className={META_CLASS}>Cómo se cobra</p>
                  <p className="mt-1 text-sm leading-relaxed text-dash-muted">
                    1 crédito cubre{" "}
                    {AI_TOKENS_PER_CREDIT.toLocaleString("es-MX")} tokens. Los
                    tokens es lo que le mandamos a {KADESH_URIM_AI_NAME}.
                  </p>
                </div>
                <div>
                  <p className={META_CLASS}>Tope de uso</p>
                  <p className="mt-1 text-sm leading-relaxed text-dash-muted">
                    Hasta {AI_MANAGED_MAX_PER_MINUTE} consultas por minuto y{" "}
                    {AI_MANAGED_MAX_PER_DAY} al día. Si se llena, espera un
                    momento o usa tu API key: ahí no hay este tope ni se
                    descuentan créditos de Kadesh.
                  </p>
                </div>
              </div>
              <Link
                href={Routes.panelCredits}
                className={cn(QUIET_LINK_CLASS, "mt-4")}
              >
                Comprar créditos
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
              </Link>
            </div>
            {saveAndTest}
          </>
        ) : (
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
            <div className="min-w-0 space-y-5">
              <div>
                <label htmlFor="ai-provider" className={FIELD_LABEL_CLASS}>
                  Proveedor
                </label>
                <select
                  id="ai-provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  disabled={busy}
                  className={INPUT_CLASS}
                >
                  <option value="">Selecciona un proveedor</option>
                  {AI_PROVIDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="ai-api-key"
                    className={cn(META_CLASS, "block")}
                  >
                    API key
                  </label>
                  <span className={toneChipClass(keyStatus.tone)}>
                    <span aria-hidden="true" className={CHIP_DOT_CLASS} />
                    {keyStatus.label}
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="ai-api-key"
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => {
                      setApiKey(e.target.value);
                      setConfirmClearKey(false);
                    }}
                    autoComplete="new-password"
                    spellCheck={false}
                    disabled={busy}
                    placeholder={
                      hasSavedKey
                        ? `Key guardada: ${saved?.aiApiKeyPreview}`
                        : "Pega tu API key"
                    }
                    className={cn(INPUT_CLASS, "pr-12 font-k-mono text-[0.85rem]")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey((prev) => !prev)}
                    className={cn(
                      "absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink",
                      FOCUS_RING_CLASS,
                    )}
                    aria-label={
                      showApiKey ? "Ocultar API key" : "Mostrar API key"
                    }
                  >
                    <HugeiconsIcon
                      icon={showApiKey ? ViewOffIcon : EyeIcon}
                      size={18}
                    />
                  </button>
                </div>
                <p className={FIELD_HINT_CLASS}>
                  La key nunca se muestra completa. Déjala vacía para conservar
                  la actual; escríbela solo si quieres reemplazarla.
                </p>
                {hasSavedKey && saved?.aiKeyUpdatedAt && (
                  <p className="mt-1 font-k-mono text-[0.7rem] text-dash-muted">
                    Actualizada {formatDateShort(saved.aiKeyUpdatedAt)}.
                  </p>
                )}
                {hasSavedKey && (
                  <div className="mt-3">
                    {confirmClearKey ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-dash-muted">
                          ¿Quitar la API key guardada?
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleClearKey()}
                          disabled={busy}
                          className={cn(
                            "inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60",
                            TONE_TILE_CLASS.red,
                            FOCUS_RING_CLASS,
                          )}
                        >
                          Sí, quitar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearKey(false)}
                          disabled={busy}
                          className={SMALL_GHOST_BUTTON_CLASS}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearKey(true)}
                        disabled={busy}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-tint-red-fg underline-offset-2 hover:underline disabled:opacity-60",
                          FOCUS_RING_CLASS,
                        )}
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} />
                        Quitar API key guardada
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="ai-model" className={FIELD_LABEL_CLASS}>
                  Modelo (opcional)
                </label>
                <input
                  id="ai-model"
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  disabled={busy}
                  placeholder={modelPlaceholder}
                  className={cn(INPUT_CLASS, "font-k-mono text-[0.85rem]")}
                />
                <p className={FIELD_HINT_CLASS}>
                  Vacío usa el default del proveedor
                  {isAiProviderKey(provider)
                    ? ` (${DEFAULT_AI_MODELS[provider as AiProviderKey]})`
                    : ""}
                  .
                </p>
              </div>
              {saveAndTest}
            </div>
            <ByokApiKeyGuide
              provider={provider}
              disabled={busy}
              onSelectProvider={setProvider}
              className="w-full lg:sticky lg:top-28"
            />
          </div>
        )}
      </section>
    </div>
  );
}
