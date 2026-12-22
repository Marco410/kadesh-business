"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Idea01Icon,
  SparklesIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import {
  UPDATE_SAAS_COMPANY_MUTATION,
  type UpdateSaasCompanyResponse,
  type UpdateSaasCompanyVariables,
} from "kadesh/utils/queries";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { cn } from "kadesh/utils/cn";
import {
  KADESH_URIM_AI_NAME,
  ONBOARDING_CONTEXT_FIELDS,
  type OnboardingContextKey,
} from "./constants";
import {
  COMPANY_AI_SETTINGS_QUERY,
  type CompanyAiSettingsResponse,
  type CompanyAiSettingsVariables,
} from "./queries";
import {
  PILLAR_GUIDE_POINTS,
  PILLAR_POINTS,
  draftCoverage,
} from "./companyKnowledge";
import { useCompanyKnowledge } from "./useCompanyKnowledge";
import { ToneIcon } from "kadesh/components/app-shell";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { AiMeter, AiSegmentMeter, AiSpinner } from "./AiVisuals";
import {
  CARD_CLASS,
  CARD_HEADING_CLASS,
  CHIP_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_BUTTON_LG_CLASS,
  INSET_CLASS,
  META_CLASS,
  QUIET_LINK_CLASS,
  SAVE_PILL_CLASS,
  TEXTAREA_CLASS,
  noticeClass,
  toneChipClass,
} from "./aiStyles";
import { aiMotionTransition, aiTabSwitchTransition } from "./motion";
import { friendlyErrorText } from "kadesh/utils/errorText";

const EMPTY_VALUES: Record<OnboardingContextKey, string> = {
  onboardingMainOffer: "",
  onboardingIdealCustomer: "",
  onboardingAvgTicketValue: "",
  onboardingSalesPain: "",
};

const DETAIL_LABELS = ["Sin responder", "Básico", "Bien", "Muy completo"];

type AiCompanyInfoTabProps = {
  companyId: string;
  initialStep?: OnboardingContextKey;
  onOpenDashboard: () => void;
};

/**
 * Perfil comercial de la empresa para Kadesh AI, una pregunta a la vez:
 * oferta, cliente ideal, ticket y adquisición. Cada respuesta guardada queda con check.
 */
export function AiCompanyInfoTab({
  companyId,
  initialStep,
  onOpenDashboard,
}: AiCompanyInfoTabProps) {
  const { data, loading } = useQuery<
    CompanyAiSettingsResponse,
    CompanyAiSettingsVariables
  >(COMPANY_AI_SETTINGS_QUERY, {
    variables: { id: companyId },
    skip: !companyId,
  });

  const saved = data?.saasCompany ?? null;
  const [values, setValues] =
    useState<Record<OnboardingContextKey, string>>(EMPTY_VALUES);
  const [formError, setFormError] = useState("");
  const [stepIndex, setStepIndex] = useState<number | null>(() => {
    if (!initialStep) return null;
    const index = ONBOARDING_CONTEXT_FIELDS.findIndex(
      (field) => field.key === initialStep,
    );
    return index >= 0 ? index : null;
  });
  const [finished, setFinished] = useState(false);

  useApplyOnKeyChange(
    [
      saved?.id,
      saved?.onboardingMainOffer,
      saved?.onboardingIdealCustomer,
      saved?.onboardingAvgTicketValue,
      saved?.onboardingSalesPain,
    ].join("\0"),
    () => {
      if (!saved) {
        setValues(EMPTY_VALUES);
        return;
      }
      setValues({
        onboardingMainOffer: saved.onboardingMainOffer ?? "",
        onboardingIdealCustomer: saved.onboardingIdealCustomer ?? "",
        onboardingAvgTicketValue: saved.onboardingAvgTicketValue ?? "",
        onboardingSalesPain: saved.onboardingSalesPain ?? "",
      });
    },
  );

  // Sin paso elegido, abre en la primera pregunta sin responder.
  if (saved && stepIndex === null) {
    const firstEmpty = ONBOARDING_CONTEXT_FIELDS.findIndex(
      (field) => !saved[field.key]?.trim(),
    );
    setStepIndex(firstEmpty >= 0 ? firstEmpty : 0);
  }

  const isDirty = Boolean(
    saved &&
      ONBOARDING_CONTEXT_FIELDS.some(
        (field) => (values[field.key] || "") !== (saved[field.key] ?? ""),
      ),
  );

  const [updateCompany, { loading: saving }] = useMutation<
    UpdateSaasCompanyResponse,
    UpdateSaasCompanyVariables
  >(UPDATE_SAAS_COMPANY_MUTATION);

  // El brief de “Lo que sabe” se regenera al abrir Dashboard si el perfil cambió
  // (`AiCompanyKnowledgeCard`), así un paso a paso no llama a la IA 4 veces.
  const save = async (): Promise<boolean> => {
    if (!saved?.id) return false;
    if (!isDirty) return true;
    setFormError("");
    try {
      const result = await updateCompany({
        variables: {
          where: { id: saved.id },
          data: {
            onboardingMainOffer: values.onboardingMainOffer.trim() || null,
            onboardingIdealCustomer:
              values.onboardingIdealCustomer.trim() || null,
            onboardingAvgTicketValue:
              values.onboardingAvgTicketValue.trim() || null,
            onboardingSalesPain: values.onboardingSalesPain.trim() || null,
          },
        },
        refetchQueries: [
          { query: COMPANY_AI_SETTINGS_QUERY, variables: { id: companyId } },
        ],
        awaitRefetchQueries: true,
      });
      if (!result.data?.updateSaasCompany) {
        const message =
          "No se pudo guardar. Revisa tu respuesta e inténtalo de nuevo.";
        setFormError(message);
        sileo.error({ title: message });
        return false;
      }
      return true;
    } catch (err) {
      const message =
        friendlyErrorText(err, "No se pudo guardar. Inténtalo de nuevo.");
      setFormError(message);
      sileo.error({ title: message });
      return false;
    }
  };

  if ((loading && !saved) || stepIndex === null) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={cn(CARD_CLASS, "flex items-center justify-center py-16")}
      >
        <AiSpinner />
      </motion.div>
    );
  }

  return (
    <AiCompanyInfoWizard
      companyId={companyId}
      saved={saved}
      values={values}
      setValues={(key, value) => {
        setFinished(false);
        setValues((current) => ({ ...current, [key]: value }));
      }}
      stepIndex={stepIndex}
      setStepIndex={setStepIndex}
      isDirty={isDirty}
      saving={saving}
      formError={formError}
      finished={finished}
      onSave={save}
      onFinish={() => setFinished(true)}
      onOpenDashboard={onOpenDashboard}
    />
  );
}

function AiCompanyInfoWizard({
  companyId,
  saved,
  values,
  setValues,
  stepIndex,
  setStepIndex,
  isDirty,
  saving,
  formError,
  finished,
  onSave,
  onFinish,
  onOpenDashboard,
}: {
  companyId: string;
  saved: CompanyAiSettingsResponse["saasCompany"];
  values: Record<OnboardingContextKey, string>;
  setValues: (key: OnboardingContextKey, value: string) => void;
  stepIndex: number;
  setStepIndex: (index: number) => void;
  isDirty: boolean;
  saving: boolean;
  formError: string;
  finished: boolean;
  onSave: () => Promise<boolean>;
  onFinish: () => void;
  onOpenDashboard: () => void;
}) {
  const reduce = useReducedMotion();
  const knowledge = useCompanyKnowledge(companyId);
  const fields = ONBOARDING_CONTEXT_FIELDS;
  const field = fields[stepIndex];
  const isLast = stepIndex === fields.length - 1;
  const value = values[field.key];
  const savedValue = saved?.[field.key] ?? "";
  const stepDirty = value !== savedValue;
  const answeredCount = fields.filter((item) => saved?.[item.key]?.trim())
    .length;
  const detail = draftCoverage(value);
  const pillar = knowledge.coverage.find((item) => item.key === field.key);
  const aiGaps = pillar?.fromAi ? pillar.gaps : [];
  const showAiGaps = !stepDirty && aiGaps.length > 0;

  const goNext = async () => {
    const ok = await onSave();
    if (!ok) return;
    if (isLast) {
      onFinish();
      return;
    }
    setStepIndex(stepIndex + 1);
  };

  const primaryLabel = isDirty
    ? isLast
      ? "Guardar y terminar"
      : "Guardar y seguir"
    : isLast
      ? "Terminar"
      : value.trim()
        ? "Siguiente"
        : "Saltar por ahora";

  return (
    <div className="min-w-0 space-y-4">
      <section className={cn(CARD_CLASS, "p-4 sm:p-6")}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h3 className={CARD_HEADING_CLASS}>
              Cuéntale a {KADESH_URIM_AI_NAME} de tu negocio
            </h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-dash-muted">
              4 preguntas cortas. Con tus respuestas arma tu resumen del día y
              tus recomendaciones.
            </p>
          </div>
          <div className="w-full shrink-0 sm:w-56">
            <p className={cn(META_CLASS, "mb-2 sm:text-right")}>
              <span className="text-dash-ink tabular-nums">
                {answeredCount} de {fields.length}
              </span>{" "}
              respondidas
            </p>
            <AiMeter
              value={(answeredCount / fields.length) * 100}
              label="Preguntas respondidas"
            />
          </div>
        </div>

        <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Preguntas">
          {fields.map((item, index) => {
            const done = Boolean(saved?.[item.key]?.trim());
            const active = index === stepIndex;
            const pending = values[item.key] !== (saved?.[item.key] ?? "");
            return (
              <li key={item.key} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setStepIndex(index)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex w-full min-w-0 flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5 text-center transition-colors sm:flex-row sm:gap-2.5 sm:px-3 sm:text-left",
                    active
                      ? "border-dash-ink bg-dash-surface-2"
                      : "border-dash-line hover:border-dash-ink",
                    FOCUS_RING_CLASS,
                  )}
                >
                  <span
                    className={cn(
                      "relative flex size-7 shrink-0 items-center justify-center rounded-full font-k-mono text-xs font-medium",
                      done
                        ? TONE_TILE_CLASS.green
                        : active
                          ? "bg-dash-ink text-dash-on-ink"
                          : "bg-dash-surface-2 text-dash-muted",
                    )}
                  >
                    {done ? (
                      <HugeiconsIcon icon={Tick02Icon} size={14} />
                    ) : (
                      index + 1
                    )}
                    {pending ? (
                      <span
                        className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-dash-surface bg-tint-amber-fg"
                        title="Cambios sin guardar"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-k-display text-xs font-semibold text-dash-ink sm:text-sm">
                      {item.shortLabel}
                    </span>
                    <span className="hidden truncate text-xs text-dash-muted sm:block">
                      {done ? "Respondida" : item.label}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence>
          {finished && !isDirty ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={aiMotionTransition(reduce)}
              className={cn(
                "mt-5 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between",
                TONE_TILE_CLASS.green,
              )}
            >
              <p className="inline-flex items-start gap-2 text-sm font-semibold">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={18}
                  className="mt-0.5 shrink-0"
                />
                {answeredCount === fields.length
                  ? `Listo. ${KADESH_URIM_AI_NAME} ya tiene las 4 respuestas de tu negocio.`
                  : `Guardado. Te faltan ${fields.length - answeredCount} pregunta${fields.length - answeredCount === 1 ? "" : "s"}; puedes volver cuando quieras.`}
              </p>
              <button
                type="button"
                onClick={onOpenDashboard}
                className={cn(QUIET_LINK_CLASS, "shrink-0")}
              >
                Ver lo que sabe en Dashboard
                <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      <AnimatePresence mode="wait">
        <motion.section
          key={field.key}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={aiTabSwitchTransition(reduce)}
          className={cn(CARD_CLASS, "p-4 sm:p-6")}
        >
          <p className={META_CLASS}>
            <span className="tabular-nums">
              Pregunta {stepIndex + 1} de {fields.length}
            </span>{" "}
            · <span className="text-tint-violet-fg">{field.label}</span>
          </p>
          <label
            htmlFor={field.key}
            className="mt-2 block font-k-display text-[1.35rem] font-bold leading-tight tracking-[-0.025em] text-dash-ink sm:text-[1.5rem]"
          >
            {field.question}
          </label>
          <p className="mt-1.5 text-sm text-dash-muted">{field.hint}</p>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="min-w-0">
              <textarea
                id={field.key}
                value={value}
                onChange={(event) => setValues(field.key, event.target.value)}
                placeholder={field.example}
                className={TEXTAREA_CLASS}
                rows={6}
                disabled={saving}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <span className="flex items-center gap-2 text-xs text-dash-muted">
                  <AiSegmentMeter covered={detail} total={PILLAR_POINTS} />
                  Nivel de detalle:{" "}
                  <span className="font-semibold text-dash-ink">
                    {DETAIL_LABELS[detail]}
                  </span>
                </span>
                {stepDirty ? (
                  <span className={toneChipClass("amber")}>
                    <span aria-hidden="true" className={CHIP_DOT_CLASS} />
                    Sin guardar
                  </span>
                ) : savedValue.trim() ? (
                  <span className={toneChipClass("green")}>
                    <HugeiconsIcon icon={Tick02Icon} size={12} />
                    Guardada
                  </span>
                ) : null}
              </div>
            </div>

            <aside className={cn(INSET_CLASS, "p-4")}>
              {showAiGaps ? (
                <>
                  <p className="flex items-center gap-2 text-sm font-semibold text-dash-ink">
                    <span
                      aria-hidden="true"
                      className="ai-urim-icon size-[22px] shrink-0 items-center justify-center rounded-[7px] bg-tint-violet"
                    >
                      <HugeiconsIcon icon={SparklesIcon} size={13} />
                    </span>
                    {KADESH_URIM_AI_NAME} aún no sabe
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {aiGaps.map((gap) => (
                      <li
                        key={gap}
                        className="flex gap-2 text-sm leading-snug text-dash-muted"
                      >
                        <span
                          aria-hidden
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-tint-violet-fg"
                        />
                        {gap}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2 text-sm font-semibold text-dash-ink">
                    <ToneIcon icon={Idea01Icon} tone="amber" size="card" />
                    Para una buena respuesta, menciona
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {PILLAR_GUIDE_POINTS[field.key].map((point) => (
                      <li
                        key={point}
                        className="flex gap-2 text-sm leading-snug text-dash-muted"
                      >
                        <span
                          aria-hidden
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-tint-amber-fg"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </aside>
          </div>

          <AnimatePresence>
            {formError ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(noticeClass("red"), "mt-4")}
              >
                {formError}
              </motion.p>
            ) : null}
          </AnimatePresence>

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-dash-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={() => setStepIndex(stepIndex - 1)}
                disabled={saving}
                className={GHOST_BUTTON_LG_CLASS}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
                Anterior
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            <button
              type="button"
              onClick={() => void goNext()}
              disabled={saving}
              className={
                isDirty || value.trim()
                  ? SAVE_PILL_CLASS
                  : GHOST_BUTTON_LG_CLASS
              }
            >
              {saving ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
                  Guardando…
                </>
              ) : (
                <>
                  {primaryLabel}
                  {!isLast ? (
                    <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                  ) : null}
                </>
              )}
            </button>
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
