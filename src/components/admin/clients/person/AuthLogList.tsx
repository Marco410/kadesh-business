"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { formatDateShort } from "kadesh/utils/format-date";
import { userAgentSummary } from "kadesh/utils/user-agent";
import { AlertCircleIcon, Login03Icon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { ADMIN_PAGE_SIZE, AUTH_STEP_LABELS } from "../../constants";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminPagination,
  AdminStatusBadge,
  formatPersonName,
  surfaceClass,
} from "../../ui";
import {
  ADMIN_AUTH_LOGS_QUERY,
  type AdminAuthLogsResponse,
} from "../clients-queries";

/**
 * Historial de accesos (`UserAuthLog`): logins, registros e intentos fallidos, con la IP y el
 * sistema y navegador desde donde entró. Lo escribe el backend.
 */
export default function AuthLogList({
  userId,
  companyId,
}: {
  userId?: string | null;
  companyId?: string | null;
}) {
  const [page, setPage] = useState(1);
  const where = useMemo(() => {
    if (userId) return { user: { id: { equals: userId } } };
    if (companyId) return { user: { company: { id: { equals: companyId } } } };
    return {};
  }, [userId, companyId]);

  const { data, loading, error } = useQuery<AdminAuthLogsResponse>(ADMIN_AUTH_LOGS_QUERY, {
    variables: { where, take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE },
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.userAuthLogs ?? [];
  const total = data?.userAuthLogsCount ?? 0;
  const showPerson = !userId;

  if (error) return <AdminErrorState message="No se pudo cargar el historial de accesos." />;
  if (loading && rows.length === 0) return <AdminLoadingRows rows={5} />;
  if (rows.length === 0) {
    return (
      <AdminEmptyState
        title="Sin accesos registrados"
        description="Cada inicio de sesión, alta o intento fallido aparece aquí."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className={cn(surfaceClass, "divide-y divide-dash-line")}>
        {rows.map((row) => (
          <li key={row.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
            {/* Color layer: failed attempts in red, the rest in the Accesos teal. */}
            <ToneIcon
              icon={row.success ? Login03Icon : AlertCircleIcon}
              tone={row.success ? "teal" : "red"}
              className="mt-0.5"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-dash-ink">
                {AUTH_STEP_LABELS[row.step ?? ""] ?? row.step ?? "Acceso"}
                {!row.success ? <AdminStatusBadge label="Falló" tone="danger" /> : null}
              </p>
              <p className="text-xs text-dash-muted">
                {showPerson
                  ? row.user
                    ? formatPersonName(row.user.name, row.user.lastName)
                    : row.emailMasked
                  : null}
                {!row.success && row.message ? `${showPerson ? " · " : ""}${row.message}` : null}
              </p>
              {row.ip || row.userAgent ? (
                <p className="font-k-mono text-[0.7rem] text-dash-faint">
                  {[userAgentSummary(row.userAgent), row.ip].filter(Boolean).join(" · ")}
                </p>
              ) : null}
            </div>
            <time
              dateTime={row.createdAt}
              className="shrink-0 text-xs tabular-nums text-dash-faint"
            >
              {formatDateShort(row.createdAt, true)}
            </time>
            </div>
          </li>
        ))}
      </ul>
      <AdminPagination
        totalCount={total}
        pageSize={ADMIN_PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
