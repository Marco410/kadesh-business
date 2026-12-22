/**
 * Diagnosis form rules. Copy of kadesh-back `utils/services/diagnosisRequest.ts`: change both
 * together so the form and the API never disagree.
 */

export const DIAGNOSIS_PROJECT_TYPES = [
  { value: "custom_system", label: "Sistema a la medida" },
  { value: "mobile_app", label: "App móvil" },
  { value: "website", label: "Página web" },
  { value: "unsure", label: "No sé todavía" },
] as const;

export const DIAGNOSIS_BUDGETS = [
  { value: "under_10k", label: "Menos de $10,000" },
  { value: "10k_30k", label: "$10,000–$30,000" },
  { value: "30k_80k", label: "$30,000–$80,000" },
  { value: "over_80k", label: "Más de $80,000" },
  { value: "unsure", label: "No sé" },
] as const;

export const DIAGNOSIS_LIMITS = {
  nameMax: 120,
  businessMax: 160,
  emailMax: 160,
  messageMin: 10,
  messageMax: 2000,
} as const;

export type DiagnosisFormValues = {
  name: string;
  business: string;
  whatsapp: string;
  email: string;
  projectType: string;
  goal: string;
  budget: string;
};

export type DiagnosisField = keyof DiagnosisFormValues;
export type DiagnosisErrors = Partial<Record<DiagnosisField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type PhoneResult = { ok: true; digits: string } | { ok: false; reason: string };

/**
 * WhatsApp number: 10 digits for Mexico ("443 123 4567", "+52 443 123 4567", "521…"), or an
 * international number written with "+" or "00" and its country code (8 to 15 digits).
 */
export function normalizeWhatsappPhone(raw: string): PhoneResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, reason: "Escribe tu WhatsApp." };
  const international = trimmed.startsWith("+") || trimmed.startsWith("00");
  let digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("00")) digits = digits.slice(2);

  if (!international || digits.startsWith("52")) {
    let national = digits;
    if (digits.length === 13 && digits.startsWith("521")) national = digits.slice(3);
    else if (digits.length === 12 && digits.startsWith("52")) national = digits.slice(2);
    if (national.length === 10) return { ok: true, digits: `52${national}` };
    return {
      ok: false,
      reason: international
        ? "Un número de México lleva 10 dígitos después del +52."
        : "Escribe tu WhatsApp a 10 dígitos. Si no es de México, ponle + y la lada de tu país.",
    };
  }

  if (digits.length < 8 || digits.length > 15) {
    return { ok: false, reason: "Revisa el número: con lada internacional lleva de 8 a 15 dígitos." };
  }
  return { ok: true, digits };
}

export function validateDiagnosisForm(values: DiagnosisFormValues): DiagnosisErrors {
  const errors: DiagnosisErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = "Escribe tu nombre.";
  else if (name.length > DIAGNOSIS_LIMITS.nameMax) errors.name = "El nombre es muy largo.";

  const business = values.business.trim();
  if (!business) errors.business = "Escribe el nombre de tu negocio.";
  else if (business.length > DIAGNOSIS_LIMITS.businessMax) errors.business = "El nombre del negocio es muy largo.";

  const phone = normalizeWhatsappPhone(values.whatsapp);
  if (!phone.ok) errors.whatsapp = phone.reason;

  const email = values.email.trim();
  if (email && (email.length > DIAGNOSIS_LIMITS.emailMax || !EMAIL_PATTERN.test(email))) {
    errors.email = "Revisa tu correo o déjalo vacío.";
  }

  if (!DIAGNOSIS_PROJECT_TYPES.some((option) => option.value === values.projectType)) {
    errors.projectType = "Elige el tipo de proyecto.";
  }

  const goal = values.goal.trim();
  if (goal.length < DIAGNOSIS_LIMITS.messageMin) {
    errors.goal = "Cuéntame en una o dos frases qué quieres resolver.";
  } else if (goal.length > DIAGNOSIS_LIMITS.messageMax) {
    errors.goal = `Máximo ${DIAGNOSIS_LIMITS.messageMax.toLocaleString("es-MX")} caracteres.`;
  }

  if (!DIAGNOSIS_BUDGETS.some((option) => option.value === values.budget)) {
    errors.budget = "Elige un presupuesto aproximado (puede ser «No sé»).";
  }

  return errors;
}
