import { Routes } from "kadesh/core/routes";

/**
 * Solo dos botones en toda la landing: probar gratis (principal) y agendar demo (secundario).
 * Antes había ~9 textos distintos ("Probar gratis (70 leads)", "Regístrate gratis", "Acceder ahora"…)
 * y el visitante no sabía si eran la misma acción.
 */
export const TRIAL_CTA_LABEL = "Probar gratis 7 días";
export const DEMO_CTA_LABEL = "Agendar demo de 15 min";

export const TRIAL_CTA_HREF = Routes.auth.register;
export const DEMO_CTA_HREF = `${Routes.home}${Routes.navigation.scheduleDemo}`;

/**
 * «Créditos», no «leads»: los 70 de la prueba sirven para extraer y para Kadesh AI,
 * así que si usan la IA sacan menos de 70 prospectos.
 */
export const TRIAL_PERKS = [
  "7 días gratis",
  "70 créditos incluidos",
  "Sin tarjeta",
  "Datos públicos y legales",
] as const;
