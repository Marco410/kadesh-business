import { gql } from "@apollo/client";
import type { AppTone } from "kadesh/components/app-shell/tones";
import { normalizeSearchText } from "kadesh/utils/normalizeSearchText";

/**
 * Requests of «Arma tu instalación» (pos.kadesh.com.mx/precios) and its prices. The list comes from
 * the generated API (platform admins only); prices are saved with `adminSavePosInstallationPricing`,
 * which checks them and moves the version. No polling.
 */

/** Same values as `INSTALLATION_STATUS` in kadesh-back (models/Pos/InstallationRequest/constants.ts). */
export const INSTALLATION_STATUSES = [
  { value: "new", label: "Nueva", plural: "Nuevas", tone: "blue" },
  { value: "contacted", label: "Contactada", plural: "Contactadas", tone: "teal" },
  { value: "quoted", label: "Cotizada", plural: "Cotizadas", tone: "violet" },
  { value: "scheduled", label: "Agendada", plural: "Agendadas", tone: "amber" },
  { value: "installed", label: "Instalada", plural: "Instaladas", tone: "green" },
  { value: "cancelled", label: "Cancelada", plural: "Canceladas", tone: "gray" },
] as const satisfies ReadonlyArray<{ value: string; label: string; plural: string; tone: AppTone }>;

export type InstallationStatus = (typeof INSTALLATION_STATUSES)[number]["value"];
export type InstallationFilter = "all" | InstallationStatus;

export const installationStatus = (value: string) => INSTALLATION_STATUSES.find((s) => s.value === value) ?? INSTALLATION_STATUSES[0];

export function parseInstallationFilter(value: string | null): InstallationFilter {
  return INSTALLATION_STATUSES.find((s) => s.value === value)?.value ?? "all";
}

/** Request open in the drawer (`&solicitud=<id>`); the notification links to it. */
export const INSTALLATION_PARAM = "solicitud";
/** `&detalle=precios` opens the prices instead of the requests. */
export const INSTALLATION_VIEW_PARAM = "detalle";
export const INSTALLATION_PAGE_SIZE = 25;

/** Below 20 % the profit is marked. */
export const LOW_MARGIN_BPS = 2000;

export const marginText = (bps: number) => `${(bps / 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })} %`;

export function installationWhere(filter: InstallationFilter, search: string): Record<string, unknown> {
  const text = normalizeSearchText(search);
  // The WhatsApp is saved as digits only: "443 123" has to find it.
  const term = /^[\d\s+()-]+$/.test(text) ? text.replace(/\D/g, "") : text;
  return {
    ...(filter === "all" ? {} : { status: { equals: filter } }),
    ...(term ? { searchText: { contains: term } } : {}),
  };
}

const ROW_FIELDS = `id name city businessType status totalCents toQuote marginBps isProfitPartial createdAt`;

export const ADMIN_INSTALLATIONS_QUERY = gql`
  query AdminPosInstallations(
    $where: InstallationRequestWhereInput!
    $take: Int!
    $skip: Int!
    ${["all", ...INSTALLATION_STATUSES.map((s) => s.value)].map((s) => `$${s}Where: InstallationRequestWhereInput!`).join("\n    ")}
  ) {
    installationRequests(where: $where, orderBy: [{ createdAt: desc }], take: $take, skip: $skip) {
      ${ROW_FIELDS}
    }
    ${["all", ...INSTALLATION_STATUSES.map((s) => s.value)].map((s) => `${s}: installationRequestsCount(where: $${s}Where)`).join("\n    ")}
  }
`;

export type AdminInstallationRow = {
  id: string;
  name: string;
  city: string;
  businessType: string;
  status: string;
  totalCents: number;
  toQuote: string[] | null;
  marginBps: number;
  isProfitPartial: boolean;
  createdAt: string;
};

export type AdminInstallationsResponse = { installationRequests: AdminInstallationRow[] } & Record<InstallationFilter, number>;

export const ADMIN_INSTALLATION_QUERY = gql`
  query AdminPosInstallation($id: ID!) {
    installationRequest(where: { id: $id }) {
      ${ROW_FIELDS}
      whatsapp preferredSchedule comments breakdown quotedLines costBreakdown costCents profitCents discountCents pricingVersion source attribution
    }
  }
`;

/** Final price and cost of a concept that was to be quoted. */
export type QuotedLine = { key: string; label: string; priceCents: number; costCents: number };

type AmountLine = { key: string; label: string; amountCents: number | null };

export type AdminInstallation = AdminInstallationRow & {
  whatsapp: string;
  preferredSchedule: string;
  comments: string;
  /** As sent by the customer; it does not change when something is quoted. */
  breakdown: AmountLine[] | null;
  quotedLines: QuotedLine[] | null;
  costBreakdown: AmountLine[] | null;
  costCents: number;
  profitCents: number;
  discountCents: number;
  pricingVersion: number;
  source: string;
  attribution: { utm_campaign?: string; landingPath?: string } | null;
};

export const ADMIN_UPDATE_INSTALLATION_MUTATION = gql`
  mutation AdminUpdatePosInstallation($id: ID!, $data: InstallationRequestUpdateInput!) {
    updateInstallationRequest(where: { id: $id }, data: $data) {
      id
      status
    }
  }
`;

/** The server recalculates total, cost and profit; a concept left out of `lines` is pending again. */
export const ADMIN_QUOTE_INSTALLATION_MUTATION = gql`
  mutation AdminQuotePosInstallation($id: ID!, $lines: [AdminPosInstallationQuotedLineInput!]!) {
    adminQuotePosInstallation(id: $id, lines: $lines) {
      id
      quotedLines
      totalCents
      costCents
      profitCents
      marginBps
      isProfitPartial
    }
  }
`;

export const centsToText = (cents: unknown) => (typeof cents === "number" ? String(cents / 100) : "");

/** "8.50" → 850. Empty, negative or not a number → null. */
export function textToCents(text: string): number | null {
  const value = Number(text.replace(/[$,\s]/g, ""));
  return text.trim() && Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : null;
}

export const ADMIN_INSTALLATION_PRICING_QUERY = gql`
  query AdminPosInstallationPricing {
    adminPosInstallationPricing {
      version
      prices
      costs
      updatedAt
    }
  }
`;

export const ADMIN_SAVE_INSTALLATION_PRICING_MUTATION = gql`
  mutation AdminSavePosInstallationPricing($expectedVersion: Int!, $prices: JSON!, $costs: JSON!) {
    adminSavePosInstallationPricing(expectedVersion: $expectedVersion, prices: $prices, costs: $costs) {
      version
      prices
      costs
      updatedAt
    }
  }
`;

export type InstallationZone = { id: string; name: string; places: string[]; priceCents: number };
export type InstallationPricing = {
  version: number;
  prices: { zones: InstallationZone[] } & Record<string, unknown>;
  costs: { zones: Record<string, number> } & Record<string, unknown>;
  updatedAt: string | null;
};
