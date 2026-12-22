"use client";

import { useQuery } from "@apollo/client";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "../analytics/analyticsStyles";
import { NAME_BUTTON_CLASS, PHONE_CARD_CLASS } from "../clients/clientsStyles";
import { adminErrorText } from "../errors";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { formatCents } from "../store/constants";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  surfaceClass,
} from "../ui";
import AdminAdEditor from "./AdminAdEditor";
import {
  ADMIN_ADS_PAGE_SIZE,
  AD_KIND_LABELS,
  AD_KIND_OPTIONS,
  AD_NEW,
  AD_PAYMENT_STATUS_LABELS,
  AD_PLACEMENT_LABELS,
  AD_STATS_DAY_OPTIONS,
  AD_STATS_DEFAULT_DAYS,
  AD_STATUS_OPTIONS,
  adTone,
  formatCtr,
} from "./constants";
import { ADMIN_ADS_QUERY, type AdminAdRow, type AdminAdsResponse } from "./queries";
import { AD_PAYMENT_TONE, AD_STATUS_DOT, METRIC_CLASS, MONO_CLASS, adListState, adPill } from "./adsStyles";

const STATUS_FILTERS = [
  { value: "", label: "Todos" },
  ...AD_STATUS_OPTIONS.map((option) => ({ ...option, dot: AD_STATUS_DOT[option.value] })),
];

const TH = cn(TH_BASE_CLASS, "px-4 py-3");
const TD = cn(TD_BASE_CLASS, "px-4 py-3 align-middle");

function AdThumb({ row, size = 48 }: { row: AdminAdRow; size?: number }) {
  const tone = adTone(row.tone);
  if (row.imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={row.imageUrl}
        alt=""
        className="shrink-0 rounded-[12px] border border-dash-line object-cover"
        style={{ width: size, height: size }}
        loading="lazy"
      />
    );
  }
  return (
    <span
      className={`shrink-0 rounded-[12px] border border-dash-line ${tone.card}`}
      style={{ ...tone.vars, width: size, height: size }}
      aria-hidden
    />
  );
}

function AdPills({ row }: { row: AdminAdRow }) {
  const state = adListState(row);
  return (
    <>
      <span className={adPill(state.tone)}>{state.label}</span>
      {row.kind !== "house" ? (
        <span className={adPill(AD_PAYMENT_TONE[row.paymentStatus] ?? "gray")}>
          {AD_PAYMENT_STATUS_LABELS[row.paymentStatus] ?? row.paymentStatus}
        </span>
      ) : null}
    </>
  );
}

function adMeta(row: AdminAdRow) {
  return [
    AD_KIND_LABELS[row.kind] ?? row.kind,
    row.targetLabel,
    row.advertiserName,
    row.priceCents > 0 ? formatCents(row.priceCents) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function adWhere(row: AdminAdRow) {
  return `${row.placements.map((placement) => AD_PLACEMENT_LABELS[placement] ?? placement).join(", ")}${
    row.geoScope === "radius" ? ` · ${row.zoneLabel || "Por zona"}` : ""
  }`;
}
const KIND_FILTERS = [{ value: "", label: "Todos" }, ...AD_KIND_OPTIONS.map(({ value, label }) => ({ value, label }))];

function period(start: string | null, end: string | null): string {
  if (!start && !end) return "Sin fechas";
  if (!end) return `Desde el ${formatDateShort(`${start}T12:00:00`)}`;
  if (!start) return `Hasta el ${formatDateShort(`${end}T12:00:00`)}`;
  return `${formatDateShort(`${start}T12:00:00`)} – ${formatDateShort(`${end}T12:00:00`)}`;
}

/**
 * Anuncios → lista: every ad with its status, payment and impressions and clicks of the period.
 * Filters and page live in the URL (`estado`, `tipo`, `q`, `pagina`, `dias`); the editor opens
 * with `?anuncio=`. One request per change; the list asks for 20 rows.
 */
function Metric({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col">
      <span className={cn(METRIC_CLASS, "text-base")}>{value}</span>
      <span className="text-xs text-dash-faint">{label}</span>
    </span>
  );
}

export default function AdminAdsPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const status = searchParams.get("estado") ?? "";
  const kind = searchParams.get("tipo") ?? "";
  const page = Math.max(1, Number(searchParams.get("pagina")) || 1);
  const days =
    AD_STATS_DAY_OPTIONS.find((option) => option.value === searchParams.get("dias"))?.value ?? String(AD_STATS_DEFAULT_DAYS);
  const editing = searchParams.get("anuncio");
  const search = useDebouncedValue(searchParams.get("q") ?? "", 300);

  const { data, loading, error, refetch } = useQuery<AdminAdsResponse>(ADMIN_ADS_QUERY, {
    variables: {
      take: ADMIN_ADS_PAGE_SIZE,
      skip: (page - 1) * ADMIN_ADS_PAGE_SIZE,
      status: status || null,
      kind: kind || null,
      search: search.trim() || null,
      days: Number(days),
    },
    fetchPolicy: "cache-and-network",
  });
  const rows = data?.adminAds.items ?? [];
  const total = data?.adminAds.total ?? 0;

  const closeEditor = () => setParams({ anuncio: null });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <AdminButton variant="dark" icon={PlusSignIcon} onClick={() => setParams({ anuncio: AD_NEW }, "push")}>
          Nuevo anuncio
        </AdminButton>
        <div className="min-w-0 flex-1 basis-64">
          <AdminSearchInput
            value={searchParams.get("q") ?? ""}
            onChange={(value) => setParams({ q: value || null, pagina: null })}
            placeholder="Busca por título o anunciante"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <AdminFilterChips label="Estado" options={STATUS_FILTERS} value={status} onChange={(value) => setParams({ estado: value || null, pagina: null })} />
        <AdminFilterChips label="Tipo" options={KIND_FILTERS} value={kind} onChange={(value) => setParams({ tipo: value || null, pagina: null })} />
        <AdminFilterChips
          label="Números de"
          options={[...AD_STATS_DAY_OPTIONS]}
          value={days}
          onChange={(value) => setParams({ dias: value === String(AD_STATS_DEFAULT_DAYS) ? null : value })}
        />
      </div>

      {editing ? (
        <AdminAdEditor
          key={editing}
          adId={editing === AD_NEW ? null : editing}
          onClose={closeEditor}
          onSaved={() => {
            closeEditor();
            void refetch();
          }}
        />
      ) : null}

      {error && rows.length === 0 ? (
        <AdminErrorState message={adminErrorText(error, "No se pudieron cargar los anuncios. Intenta de nuevo.")} />
      ) : loading && rows.length === 0 ? (
        <AdminLoadingRows rows={5} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title={status || kind || search ? "Sin anuncios con esos filtros" : "Todavía no hay anuncios"}
          description="Crea el primero: todos rotan en el mismo espacio y el peso reparte el tiempo."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2 lg:hidden">
            {rows.map((row) => (
              <li key={row.id}>
                <button type="button" onClick={() => setParams({ anuncio: row.id }, "push")} className={PHONE_CARD_CLASS}>
                  <span className="flex items-start gap-3">
                    <AdThumb row={row} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-k-display font-semibold tracking-[-0.01em] text-dash-ink [overflow-wrap:anywhere]">
                        {row.title}
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        <AdPills row={row} />
                      </span>
                      <span className="mt-1.5 block text-xs text-dash-muted">{adMeta(row)}</span>
                      <span className={cn(MONO_CLASS, "mt-0.5 block")}>
                        {period(row.startDate, row.endDate)} · {adWhere(row)}
                      </span>
                    </span>
                  </span>
                  <span className="mt-3 grid grid-cols-3 gap-2 border-t border-dash-line pt-3 text-left">
                    <Metric value={row.impressions.toLocaleString("es-MX")} label="impresiones" />
                    <Metric value={row.clicks.toLocaleString("es-MX")} label="clics" />
                    <Metric value={formatCtr(row.clicks, row.impressions)} label="tasa" />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto lg:block")}>
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Anuncio</th>
                  <th className={TH}>Estado</th>
                  <th className={TH}>Dónde y cuándo</th>
                  <th className={cn(TH, "text-right")}>Impresiones</th>
                  <th className={cn(TH, "text-right")}>Clics</th>
                  <th className={cn(TH, "text-right")}>Tasa</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} onClick={() => setParams({ anuncio: row.id }, "push")} className={CLICK_ROW_CLASS}>
                    <td className={cn(TD, "max-w-[24rem]")}>
                      <span className="flex min-w-0 items-center gap-3">
                        <AdThumb row={row} />
                        <span className="min-w-0">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setParams({ anuncio: row.id }, "push");
                            }}
                            className={cn(NAME_BUTTON_CLASS, "block max-w-full truncate")}
                          >
                            {row.title}
                          </button>
                          <span className="block truncate text-xs text-dash-muted">{adMeta(row)}</span>
                        </span>
                      </span>
                    </td>
                    <td className={TD}>
                      <span className="flex flex-wrap gap-1.5">
                        <AdPills row={row} />
                      </span>
                    </td>
                    <td className={cn(TD, "max-w-[16rem]")}>
                      <span className="block truncate text-xs text-dash-soft">{adWhere(row)}</span>
                      <span className={cn(MONO_CLASS, "block truncate")}>{period(row.startDate, row.endDate)}</span>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap text-right")}>
                      <span className={cn(METRIC_CLASS, "text-[15px]")}>{row.impressions.toLocaleString("es-MX")}</span>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap text-right")}>
                      <span className={cn(METRIC_CLASS, "text-[15px]")}>{row.clicks.toLocaleString("es-MX")}</span>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap text-right")}>
                      <span className={cn(METRIC_CLASS, "text-[15px]")}>{formatCtr(row.clicks, row.impressions)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <AdminPagination
            totalCount={total}
            pageSize={ADMIN_ADS_PAGE_SIZE}
            currentPage={page}
            onPageChange={(next) => setParams({ pagina: next > 1 ? String(next) : null })}
          />
        </>
      )}
    </div>
  );
}
