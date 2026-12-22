"use client";

import { useState, useMemo } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { useQuery } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { useUser } from "kadesh/utils/UserContext";
import { Role } from "kadesh/constants/constans";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import { canViewCompanyWideLeads } from "kadesh/components/profile/usuarios/can";
import {
  SAAS_QUOTATIONS_LIST_QUERY,
  type SaasQuotationRow,
  type SaasQuotationsListResponse,
  type SaasQuotationsListVariables,
} from "../queries";

export const QUOTATIONS_LIST_PAGE_SIZE = 10;

export interface UseQuotationsListOptions {
  userId: string;
}

export function useQuotationsList({ userId }: UseQuotationsListOptions) {
  const { user } = useUser();
  const isAdminCompany =
    user?.roles?.some((r) => r.name === Role.ADMIN_COMPANY) ?? false;
  const canSeeCompanyQuotations =
    canViewCompanyWideLeads(user) || isAdminCompany;

  const [page, setPage] = useState(1);

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !userId,
  });

  const companyId = userData?.user?.company?.id ?? null;
  const companyName = userData?.user?.company?.name ?? null;

  useApplyOnKeyChange(
    [companyId, canSeeCompanyQuotations, userId].join("\0"),
    () => {
      setPage(1);
    },
  );

  const where = useMemo(() => {
    if (!companyId) return null;
    const byCompany = { company: { id: { equals: companyId } } };
    if (canSeeCompanyQuotations) return byCompany;
    if (!userId) return null;
    return {
      AND: [byCompany, { assignedSeller: { id: { equals: userId } } }],
    };
  }, [companyId, canSeeCompanyQuotations, userId]);

  const skip = (page - 1) * QUOTATIONS_LIST_PAGE_SIZE;

  const { data, loading, error, refetch } = useQuery<
    SaasQuotationsListResponse,
    SaasQuotationsListVariables
  >(SAAS_QUOTATIONS_LIST_QUERY, {
    variables: {
      where: where ?? { id: { equals: "__none__" } },
      orderBy: [{ createdAt: "desc" }],
      take: QUOTATIONS_LIST_PAGE_SIZE + 1,
      skip,
    },
    skip: !companyId || !where,
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  const rawRows = data?.saasQuotations ?? [];
  const hasNextPage = rawRows.length > QUOTATIONS_LIST_PAGE_SIZE;
  const rows: SaasQuotationRow[] = hasNextPage
    ? rawRows.slice(0, QUOTATIONS_LIST_PAGE_SIZE)
    : rawRows;
  const hasPrevPage = page > 1;

  return {
    companyId,
    companyName,
    isAdminCompany: canSeeCompanyQuotations,
    page,
    setPage,
    rows,
    loading,
    error,
    refetch,
    hasNextPage,
    hasPrevPage,
    pageSize: QUOTATIONS_LIST_PAGE_SIZE,
  };
}
