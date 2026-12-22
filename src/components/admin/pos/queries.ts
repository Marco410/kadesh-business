import { gql } from "@apollo/client";

/**
 * Kadesh POS en Operaciones. Todo sale de la API generada de kadesh-back: un admin de plataforma
 * lee las listas `Pos*` de todos los negocios. Aquí solo se escribe `SaasCompanyApp` (`adminOnly`),
 * que dice si un negocio puede vender; los planes van en `plans.ts`. Sin polling.
 */

const POS_APP_FIELDS = gql`
  fragment AdminPosAppFields on SaasCompanyApp {
    id
    status
    trialEndsAt
    graceEndsAt
    planName
    planCost
    planCurrency
    planFrequency
    currentPeriodEnd
    cancelAtPeriodEnd
    stripeSubscriptionId
    activatedAt
    company {
      id
      name
    }
  }
`;

export type AdminPosApp = {
  id: string;
  status?: string | null;
  trialEndsAt?: string | null;
  graceEndsAt?: string | null;
  planName?: string | null;
  planCost?: number | null;
  planCurrency?: string | null;
  planFrequency?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean | null;
  stripeSubscriptionId?: string | null;
  activatedAt?: string | null;
  company?: { id: string; name?: string | null } | null;
};

/** Una petición: 9 conteos y hasta 20 filas. */
export const ADMIN_POS_OVERVIEW_QUERY = gql`
  query AdminPosOverview(
    $allWhere: SaasCompanyAppWhereInput!
    $trialWhere: SaasCompanyAppWhereInput!
    $activeWhere: SaasCompanyAppWhereInput!
    $graceWhere: SaasCompanyAppWhereInput!
    $readOnlyWhere: SaasCompanyAppWhereInput!
    $newWhere: SaasCompanyAppWhereInput!
    $endingWhere: SaasCompanyAppWhereInput!
    $salesWhere: PosSaleWhereInput!
    $devicesWhere: PosDeviceWhereInput!
  ) {
    total: saasCompanyAppsCount(where: $allWhere)
    trial: saasCompanyAppsCount(where: $trialWhere)
    active: saasCompanyAppsCount(where: $activeWhere)
    grace: saasCompanyAppsCount(where: $graceWhere)
    readOnly: saasCompanyAppsCount(where: $readOnlyWhere)
    recent: saasCompanyAppsCount(where: $newWhere)
    ending: saasCompanyAppsCount(where: $endingWhere)
    sales: posSalesCount(where: $salesWhere)
    devices: posDevicesCount(where: $devicesWhere)
    endingApps: saasCompanyApps(where: $endingWhere, orderBy: [{ trialEndsAt: asc }], take: 10) {
      ...AdminPosAppFields
    }
    graceApps: saasCompanyApps(where: $graceWhere, orderBy: [{ graceEndsAt: asc }], take: 10) {
      ...AdminPosAppFields
    }
  }
  ${POS_APP_FIELDS}
`;

export type AdminPosOverviewResponse = {
  total: number;
  trial: number;
  active: number;
  grace: number;
  readOnly: number;
  recent: number;
  ending: number;
  sales: number;
  devices: number;
  endingApps: AdminPosApp[];
  graceApps: AdminPosApp[];
};

export const ADMIN_POS_BUSINESSES_QUERY = gql`
  query AdminPosBusinesses(
    $where: SaasCompanyAppWhereInput!
    $take: Int!
    $skip: Int!
    $allWhere: SaasCompanyAppWhereInput!
    $trialWhere: SaasCompanyAppWhereInput!
    $activeWhere: SaasCompanyAppWhereInput!
    $graceWhere: SaasCompanyAppWhereInput!
    $readOnlyWhere: SaasCompanyAppWhereInput!
    $cancelledWhere: SaasCompanyAppWhereInput!
  ) {
    saasCompanyApps(where: $where, orderBy: [{ createdAt: desc }], take: $take, skip: $skip) {
      ...AdminPosAppFields
    }
    all: saasCompanyAppsCount(where: $allWhere)
    trial: saasCompanyAppsCount(where: $trialWhere)
    active: saasCompanyAppsCount(where: $activeWhere)
    grace: saasCompanyAppsCount(where: $graceWhere)
    read_only: saasCompanyAppsCount(where: $readOnlyWhere)
    cancelled: saasCompanyAppsCount(where: $cancelledWhere)
  }
  ${POS_APP_FIELDS}
`;

export type AdminPosBusinessesResponse = {
  saasCompanyApps: AdminPosApp[];
  all: number;
  trial: number;
  active: number;
  grace: number;
  read_only: number;
  cancelled: number;
};

/** Al abrir un negocio: una petición con 7 conteos, su última venta y sus 10 últimos movimientos. */
export const ADMIN_POS_BUSINESS_QUERY = gql`
  query AdminPosBusiness($companyId: ID!, $salesSince: DateTime!) {
    saasCompanyApps(where: { app: { equals: "pos" }, company: { id: { equals: $companyId } } }, take: 1) {
      ...AdminPosAppFields
      billingUser {
        id
        name
        lastName
        email
      }
    }
    branches: posBranchesCount(where: { company: { id: { equals: $companyId } }, isActive: { equals: true } })
    registers: posRegistersCount(where: { company: { id: { equals: $companyId } }, isActive: { equals: true } })
    staff: posStaffsCount(where: { company: { id: { equals: $companyId } }, isActive: { equals: true } })
    products: posProductsCount(where: { company: { id: { equals: $companyId } }, isActive: { equals: true } })
    customers: posCustomersCount(where: { company: { id: { equals: $companyId } }, isActive: { equals: true } })
    devices: posDevicesCount(where: { company: { id: { equals: $companyId } } })
    sales: posSalesCount(
      where: {
        company: { id: { equals: $companyId } }
        status: { equals: "paid" }
        createdAt: { gte: $salesSince }
      }
    )
    lastSale: posSales(where: { company: { id: { equals: $companyId } } }, orderBy: [{ createdAt: desc }], take: 1) {
      id
      folio
      totalCents
      createdAt
    }
    posActivities(where: { company: { id: { equals: $companyId } } }, orderBy: [{ createdAt: desc }], take: 10) {
      id
      summary
      staffName
      amountCents
      createdAt
    }
  }
  ${POS_APP_FIELDS}
`;

export type AdminPosActivityRow = {
  id: string;
  summary?: string | null;
  staffName?: string | null;
  amountCents?: number | null;
  createdAt?: string | null;
  company?: { id: string; name?: string | null } | null;
};

export type AdminPosBusinessResponse = {
  saasCompanyApps: Array<
    AdminPosApp & {
      billingUser?: { id: string; name?: string | null; lastName?: string | null; email?: string | null } | null;
    }
  >;
  branches: number;
  registers: number;
  staff: number;
  products: number;
  customers: number;
  devices: number;
  sales: number;
  lastSale: Array<{ id: string; folio?: string | null; totalCents?: number | null; createdAt?: string | null }>;
  posActivities: AdminPosActivityRow[];
};

export const ADMIN_POS_ACTIVITY_QUERY = gql`
  query AdminPosActivity($where: PosActivityWhereInput!, $take: Int!, $skip: Int!) {
    posActivities(where: $where, orderBy: [{ createdAt: desc }], take: $take, skip: $skip) {
      id
      summary
      staffName
      amountCents
      createdAt
      company {
        id
        name
      }
    }
    total: posActivitiesCount(where: $where)
  }
`;

export type AdminPosActivityResponse = { posActivities: AdminPosActivityRow[]; total: number };

export const ADMIN_UPDATE_POS_APP_MUTATION = gql`
  mutation AdminUpdatePosApp($id: ID!, $data: SaasCompanyAppUpdateInput!) {
    updateSaasCompanyApp(where: { id: $id }, data: $data) {
      ...AdminPosAppFields
    }
  }
  ${POS_APP_FIELDS}
`;
