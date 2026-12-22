/**
 * Brand v2 + color layer for Operaciones → Empresas / Personas (lists and 360 views).
 * Tables reuse `analytics/analyticsStyles.ts`; this file holds what is specific to clients:
 * subscription/payment tones and a few class strings. See README → «Rediseño v2: Empresas y Personas».
 */
import { TONE_TILE_CLASS, type AppTone } from "kadesh/components/app-shell/tones";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";

/**
 * Subscription status → tint. Active green, trial blue, overdue/unpaid red, cancelled gray,
 * incomplete amber; no plan or unknown → gray. Both spellings of "cancel(l)ed" (Stripe vs Kadesh).
 */
export const SUBSCRIPTION_STATUS_TONE: Record<string, AppTone> = {
  active: "green",
  trialing: "blue",
  past_due: "red",
  unpaid: "red",
  cancelled: "gray",
  canceled: "gray",
  incomplete: "amber",
  incomplete_expired: "amber",
};

export function subscriptionStatusTone(status: string | null | undefined): AppTone {
  return (status && SUBSCRIPTION_STATUS_TONE[status]) || "gray";
}

/** Payment (`SaasPayment.status`) → tint. */
export const PAYMENT_STATUS_TONE: Record<string, AppTone> = {
  succeeded: "green",
  failed: "red",
  refunded: "amber",
  cancelled: "gray",
  pending: "blue",
  processing: "blue",
};

/** Referral commission status → tint. */
export const COMMISSION_STATUS_TONE: Record<string, AppTone> = {
  PENDING: "amber",
  EARNED: "green",
  CANCELLED: "gray",
  PAID: "teal",
};

/** Tinted pill classes for a tone (pass as `AdminStatusBadge className`). */
export function tonePill(tone: AppTone): string {
  return TONE_TILE_CLASS[tone];
}

/** Gray chip (plan name, role). */
export const NEUTRAL_PILL_CLASS = TONE_TILE_CLASS.gray;

/** Mono uppercase label above a value or a list (inside cards). */
export const LABEL_CLASS = META_CLASS;

/** Hairline list inside a card. */
export const HAIRLINE_LIST_CLASS = "flex flex-col divide-y divide-dash-line";

/** Quiet text link in ink (replaces the old orange links). */
/** Add the text size (`text-sm` / `text-xs`) where it is used. */
export const QUIET_LINK_CLASS = `inline-flex cursor-pointer items-center gap-1 rounded-sm font-semibold text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;

/** Clickable name inside a row (company or person). */
export const NAME_BUTTON_CLASS = `cursor-pointer rounded-sm text-left font-k-display font-semibold tracking-[-0.01em] text-dash-ink underline-offset-2 hover:underline ${FOCUS_RING_CLASS}`;

/** Mono meta line (email, dates, ids). */
export const MONO_META_CLASS = "font-k-mono text-[0.72rem] text-dash-muted";

/** Card button of the phone lists. */
export const PHONE_CARD_CLASS = `w-full cursor-pointer rounded-[20px] border border-dash-line bg-dash-surface p-4 text-left transition-colors hover:border-dash-line-strong ${FOCUS_RING_CLASS}`;
