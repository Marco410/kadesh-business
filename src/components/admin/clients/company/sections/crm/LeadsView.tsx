"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { PipelineStatusDot } from "kadesh/components/profile/sales/PipelineStatusDot";
import { leadSourceToneClass } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import { ADMIN_PAGE_SIZE } from "../../../../constants";
import { useDebouncedValue } from "../../../../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  AdminStatusBadge,
  formatPersonName,
  surfaceClass,
} from "../../../../ui";
import {
  ADMIN_COMPANY_LEADS_QUERY,
  type AdminCompanyLeadsResponse,
} from "../../../crm-queries";
import { pipelineLabel, sortByPipeline } from "../../format";
import LeadQuickView from "../../LeadQuickView";
import { adminErrorText } from "kadesh/components/admin/errors";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_CLASS } from "../../../../analytics/analyticsStyles";
import { AdminAvatar } from "../../../../ui";
import { NAME_BUTTON_CLASS } from "../../../clientsStyles";

const td = `${TD_BASE_CLASS} px-3 py-3 align-top`;

export default function LeadsView({
  companyId,
  pipeline,
}: {
  companyId: string;
  pipeline: Array<{ key: string; count: number }>;
}) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("all");
  const [openLeadId, setOpenLeadId] = useState<string | null>(null);
  const debounced = useDebouncedValue(search);

  const variables = useMemo(() => {
    const companyIs = { id: { equals: companyId } };
    const filters: Record<string, unknown>[] = [{ saasCompany: { some: companyIs } }];
    if (stage !== "all") {
      filters.push({
        status: {
          some: { AND: [{ saasCompany: companyIs }, { pipelineStatus: { equals: stage } }] },
        },
      });
    }
    const q = debounced.trim();
    if (q) {
      filters.push({
        OR: [
          { businessName: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
          { category: { contains: q, mode: "insensitive" } },
        ],
      });
    }
    return {
      where: filters.length === 1 ? filters[0] : { AND: filters },
      statusWhere: { saasCompany: companyIs },
      sellerWhere: { company: companyIs },
      take: ADMIN_PAGE_SIZE,
      skip: (page - 1) * ADMIN_PAGE_SIZE,
    };
  }, [companyId, debounced, page, stage]);

  const { data, loading, error } = useQuery<AdminCompanyLeadsResponse>(
    ADMIN_COMPANY_LEADS_QUERY,
    { variables, fetchPolicy: "cache-and-network" },
  );
  const rows = data?.techBusinessLeads ?? [];
  const total = data?.techBusinessLeadsCount ?? 0;

  const stageOptions = useMemo(
    () => [
      { value: "all", label: "Todas" },
      ...sortByPipeline(pipeline).map((row) => ({
        value: row.key,
        label: `${pipelineLabel(row.key)} · ${row.count}`,
      })),
    ],
    [pipeline],
  );

  return (
    <div className="flex flex-col gap-3">
      <AdminSearchInput
        value={search}
        onChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        placeholder="Buscar negocio, teléfono, ciudad o categoría"
      />
      {pipeline.length > 0 ? (
        <AdminFilterChips
          label="Etapa"
          options={stageOptions}
          value={stage}
          onChange={(value) => {
            setStage(value);
            setPage(1);
          }}
        />
      ) : null}

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="Sin leads con ese filtro"
          description="Cuando extraigan o den de alta clientes, aparecen aquí."
        />
      ) : (
        <>
          <p className="text-sm text-dash-muted">
            {total} lead{total === 1 ? "" : "s"}. Toca uno para ver su historial en esta empresa.
          </p>
          <div className={cn(surfaceClass, "relative overflow-x-auto")}>
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr>
                  <th className={TH_CLASS}>Negocio</th>
                  <th className={TH_CLASS}>Etapa</th>
                  <th className={TH_CLASS}>Vendedor</th>
                  <th className={TH_CLASS}>Teléfono</th>
                  <th className={TH_CLASS}>Ubicación</th>
                  <th className={TH_CLASS}>Fuente</th>
                  <th className={TH_CLASS}>Alta</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((lead) => {
                  const status = lead.status[0];
                  const seller = lead.salesPerson[0];
                  return (
                    <tr key={lead.id} onClick={() => setOpenLeadId(lead.id)} className={CLICK_ROW_CLASS}>
                      <td className={td}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenLeadId(lead.id);
                          }}
                          className={NAME_BUTTON_CLASS}
                        >
                          {lead.businessName}
                        </button>
                        <p className="text-xs text-dash-faint">{lead.category || "—"}</p>
                      </td>
                      <td className={td}>
                        {/* Same pill as the customer Clientes table (PIPELINE_STATUS_TONE). */}
                        <PipelineStatusDot
                          status={status?.pipelineStatus}
                          variant="pill"
                          size="sm"
                          label={pipelineLabel(status?.pipelineStatus)}
                        />
                        {status?.opportunityLevel ? (
                          <p className="mt-1 text-xs text-dash-faint">
                            Oportunidad {status.opportunityLevel.toLowerCase()}
                          </p>
                        ) : null}
                      </td>
                      <td className={cn(td, "text-dash-muted")}>
                        {seller ? (
                          <span className="flex items-center gap-2">
                            <AdminAvatar name={seller.name} lastName={seller.lastName} size={24} />
                            <span className="min-w-0 text-dash-ink">
                              {lead.salesPerson
                                .map((person) => formatPersonName(person.name, person.lastName))
                                .join(", ")}
                            </span>
                          </span>
                        ) : (
                          "Sin asignar"
                        )}
                      </td>
                      <td className={cn(td, "whitespace-nowrap font-k-mono text-[0.78rem] text-dash-muted")}>
                        {lead.phone || "—"}
                      </td>
                      <td className={cn(td, "text-dash-muted")}>
                        {[lead.city, lead.state].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className={td}>
                        {lead.source ? (
                          <AdminStatusBadge label={lead.source} className={leadSourceToneClass(lead.source)} />
                        ) : (
                          <span className="text-dash-muted">—</span>
                        )}
                      </td>
                      <td className={cn(td, "whitespace-nowrap text-xs text-dash-faint")}>
                        {formatDateShort(lead.createdAt, false)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalCount={total}
            pageSize={ADMIN_PAGE_SIZE}
            currentPage={page}
            onPageChange={setPage}
          />
        </>
      )}

      <LeadQuickView
        leadId={openLeadId}
        companyId={companyId}
        onClose={() => setOpenLeadId(null)}
      />
    </div>
  );
}
