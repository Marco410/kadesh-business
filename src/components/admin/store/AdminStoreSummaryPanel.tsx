"use client";

import { useQuery } from "@apollo/client";
import { ColumnBars, HBarList } from "kadesh/components/app-shell";
import {
  Alert02Icon,
  ChartBarLineIcon,
  Coupon01Icon,
  CreditCardIcon,
  EyeIcon,
  MoneyBag02Icon,
  MoneyReceive01Icon,
  PackageIcon,
  ShoppingBag01Icon,
  ShoppingCart01Icon,
  Store01Icon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import ViewGuide from "../analytics/ViewGuide";
import { adminErrorText } from "../errors";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminFilterChips,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
} from "../ui";
import {
  STORE_PAYMENT_METHOD_LABELS,
  STORE_SECTIONS,
  STORE_SOURCE_LABELS,
  STORE_SUMMARY_DAY_OPTIONS,
  STORE_SUMMARY_DEFAULT_DAYS,
  formatCents,
  storeSummaryDelta,
} from "./constants";
import { ADMIN_STORE_SUMMARY_QUERY, type AdminStoreSummaryResponse } from "./summary-queries";
import { StoreSourceChip, StoreThumb } from "./StoreChips";
import { CODE_CLASS, LIST_BUTTON_CLASS, MONEY_CLASS, toneChip } from "./storeStyles";

const HELP = {
  revenue: "Lo que pagaron quienes compraron: productos, menos cupones, más el envío que se les cobró. Solo pedidos pagados que no se han reembolsado, en el día en que se pagaron.",
  margin: "Ventas menos el costo de los productos y lo que costó enviar cada paquete. No descuenta la comisión de Stripe. Si faltan costos por capturar, el margen sale más alto de lo real.",
  average: "Ventas entre número de pedidos.",
  refunds: "Pedidos pagados que se reembolsaron, contados el día en que se cancelaron. No están en las ventas.",
  views:
    "Productos activos cuya página se abrió más veces, desde que empezamos a contar. No cuentan los admins, los buscadores ni volver a abrirla en 30 min. Las piezas vendidas también son de siempre; los productos de Mercado Libre no tienen ventas aquí.",
  source: "De dónde sale lo vendido. Es interno: en la tienda todo aparece como vendido por Kadesh.",
};

const pesos = (cents: number) => formatCents(Math.round(cents));
const count = (value: number) => value.toLocaleString("es-MX");

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** "2026-11-19" → "19 nov"; "2026-11" → "nov 26". */
function bucketLabel(key: string, unit: "day" | "month"): string {
  if (unit === "month") return `${MONTHS[Number(key.slice(5, 7)) - 1] ?? key} ${key.slice(2, 4)}`;
  return formatDateShort(`${key}T12:00:00`, false);
}

/**
 * Tienda → Resumen: what the store sold in a period, what it cost and what needs attention in the
 * catalog. One request when it opens or the period changes; the backend keeps the answer 5 minutes.
 */
export default function AdminStoreSummaryPanel() {
  const { searchParams, setParams } = useAdminNavigation();
  const days =
    STORE_SUMMARY_DAY_OPTIONS.find((option) => option.value === searchParams.get("dias"))?.value ??
    String(STORE_SUMMARY_DEFAULT_DAYS);
  const { data, loading, error } = useQuery<AdminStoreSummaryResponse>(ADMIN_STORE_SUMMARY_QUERY, {
    variables: { days: Number(days) },
    fetchPolicy: "cache-and-network",
  });
  const summary = data?.adminStoreSummary;

  const periodChips = (
    <AdminFilterChips
      options={[...STORE_SUMMARY_DAY_OPTIONS]}
      value={days}
      onChange={(value) => setParams({ dias: value === String(STORE_SUMMARY_DEFAULT_DAYS) ? null : value })}
    />
  );

  if (error && !summary) {
    return <AdminErrorState message={adminErrorText(error, "No se pudo cargar el resumen. Intenta de nuevo.")} />;
  }
  if (!summary) return loading ? <AdminLoadingRows rows={6} /> : null;

  const periodLabel = STORE_SUMMARY_DAY_OPTIONS.find((option) => option.value === String(summary.days))?.label ?? "";
  const marginPct = summary.revenueCents > 0 ? Math.round((summary.marginCents / summary.revenueCents) * 100) : null;
  const byMonth = summary.seriesUnit === "month";
  const lastKey = summary.series[summary.series.length - 1]?.key;
  const goToProducts = () => setParams({ seccion: STORE_SECTIONS.PRODUCTS, dias: null });

  return (
    <div className="flex flex-col gap-4">
      <ViewGuide note={`Del ${bucketLabel(summary.from, "day")} al ${bucketLabel(summary.to, "day")}, hora del centro de México. Se actualiza cada 5 minutos.`}>
        Lo que vendió la tienda, lo que costó y lo que hay que atender en el catálogo. Una venta es un
        pedido pagado que no se ha reembolsado; no cuentan los pedidos de cuentas de prueba.
      </ViewGuide>

      <div className="flex justify-end">{periodChips}</div>

      {summary.orders === 0 && summary.refundedOrders === 0 ? (
        <AdminEmptyState
          title={`Sin ventas en ${periodLabel}`}
          description="Cuando se pague el primer pedido de este periodo, aquí salen las ventas, el margen y lo más vendido."
        />
      ) : (
        <>
          <AdminStatStrip ariaLabel="Ventas del periodo" columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
            <AdminStatTile
              bare
              variant="dark"
              icon={MoneyBag02Icon}
              iconTone="green"
              label="Ventas"
              value={pesos(summary.revenueCents)}
              hint={`${count(summary.orders)} ${summary.orders === 1 ? "pedido" : "pedidos"}`}
              help={HELP.revenue}
              delta={storeSummaryDelta(summary.revenueCents, summary.previousRevenueCents, pesos)}
            />
            <AdminStatTile
              bare
              icon={ChartBarLineIcon}
              iconTone="teal"
              label="Margen"
              value={pesos(summary.marginCents)}
              hint={marginPct != null ? `${marginPct} % de las ventas, antes de comisiones` : "Antes de comisiones"}
              help={HELP.margin}
              tone={summary.marginCents < 0 ? "danger" : "default"}
            />
            <AdminStatTile
              bare
              icon={ShoppingCart01Icon}
              iconTone="blue"
              label="Pedidos"
              value={count(summary.orders)}
              hint={`${count(summary.units)} ${summary.units === 1 ? "pieza" : "piezas"}`}
              delta={storeSummaryDelta(summary.orders, summary.previousOrders, count)}
            />
            <AdminStatTile
              bare
              icon={ShoppingBag01Icon}
              iconTone="gray"
              label="Pedido promedio"
              value={pesos(summary.averageOrderCents)}
              help={HELP.average}
            />
            <AdminStatTile
              bare
              icon={UserMultipleIcon}
              iconTone="violet"
              label="Personas que compraron"
              value={count(summary.buyers)}
              hint={summary.discountCents > 0 ? `${pesos(summary.discountCents)} en cupones` : "Sin cupones usados"}
            />
            <AdminStatTile
              bare
              icon={MoneyReceive01Icon}
              iconTone="amber"
              label="Reembolsos"
              value={pesos(summary.refundedCents)}
              hint={`${count(summary.refundedOrders)} ${summary.refundedOrders === 1 ? "pedido" : "pedidos"}`}
              help={HELP.refunds}
              tone={summary.refundedOrders > 0 ? "warning" : "default"}
            />
          </AdminStatStrip>

          <AdminSectionCard
            title={byMonth ? "Ventas por mes" : "Ventas por día"}
            description="Por el día en que se pagó cada pedido."
            icon={MoneyBag02Icon}
            tone="green"
          >
            <ColumnBars
              points={summary.series.map((point) => ({
                key: point.key,
                label: bucketLabel(point.key, summary.seriesUnit),
                value: Math.round(point.revenueCents / 100),
                title: `${bucketLabel(point.key, summary.seriesUnit)}: ${pesos(point.revenueCents)} en ${count(point.orders)} ${point.orders === 1 ? "pedido" : "pedidos"}`,
                current: point.key === lastKey,
              }))}
              ariaLabel={byMonth ? "Ventas por mes en pesos" : "Ventas por día en pesos"}
              unitLabel="pesos"
              heightClass="h-44"
              formatValue={(value) => `$${count(value)}`}
              flat
              barClass="bg-tint-green"
              peakClass="bg-tint-green-fg"
            />
          </AdminSectionCard>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
            <AdminSectionCard
              title="Lo más vendido"
              description="Por lo que dejaron, ya con cupones."
              index={1}
              icon={PackageIcon}
              tone="green"
            >
              <HBarList
                items={summary.topProducts.map((product, index) => ({
                  key: product.productId ?? `gone-${index}`,
                  label: `${product.name} · ${count(product.units)} ${product.units === 1 ? "pieza" : "piezas"}`,
                  count: Math.round(product.revenueCents / 100),
                  barClass: "bg-tint-green-fg",
                }))}
                emptyLabel="Sin productos vendidos en este periodo."
                formatValue={(value) => `$${count(value)}`}
                flat
              />
            </AdminSectionCard>

            <div className="flex flex-col gap-4">
              <AdminSectionCard title="De dónde sale lo vendido" help={HELP.source} index={2} icon={Store01Icon} tone="teal">
                {summary.bySource.length === 0 ? (
                  <p className="text-sm text-dash-muted">Sin ventas en este periodo.</p>
                ) : (
                  <ul className="divide-y divide-dash-line">
                    {summary.bySource.map((row) => (
                      <li key={row.key} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 text-sm">
                        <StoreSourceChip source={row.key in STORE_SOURCE_LABELS ? row.key : null} />
                        <span className="tabular-nums text-dash-soft">
                          <span className={MONEY_CLASS}>{pesos(row.revenueCents)}</span> · costo {pesos(row.costCents)} ·{" "}
                          {count(row.units)} pzas
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </AdminSectionCard>

              <AdminSectionCard title="Cómo pagaron" index={3} icon={CreditCardIcon} tone="blue">
                <HBarList
                  items={summary.byPaymentMethod.map((row) => ({
                    key: row.key,
                    label: `${STORE_PAYMENT_METHOD_LABELS[row.key] ?? row.key} · ${count(row.count)} ${row.count === 1 ? "pedido" : "pedidos"}`,
                    count: Math.round(row.amount / 100),
                    barClass: "bg-tint-blue-fg",
                  }))}
                  emptyLabel="Sin pagos en este periodo."
                  formatValue={(value) => `$${count(value)}`}
                  flat
                />
              </AdminSectionCard>

              <AdminSectionCard title="Cupones más usados" index={4} icon={Coupon01Icon} tone="violet">
                {summary.topCoupons.length === 0 ? (
                  <p className="text-sm text-dash-muted">Nadie usó un cupón en este periodo.</p>
                ) : (
                  <ul className="divide-y divide-dash-line">
                    {summary.topCoupons.map((coupon) => (
                      <li key={coupon.code} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                        <span className={cn(CODE_CLASS, "min-w-0 [overflow-wrap:anywhere]")}>{coupon.code}</span>
                        <span className="shrink-0 tabular-nums text-dash-soft">
                          {count(coupon.uses)} {coupon.uses === 1 ? "uso" : "usos"}
                          {coupon.discountCents > 0 ? ` · ${pesos(coupon.discountCents)} de descuento` : " · envío gratis"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </AdminSectionCard>
            </div>
          </div>
        </>
      )}

      <AdminSectionCard
        title="Inventario ahora"
        description="Productos activos con stock contado. No depende del periodo."
        action={
          <AdminButton variant="ghost" size="sm" onClick={goToProducts}>
            Ver productos
          </AdminButton>
        }
        index={5}
        icon={Alert02Icon}
        tone={summary.outOfStock > 0 || summary.lowStock.length > 0 ? "amber" : "green"}
      >
        <p className="text-sm text-dash-ink">
          <span
            className={cn(
              "font-k-display text-lg font-bold tabular-nums",
              summary.outOfStock > 0 ? "text-tint-red-fg" : "text-tint-green-fg",
            )}
          >
            {count(summary.outOfStock)}
          </span>{" "}
          {summary.outOfStock === 1 ? "producto agotado" : "productos agotados"}
          {summary.outOfStock > 0 ? ": salen en la tienda como «Agotado»." : "."}
        </p>
        {summary.lowStock.length > 0 ? (
          <>
            <p className="mb-1 mt-4 font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em] text-dash-muted">Por agotarse</p>
            <ul className="divide-y divide-dash-line">
              {summary.lowStock.map((product) => (
                <li key={product.productId} className="flex items-center justify-between gap-4 py-1">
                  <button
                    type="button"
                    onClick={() => setParams({ seccion: STORE_SECTIONS.PRODUCTS, producto: product.productId, dias: null }, "push")}
                    className="min-h-11 min-w-0 cursor-pointer truncate rounded-md text-left text-sm font-medium text-dash-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-ink"
                  >
                    {product.name}
                  </button>
                  <span className={cn(toneChip("amber"), "shrink-0")}>
                    {product.stockTotal === 1 ? "queda 1" : `quedan ${count(product.stockTotal)}`}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-sm text-dash-muted">Ningún producto está por agotarse.</p>
        )}
      </AdminSectionCard>

      <AdminSectionCard
        title="Más vistos"
        description="Desde que empezamos a contar. No depende del periodo."
        help={HELP.views}
        index={6}
        icon={EyeIcon}
        tone="blue"
      >
        {summary.topViewed.length === 0 ? (
          <p className="text-sm text-dash-muted">Todavía nadie abrió la página de un producto.</p>
        ) : (
          <ul className="-mx-1.5 divide-y divide-dash-line">
            {summary.topViewed.map((product) => (
              <li key={product.productId}>
                <button
                  type="button"
                  onClick={() => setParams({ seccion: STORE_SECTIONS.PRODUCTS, producto: product.productId, dias: null }, "push")}
                  className={LIST_BUTTON_CLASS}
                >
                  <StoreThumb url={product.coverUrl} size={40} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-ink">
                      {product.name}
                    </span>
                    <span className="text-xs text-dash-muted">
                      {count(product.salesCount)} {product.salesCount === 1 ? "pieza vendida" : "piezas vendidas"}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-dash-muted">
                    <span className="font-k-display font-bold text-dash-ink">{count(product.views)}</span>{" "}
                    {product.views === 1 ? "vista" : "vistas"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </AdminSectionCard>
    </div>
  );
}
