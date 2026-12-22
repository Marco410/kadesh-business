"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@apollo/client";
import { formatDateShort } from "kadesh/utils/format-date";
import { cn } from "kadesh/utils/cn";
import { CLICK_ROW_CLASS, TD_BASE_CLASS, TH_BASE_CLASS } from "../analytics/analyticsStyles";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { PHONE_CARD_CLASS } from "../clients/clientsStyles";
import { adminErrorText } from "../errors";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminPagination,
  AdminSearchInput,
  surfaceClass,
} from "../ui";
import AdminStoreOrderDrawer from "./AdminStoreOrderDrawer";
import StoreOrderBadges from "./StoreOrderBadges";
import {
  ADMIN_STORE_ORDERS_PAGE_SIZE,
  STORE_ORDER_QUEUE_OPTIONS,
  STORE_PAYMENT_METHOD_LABELS,
  formatCents,
  type StoreOrderQueue,
} from "./constants";
import { ADMIN_STORE_ORDERS_QUERY, type AdminStoreOrderRow, type AdminStoreOrdersResponse } from "./order-queries";
import { CODE_CLASS, MONEY_CLASS, MONO_CLASS, toneChip } from "./storeStyles";

const TH = cn(TH_BASE_CLASS, "px-4 py-3");
const TD = cn(TD_BASE_CLASS, "px-4 py-3 align-middle");

function placeLabel(row: AdminStoreOrderRow) {
  return [row.shipCity, row.shipStateName].filter(Boolean).join(", ") || "Sin dirección";
}

function piecesLabel(row: AdminStoreOrderRow) {
  return `${row.itemsCount} ${row.itemsCount === 1 ? "pieza" : "piezas"}`;
}

/** Payment method: gray chip (card and transfer are both normal). */
function MethodChip({ method }: { method: string }) {
  return <span className={toneChip("gray")}>{STORE_PAYMENT_METHOD_LABELS[method] ?? method}</span>;
}

/** `?cola=`: no value = «Por surtir» (the daily work); `todos` = every order. */
function parseQueue(value: string | null): StoreOrderQueue {
  if (value === "todos") return "";
  return STORE_ORDER_QUEUE_OPTIONS.find((option) => option.value && option.value === value)?.value ?? "toFulfill";
}

/**
 * Tienda → Pedidos: the orders of the store by working queue (proofs to review, to fulfil,
 * waiting for payment…). The open order lives in `?pedido=`, so the bell can link straight to it;
 * `?cola=` sets the queue.
 */
export default function AdminStoreOrdersPanel() {
  const searchParams = useSearchParams();
  const { setParams } = useAdminNavigation();
  const selectedId = searchParams.get("pedido");
  const queue = parseQueue(searchParams.get("cola"));

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  // The page belongs to one queue + search: changing either starts at page 1 in the same render,
  // so a chip click or a search sends one request (not one for the old filter's page 1 first).
  const pageKey = `${queue}|${debouncedSearch.trim()}`;
  const [pageState, setPageState] = useState({ key: pageKey, page: 1 });
  const page = pageState.key === pageKey ? pageState.page : 1;
  const setPage = (next: number) => setPageState({ key: pageKey, page: next });

  const variables = useMemo(
    () => ({
      search: debouncedSearch.trim() || null,
      // Searching looks through every order, whatever the queue.
      queue: debouncedSearch.trim() ? null : queue || null,
      take: ADMIN_STORE_ORDERS_PAGE_SIZE,
      skip: (page - 1) * ADMIN_STORE_ORDERS_PAGE_SIZE,
    }),
    [debouncedSearch, page, queue],
  );

  // Orders move between queues on their own (a buyer uploads a proof, a card payment lands, the
  // expiry cron cancels one), so a queue cached earlier is never shown: switching the queue, the
  // page or the search always asks the server (one request) and shows the loading rows until it
  // answers. Rows and counts then come from that same response, so they always agree.
  // `cache-first` afterwards only keeps re-renders from asking again; `refetch()` still goes out.
  const { data, previousData, loading, error, refetch } = useQuery<AdminStoreOrdersResponse>(ADMIN_STORE_ORDERS_QUERY, {
    variables,
    fetchPolicy: "network-only",
    nextFetchPolicy: "cache-first",
  });

  const rows = data?.adminStoreOrders.items ?? [];
  const total = data?.adminStoreOrders.total ?? 0;
  // While the next queue loads, the chips keep the counts of the last answer instead of blinking.
  const queueCounts = (data ?? previousData)?.adminStoreOrders.queues ?? [];
  const options = STORE_ORDER_QUEUE_OPTIONS.map((option) => ({
    ...option,
    count: queueCounts.find((entry) => entry.key === option.value)?.count ?? null,
  }));

  return (
    <div className="flex flex-col gap-4">
      <AdminStoreOrderDrawer
        orderId={selectedId}
        onClose={() => setParams({ pedido: null })}
        // Only the queue on screen is asked again; the others ask the server when opened.
        onChanged={() => void refetch()}
      />

      <AdminSearchInput
        value={search}
        onChange={setSearch}
        placeholder="Buscar por folio, nombre, correo o teléfono"
      />
      <AdminFilterChips
        options={options}
        value={queue}
        onChange={(value) => setParams({ cola: value === "toFulfill" ? null : value || "todos" })}
      />

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudieron cargar los pedidos. Intenta de nuevo.")} />
      ) : loading && !data ? (
        <AdminLoadingRows rows={6} />
      ) : rows.length === 0 ? (
        <AdminEmptyState
          title="Sin pedidos aquí"
          description={
            debouncedSearch.trim() ? "Ningún pedido coincide con la búsqueda." : "No hay pedidos en esta cola por ahora."
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2 lg:hidden">
            {rows.map((row) => (
              <li key={row.id}>
                <button type="button" onClick={() => setParams({ pedido: row.id }, "push")} className={PHONE_CARD_CLASS}>
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className={CODE_CLASS}>{row.number}</span>
                      <span className="mt-0.5 block truncate font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                        {row.customerName || "Sin nombre"}
                        {row.guestCheckout ? <span className="font-normal tracking-normal text-dash-muted"> · cuenta nueva</span> : null}
                      </span>
                    </span>
                    <span className={cn(MONEY_CLASS, "shrink-0 text-base")}>{formatCents(row.totalCents)}</span>
                  </span>
                  <span className="mt-2 flex flex-wrap gap-1.5">
                    <StoreOrderBadges order={row} />
                  </span>
                  <span className={cn(MONO_CLASS, "mt-2 block truncate")}>
                    {placeLabel(row)} · {piecesLabel(row)} · {STORE_PAYMENT_METHOD_LABELS[row.paymentMethod] ?? row.paymentMethod} ·{" "}
                    {formatDateShort(row.createdAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className={cn(surfaceClass, "relative hidden overflow-x-auto lg:block")}>
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Pedido</th>
                  <th className={TH}>Cliente</th>
                  <th className={TH}>Estado</th>
                  <th className={TH}>Pago</th>
                  <th className={cn(TH, "text-right")}>Total</th>
                  <th className={TH}>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} onClick={() => setParams({ pedido: row.id }, "push")} className={CLICK_ROW_CLASS}>
                    <td className={cn(TD, "whitespace-nowrap")}>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setParams({ pedido: row.id }, "push");
                        }}
                        className={cn(CODE_CLASS, "cursor-pointer rounded-sm underline-offset-2 hover:underline", FOCUS_RING_CLASS)}
                      >
                        {row.number}
                      </button>
                    </td>
                    <td className={cn(TD, "max-w-[18rem]")}>
                      <span className="block truncate font-k-display font-semibold tracking-[-0.01em] text-dash-ink">
                        {row.customerName || "Sin nombre"}
                        {row.guestCheckout ? <span className="text-xs font-normal tracking-normal text-dash-muted"> · cuenta nueva</span> : null}
                      </span>
                      <span className={cn(MONO_CLASS, "block truncate")}>{placeLabel(row)}</span>
                    </td>
                    <td className={TD}>
                      <span className="flex flex-wrap gap-1.5">
                        <StoreOrderBadges order={row} />
                      </span>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap")}>
                      <span className="flex items-center gap-2">
                        <MethodChip method={row.paymentMethod} />
                        <span className="text-xs text-dash-muted">{piecesLabel(row)}</span>
                      </span>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap text-right")}>
                      <span className={cn(MONEY_CLASS, "text-[15px]")}>{formatCents(row.totalCents)}</span>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap", MONO_CLASS)}>{formatDateShort(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <AdminPagination
        totalCount={total}
        pageSize={ADMIN_STORE_ORDERS_PAGE_SIZE}
        currentPage={page}
        onPageChange={setPage}
      />
    </div>
  );
}
