"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { trackFbq } from "kadesh/utils/facebook-pixel";
import { PRIMARY_CTA_CLASS } from "kadesh/components/home/landing-cta";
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

const FIELD_ORDER: DiagnosisField[] = ["name", "business", "whatsapp", "email", "projectType", "goal", "budget"];

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-[#212121] caret-orange-700 placeholder:text-[#757575] focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/30 dark:bg-[#121212] dark:text-white dark:placeholder:text-[#9e9e9e]";

function borderFor(hasError: boolean): string {
  return hasError ? "border-red-600 dark:border-red-500" : "border-[#d6d6d6] dark:border-[#3a3a3a]";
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
    if (first) document.getElementById(`diagnosis-${first}`)?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (website.trim()) {
      setSent(true);
      return;
    }

    const found = validateDiagnosisForm(values);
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
            projectType: values.projectType,
            goal: values.goal.trim(),
            budget: values.budget,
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
      trackFbq("Lead", { content_name: "servicios", content_category: values.projectType });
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
        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={48} className="text-orange-700 dark:text-orange-400" aria-hidden />
        <p className="text-lg font-semibold text-[#212121] dark:text-white">{FORM_COPY.success}</p>
        <ServicesWhatsAppButton
          label={FORM_COPY.successWhatsApp}
          placement="form_success"
          className={`${PRIMARY_CTA_CLASS} w-full sm:w-auto`}
        />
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
          <label htmlFor="diagnosis-name" className="mb-1.5 block text-sm font-semibold text-[#212121] dark:text-white">
            Nombre <span className="text-orange-800 dark:text-orange-400">*</span>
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
          <label htmlFor="diagnosis-business" className="mb-1.5 block text-sm font-semibold text-[#212121] dark:text-white">
            Negocio <span className="text-orange-800 dark:text-orange-400">*</span>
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
          <label htmlFor="diagnosis-whatsapp" className="mb-1.5 block text-sm font-semibold text-[#212121] dark:text-white">
            WhatsApp <span className="text-orange-800 dark:text-orange-400">*</span>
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
          <p id="diagnosis-whatsapp-hint" className="mt-1.5 text-xs text-[#757575] dark:text-[#9e9e9e]">
            10 dígitos. Si no es de México, empieza con + y la lada de tu país.
          </p>
          <FieldError id="diagnosis-whatsapp-error" message={errors.whatsapp} />
        </div>

        <div>
          <label htmlFor="diagnosis-email" className="mb-1.5 block text-sm font-semibold text-[#212121] dark:text-white">
            Correo <span className="font-normal text-[#757575] dark:text-[#9e9e9e]">(opcional)</span>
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
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-[#212121] dark:text-white">
          Tipo de proyecto <span className="text-orange-800 dark:text-orange-400">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DIAGNOSIS_PROJECT_TYPES.map((option, index) => {
            const checked = values.projectType === option.value;
            return (
              <label
                key={option.value}
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-600 ${
                  checked
                    ? "border-[#212121] bg-[#212121] text-white dark:border-white dark:bg-white dark:text-[#212121]"
                    : `${borderFor(Boolean(errors.projectType))} bg-white text-[#424242] hover:border-[#9e9e9e] dark:bg-[#121212] dark:text-[#e0e0e0]`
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
        <label htmlFor="diagnosis-goal" className="mb-1.5 block text-sm font-semibold text-[#212121] dark:text-white">
          ¿Qué quieres resolver? <span className="text-orange-800 dark:text-orange-400">*</span>
        </label>
        <textarea
          id="diagnosis-goal"
          rows={4}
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

      <div>
        <label htmlFor="diagnosis-budget" className="mb-1.5 block text-sm font-semibold text-[#212121] dark:text-white">
          Presupuesto aproximado <span className="text-orange-800 dark:text-orange-400">*</span>
        </label>
        <select
          id="diagnosis-budget"
          value={values.budget}
          onChange={(event) => setField("budget", event.target.value)}
          aria-invalid={Boolean(errors.budget)}
          aria-describedby={describedBy("budget")}
          className={`${inputClass} ${borderFor(Boolean(errors.budget))} min-h-12`}
        >
          <option value="" disabled>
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

      {submitError ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {submitError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className={`${PRIMARY_CTA_CLASS} w-full disabled:translate-y-0 disabled:cursor-wait disabled:opacity-70`}
      >
        {loading ? FORM_COPY.submitting : FORM_COPY.submit}
      </button>
      <p className="text-center text-xs text-[#757575] dark:text-[#9e9e9e]">
        Solo uso tus datos para contactarte sobre tu proyecto.
      </p>
    </form>
  );
}
