"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { trackFbq } from "kadesh/utils/facebook-pixel";
import { PillButton } from "kadesh/components/brand";
import { Routes } from "kadesh/core/routes";
import { FORM_COPY } from "./constants";
import {
  REQUEST_SERVICE_DIAGNOSIS_MUTATION,
  type RequestServiceDiagnosisResponse,
  type RequestServiceDiagnosisVariables,
} from "./mutations";
import ServicesWhatsAppButton from "./ServicesWhatsAppButton";
import {
  DIAGNOSIS_BUDGETS,
  DIAGNOSIS_LIMITS,
  DIAGNOSIS_PROJECT_TYPES,
  validateDiagnosisForm,
  type DiagnosisErrors,
  type DiagnosisField,
  type DiagnosisFormValues,
} from "./validation";

const EMPTY_VALUES: DiagnosisFormValues = {
  name: "",
  business: "",
  whatsapp: "",
  email: "",
  projectType: "",
  goal: "",
  budget: "",
};

const FIELD_ORDER: DiagnosisField[] = ["name", "business", "whatsapp", "goal", "email", "projectType", "budget"];
/** Behind «Agregar más detalles»: optional here. */
const EXTRA_FIELDS: DiagnosisField[] = ["email", "projectType", "budget"];
/** The API requires type and budget; when left empty the person has not decided yet. */
const NOT_DECIDED = "unsure";

const inputClass =
  "w-full rounded-2xl border bg-k-surface px-4 py-3 text-base text-k-ink caret-k-accent-strong placeholder:text-k-ink-muted focus:border-k-accent-strong focus:outline-none focus:ring-2 focus:ring-k-accent/35";

const labelClass = "mb-1.5 block text-sm font-semibold text-k-ink";
const requiredMark = <span className="text-k-accent-strong">*</span>;

function borderFor(hasError: boolean): string {
  return hasError ? "border-red-600 dark:border-red-500" : "border-k-line";
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

export default function DiagnosisForm() {
  const [values, setValues] = useState<DiagnosisFormValues>(EMPTY_VALUES);
  /** Honeypot: hidden from people; bots that fill every input give themselves away. */
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<DiagnosisErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [showExtras, setShowExtras] = useState(false);

  const [requestDiagnosis, { loading }] = useMutation<
    RequestServiceDiagnosisResponse,
    RequestServiceDiagnosisVariables
  >(REQUEST_SERVICE_DIAGNOSIS_MUTATION);

  const setField = (field: DiagnosisField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const focusFirstError = (found: DiagnosisErrors) => {
    const first = FIELD_ORDER.find((field) => found[field]);
    if (!first) return;
    if (EXTRA_FIELDS.includes(first)) setShowExtras(true);
    // After the extra fields open: a field inside a closed <details> cannot take focus.
    requestAnimationFrame(() => document.getElementById(`diagnosis-${first}`)?.focus());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (website.trim()) {
      setSent(true);
      return;
    }

    const projectType = values.projectType || NOT_DECIDED;
    const budget = values.budget || NOT_DECIDED;
    const found = validateDiagnosisForm({ ...values, projectType, budget });
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }

    try {
      const { data } = await requestDiagnosis({
        variables: {
          input: {
            name: values.name.trim(),
            business: values.business.trim(),
            whatsapp: values.whatsapp.trim(),
            email: values.email.trim() || null,
            projectType,
            goal: values.goal.trim(),
            budget,
            website: null,
          },
        },
      });
      const result = data?.requestServiceDiagnosis;
      if (!result?.success) {
        const serverErrors: DiagnosisErrors = {};
        for (const item of result?.fieldErrors ?? []) {
          if (FIELD_ORDER.includes(item.field as DiagnosisField)) {
            serverErrors[item.field as DiagnosisField] = item.message;
          }
        }
        setErrors(serverErrors);
        focusFirstError(serverErrors);
        setSubmitError(result?.message || FORM_COPY.genericError);
        return;
      }
      trackFbq("Lead", { content_name: "servicios", content_category: projectType });
      setSent(true);
      setValues(EMPTY_VALUES);
    } catch (error) {
      // RATE_LIMITED and IP_BLOCKED come with a message meant for the person.
      const graphQLError = (error as { graphQLErrors?: Array<{ message?: string; extensions?: { code?: string } }> })
        .graphQLErrors?.[0];
      const code = graphQLError?.extensions?.code;
      setSubmitError(
        code === "RATE_LIMITED" || code === "IP_BLOCKED"
          ? graphQLError?.message || FORM_COPY.genericError
          : FORM_COPY.genericError,
      );
    }
  };

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 px-2 py-8 text-center"
      >
        <span aria-hidden className="grid size-16 place-items-center rounded-full bg-k-accent text-[#141414]">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={32} />
        </span>
        <p className="max-w-[36ch] font-k-display text-[1.25rem] font-semibold leading-snug tracking-[-0.015em] text-k-ink">
          {FORM_COPY.success}
        </p>
        <ServicesWhatsAppButton label={FORM_COPY.successWhatsApp} placement="form_success" variant="accent" />
      </div>
    );
  }

  const describedBy = (field: DiagnosisField, hint?: string) =>
    [hint, errors[field] ? `diagnosis-${field}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Honeypot: off-screen, not reachable by keyboard or screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="diagnosis-website">No llenes este campo</label>
        <input
          id="diagnosis-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="diagnosis-name" className={labelClass}>
            Nombre {requiredMark}
          </label>
          <input
            id="diagnosis-name"
            type="text"
            autoComplete="name"
            maxLength={DIAGNOSIS_LIMITS.nameMax}
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
            className={`${inputClass} ${borderFor(Boolean(errors.name))}`}
          />
          <FieldError id="diagnosis-name-error" message={errors.name} />
        </div>

        <div>
          <label htmlFor="diagnosis-business" className={labelClass}>
            Negocio {requiredMark}
          </label>
          <input
            id="diagnosis-business"
            type="text"
            autoComplete="organization"
            maxLength={DIAGNOSIS_LIMITS.businessMax}
            value={values.business}
            onChange={(event) => setField("business", event.target.value)}
            aria-invalid={Boolean(errors.business)}
            aria-describedby={describedBy("business")}
            className={`${inputClass} ${borderFor(Boolean(errors.business))}`}
          />
          <FieldError id="diagnosis-business-error" message={errors.business} />
        </div>

        <div>
          <label htmlFor="diagnosis-whatsapp" className={labelClass}>
            WhatsApp {requiredMark}
          </label>
          <input
            id="diagnosis-whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="443 123 4567"
            maxLength={24}
            value={values.whatsapp}
            onChange={(event) => setField("whatsapp", event.target.value)}
            aria-invalid={Boolean(errors.whatsapp)}
            aria-describedby={describedBy("whatsapp", "diagnosis-whatsapp-hint")}
            className={`${inputClass} ${borderFor(Boolean(errors.whatsapp))}`}
          />
          <p id="diagnosis-whatsapp-hint" className="mt-1.5 text-xs text-k-ink-muted">
            10 dígitos. Si no es de México, empieza con + y la lada de tu país.
          </p>
          <FieldError id="diagnosis-whatsapp-error" message={errors.whatsapp} />
        </div>
      </div>

      <div>
        <label htmlFor="diagnosis-goal" className={labelClass}>
          ¿Qué llevas hoy a mano y qué te quita más tiempo? {requiredMark}
        </label>
        <textarea
          id="diagnosis-goal"
          rows={3}
          maxLength={DIAGNOSIS_LIMITS.messageMax}
          placeholder="Ej.: Los pedidos me llegan por WhatsApp y se me pierden. Quiero verlos todos en un solo lugar."
          value={values.goal}
          onChange={(event) => setField("goal", event.target.value)}
          aria-invalid={Boolean(errors.goal)}
          aria-describedby={describedBy("goal")}
          className={`${inputClass} ${borderFor(Boolean(errors.goal))} resize-y`}
        />
        <FieldError id="diagnosis-goal-error" message={errors.goal} />
      </div>

      <details
        open={showExtras}
        onToggle={(event) => setShowExtras(event.currentTarget.open)}
        className="rounded-2xl border border-k-line px-4 py-3"
      >
        <summary className="cursor-pointer py-1 text-sm font-semibold text-k-ink">
          Agregar más detalles <span className="font-normal text-k-ink-muted">(opcional)</span>
        </summary>
        <div className="mt-4 flex flex-col gap-5 pb-2">
          <div>
            <label htmlFor="diagnosis-email" className={labelClass}>
              Correo <span className="font-normal text-k-ink-muted">(opcional)</span>
            </label>
            <input
              id="diagnosis-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={DIAGNOSIS_LIMITS.emailMax}
              value={values.email}
              onChange={(event) => setField("email", event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describedBy("email")}
              className={`${inputClass} ${borderFor(Boolean(errors.email))}`}
            />
            <FieldError id="diagnosis-email-error" message={errors.email} />
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-k-ink">
              Tipo de proyecto
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DIAGNOSIS_PROJECT_TYPES.map((option, index) => {
                const checked = values.projectType === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex min-h-12 cursor-pointer items-center justify-center rounded-full border px-3 py-2 text-center text-sm font-medium transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-k-accent-strong ${
                      checked
                        ? "border-k-ink bg-k-ink text-k-on-ink"
                        : `${errors.projectType ? "border-red-600 dark:border-red-500" : "border-transparent"} bg-k-tile text-k-ink-body hover:text-k-ink`
                    }`}
                  >
                    <input
                      id={index === 0 ? "diagnosis-projectType" : undefined}
                      type="radio"
                      name="projectType"
                      value={option.value}
                      checked={checked}
                      onChange={() => setField("projectType", option.value)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
            <FieldError id="diagnosis-projectType-error" message={errors.projectType} />
          </fieldset>

          <div>
            <label htmlFor="diagnosis-budget" className={labelClass}>
              Presupuesto aproximado
            </label>
            <select
              id="diagnosis-budget"
              value={values.budget}
              onChange={(event) => setField("budget", event.target.value)}
              aria-invalid={Boolean(errors.budget)}
              aria-describedby={describedBy("budget")}
              className={`${inputClass} ${borderFor(Boolean(errors.budget))} min-h-12`}
            >
              <option value="">
                Elige una opción
              </option>
              {DIAGNOSIS_BUDGETS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError id="diagnosis-budget-error" message={errors.budget} />
          </div>
        </div>
      </details>

      {submitError ? (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {submitError}
        </p>
      ) : null}

      <PillButton type="submit" disabled={loading} className="w-full justify-between">
        {loading ? FORM_COPY.submitting : FORM_COPY.submit}
      </PillButton>
      <p className="text-center text-xs text-k-ink-muted">
        Solo uso tus datos para contactarte sobre tu proyecto.{" "}
        <a href={Routes.serviciosPrivacy} target="_blank" rel="noopener" className="underline underline-offset-2">
          Aviso de privacidad
        </a>
      </p>
    </form>
  );
}
