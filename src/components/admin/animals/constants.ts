import { PET_PLACE_PUBLIC_ORIGIN } from "kadesh/components/admin/constants";
import { TONE_FILL_CLASS, TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { ANIMAL_STATUS_TONE } from "../pet/petStyles";

/** Mismos valores que `ANIMAL_LOGS_OPTIONS` en kadesh-back. */
export const ANIMAL_STATUS_LABELS: Record<string, string> = {
  register: "Registrado",
  adopted: "Adoptado",
  abandoned: "Abandonado",
  rescued: "Rescatado",
  in_family: "En familia",
  lost: "Perdido",
  found: "Encontrado",
  in_adoption: "En adopción",
};

/** Filtro por estatus actual (el registro más reciente de la bitácora); `""` = todos. */
export const ANIMAL_STATUS_FILTER_OPTIONS = Object.entries(ANIMAL_STATUS_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/**
 * Color layer (Kadesh Pet v2, 2026-12-22): one tone per status from `ANIMAL_STATUS_TONE`
 * (`pet/petStyles.ts`): lost red, found green, abandoned amber, rescued blue, in adoption violet,
 * adopted teal, in family and registered gray.
 */
export const ANIMAL_STATUS_CLASS: Record<string, string> = Object.fromEntries(
  Object.entries(ANIMAL_STATUS_TONE).map(([status, tone]) => [status, TONE_TILE_CLASS[tone]]),
);

export const ANIMAL_STATUS_DEFAULT_CLASS = TONE_TILE_CLASS.gray;

/** Sin bitácora o con un valor que no está en `ANIMAL_LOGS_OPTIONS` (lo devuelve `adminPetSummary`). */
export const ANIMAL_STATUS_NONE = "none";

export function animalStatusLabel(status: string): string {
  if (status === ANIMAL_STATUS_NONE) return "Sin estatus";
  return ANIMAL_STATUS_LABELS[status] ?? status;
}

/**
 * Orden de los estatus en gráficas: primero los casos abiertos (perdido, encontrado, en la
 * calle, en adopción), luego los que ya tienen hogar y al final los que no dicen nada.
 */
export const ANIMAL_STATUS_CHART_ORDER = [
  "lost",
  "found",
  "abandoned",
  "rescued",
  "in_adoption",
  "adopted",
  "in_family",
  "register",
  ANIMAL_STATUS_NONE,
];

/**
 * Solid fill of each status for bars (same tone as its pill). The two grays are told apart:
 * in family uses the gray foreground, registered a lighter line and «sin estatus» the faintest.
 */
export const ANIMAL_STATUS_BAR_CLASS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(ANIMAL_STATUS_TONE).map(([status, tone]) => [status, TONE_FILL_CLASS[tone]])),
  register: "bg-dash-line-strong",
  [ANIMAL_STATUS_NONE]: "bg-dash-surface-3",
};

/** `AnimalType.name` guarda el valor ("dog"); mismas etiquetas que `ANIMAL_TYPE_OPTIONS` en kadesh-back. */
export const ANIMAL_TYPE_LABELS: Record<string, string> = {
  dog: "Perro",
  cat: "Gato",
  bird: "Ave",
  fish: "Pez",
  reptil: "Reptil",
  mammal: "Mamífero",
};

export const REPORTED_BY_LABELS: Record<string, string> = {
  owner: "Dueño",
  volunteer: "Voluntario",
};

export const SEX_LABELS: Record<string, string> = {
  male: "Macho",
  female: "Hembra",
  unknown: "Desconocido",
};

export type AnimalCreatorFilter = "todos" | "usuario" | "admin";
export type AnimalFacebookFilter = "todos" | "pendiente" | "publicado";

export const CREATOR_FILTER_OPTIONS: Array<{ value: AnimalCreatorFilter; label: string }> = [
  { value: "todos", label: "Todos" },
  { value: "usuario", label: "De usuarios" },
  { value: "admin", label: "Del admin" },
];

export const FACEBOOK_FILTER_OPTIONS: Array<{ value: AnimalFacebookFilter; label: string }> = [
  { value: "todos", label: "Todos" },
  { value: "pendiente", label: "Sin publicar" },
  { value: "publicado", label: "Publicados" },
];

/** Valores que entiende `adminAnimals` en el back. */
export const CREATOR_FILTER_API: Record<AnimalCreatorFilter, string | null> = {
  todos: null,
  usuario: "user",
  admin: "admin",
};

export const FACEBOOK_FILTER_API: Record<AnimalFacebookFilter, string | null> = {
  todos: null,
  pendiente: "pending",
  publicado: "published",
};

export const ADMIN_ANIMALS_PAGE_SIZE = 20;

/** Ficha pública y formulario de edición en Kadesh Pet (kadesh-landing). */
export function petAnimalUrl(slug: string): string {
  return `${PET_PLACE_PUBLIC_ORIGIN}/animales/${encodeURIComponent(slug)}`;
}

export function petAnimalEditUrl(slug: string): string {
  return `${petAnimalUrl(slug)}/editar`;
}

/** Imagen 1080 × 1920 del cartel (historias y canal de WhatsApp). */
export function petAnimalStoryUrl(slug: string): string {
  return `${PET_PLACE_PUBLIC_ORIGIN}/cartel/${encodeURIComponent(slug)}/historia`;
}

/** Canal de WhatsApp de Kadesh Pet: `/canal` en la web redirige al canal que toque. */
export const PET_WHATSAPP_CHANNEL_URL = `${PET_PLACE_PUBLIC_ORIGIN}/canal`;

export function facebookPostUrl(postId: string): string {
  return `https://www.facebook.com/${postId}`;
}
