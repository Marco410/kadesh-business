"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  Alert02Icon,
  ArrowRight01Icon,
  Building06Icon,
  CheckmarkCircle02Icon,
  Coins01Icon,
  CreditCardIcon,
  Download04Icon,
  HourglassIcon,
  Login03Icon,
  MoneyBag02Icon,
  PiggyBankIcon,
  Search01Icon,
  Stethoscope02Icon,
  Task01Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Reveal,
  TONE_TEXT_CLASS,
  ToneIcon,
  greetingFor,
  type AppTone,
} from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { formatDate } from "kadesh/utils/format-date";
import { useIsClient } from "kadesh/utils/useIsClient";
import { useUser } from "kadesh/utils/UserContext";
import { cn } from "kadesh/utils/cn";
import { SUBSCRIPTION_STATUS } from "kadesh/constants/constans";
import { ADMIN_OVERVIEW_QUERY, type AdminOverviewResponse } from "./queries";
import {
  ADMIN_TABS,
  ATTENTION_REASON_LABELS,
  CLIENT_SECTIONS,
  CLIENTS_VISTAS,
  PET_PLACE_CLAIM_STATUS,
  PET_PLACE_CLAIM_STATUS_CLASSES,
  PET_PLACE_CLAIM_STATUS_LABELS,
  PET_PLACE_SERVICE_STATUS,
  PET_PLACE_SERVICE_STATUS_CLASSES,
  PET_PLACE_SERVICE_STATUS_LABELS,
  type AdminTab,
} from "./constants";
import ActivityTimeline from "./activity/ActivityTimeline";
import { HELP } from "./analytics/help";
import {
  ADMIN_OPS_SUMMARY_QUERY,
  type AdminAttentionItem,
  type AdminOpsSummaryResponse,
} from "./activity/activity-queries";
import { useActivityFeed } from "./activity/useActivityFeed";
import { useAdminNavigation } from "./hooks/useAdminNavigation";
import {
  AdminButton,
  AdminErrorState,
  AdminSectionCard,
  AdminStatStrip,
  AdminStatTile,
  AdminStatusBadge,
  formatCredits,
  formatMoney,
  formatPersonName,
} from "./ui";

/** Color layer: high red, medium amber (pending), low gray. */
const SEVERITY_TONE: Record<AdminAttentionItem["severity"], AppTone> = {
  high: "red",
  medium: "amber",
  low: "gray",
};

/** Cuántas filas de "Requiere atención" se ven antes de "Ver más". */
const ATTENTION_PREVIEW = 5;

/* Brand v2: rows of a hairline list (no grey boxes); hover in `dash-hover`. */
const rowButton = `group -mx-2 flex w-[calc(100%+1rem)] min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2 py-3 text-left text-sm transition-colors hover:bg-dash-hover ${FOCUS_RING_CLASS}`;

const rowListClass = "flex flex-col divide-y divide-dash-line";

function SkeletonRows({ count, height = "h-12" }: { count: number; height?: string }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn("dash-shimmer rounded-xl", height)} />
      ))}
    </div>
  );
}

function LinkButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-sm font-medium text-dash-soft transition-colors hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`}
    >
      {label}
      <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
    </button>
  );
}

/**
 * Cuántos leads del mes salieron de la base de Kadesh (ya existían) contra los que se tuvieron
 * que buscar. Reutilizar es lo que ahorra llamadas pagadas a Google Maps / INEGI.
 */
function SearchSavingsCard({
  reused,
  created,
  loading,
  index,
}: {
  reused: number;
  created: number;
  loading: boolean;
  index: number;
}) {
  const total = reused + created;
  const pct = total > 0 ? Math.round((reused / total) * 100) : 0;
  return (
    <AdminSectionCard
      index={index}
      title="Ahorro en búsquedas"
      icon={PiggyBankIcon}
      tone="green"
      description="Negocios que ya estaban en Kadesh: se entregan desde la base, sin pagarle otra vez a Google Maps ni a INEGI."
    >
      {loading ? (
        <SkeletonRows count={1} height="h-20" />
      ) : total === 0 ? (
        <p className="text-sm text-dash-muted">Todavía no hay extracciones este mes.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-dash-soft">
            <span className="mb-1 mr-1 block font-k-display text-[2.25rem] font-bold leading-none tracking-[-0.045em] tabular-nums text-tint-green-fg">
              {pct}%
            </span>
            de los leads del mes salieron de la base:{" "}
            <strong className="tabular-nums text-dash-ink">{formatCredits(reused)}</strong> de{" "}
            <span className="tabular-nums">{formatCredits(total)}</span>.
          </p>
          <div
            role="img"
            aria-label={`${pct}% desde la base, ${100 - pct}% nuevos`}
            className="flex h-3 w-full gap-1 overflow-hidden"
          >
            <div className="h-full rounded-full bg-tint-green-fg" style={{ width: `${pct}%` }} />
            <div className="dash-hatch h-full flex-1 rounded-full bg-tint-orange text-[color-mix(in_srgb,var(--tint-orange-fg)_40%,transparent)]" />
          </div>
          <ul className="flex flex-col gap-1.5 text-[13px] text-dash-muted">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full bg-tint-green-fg" />
              Desde la base (sin pagar API): <strong className="tabular-nums text-dash-ink">{formatCredits(reused)}</strong>
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full bg-tint-orange-fg" />
              Nuevos (Google Maps o INEGI): <strong className="tabular-nums text-dash-ink">{formatCredits(created)}</strong>
            </li>
          </ul>
        </div>
      )}
    </AdminSectionCard>
  );
}

/**
 * Celda de «Esperan revisión»: ámbar si hay algo pendiente, verde si está al día, gris mientras carga.
 */
function ReviewCell({
  label,
  count,
  icon,
  onClick,
}: {
  label: string;
  count: number | null;
  icon: IconSvgElement;
  onClick: () => void;
}) {
  const tone: AppTone = count == null ? "gray" : count > 0 ? "amber" : "green";
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full w-full min-w-0 cursor-pointer flex-col items-start gap-2 px-3.5 py-3 text-left transition-colors hover:bg-dash-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]"
    >
      <span className={cn(META_CLASS, "flex min-w-0 items-center gap-2 text-[0.62rem] leading-tight")}>
        <ToneIcon icon={count && count > 0 ? icon : CheckmarkCircle02Icon} tone={tone} />
        <span className="min-w-0">{label}</span>
      </span>
      <span
        className={cn(
          "font-k-display text-[1.6rem] font-bold leading-none tracking-[-0.04em] tabular-nums",
          count && count > 0 ? TONE_TEXT_CLASS.amber : "text-dash-ink",
        )}
      >
        {count ?? "—"}
      </span>
    </button>
  );
}

/** Tarjeta de saludo: cómo va todo en una oración, atajos y lo que espera revisión. */
function GreetingCard({
  summary,
  loading,
  activeCompanies,
  attentionCount,
  pendingPlaces,
  pendingServices,
  onOpenTab,
}: {
  summary: AdminOpsSummaryResponse["adminOpsSummary"] | undefined;
  loading: boolean;
  activeCompanies: number;
  attentionCount: number;
  pendingPlaces: number | null;
  pendingServices: number | null;
  onOpenTab: (tab: AdminTab, vista?: string) => void;
}) {
  const { user } = useUser();
  const mounted = useIsClient();
  const { goTo } = useAdminNavigation();
  const name = user?.name?.split(" ")[0] ?? "";
  const greeting = mounted ? greetingFor(new Date()) : "Hola";

  return (
    <Reveal
      as="section"
      className="flex min-w-0 flex-col rounded-[20px] border border-dash-line bg-dash-surface p-5 md:p-6 xl:p-7"
    >
      <h2 className="font-k-display text-[clamp(1.6rem,1.2rem+1.6vw,2.25rem)] font-bold leading-[1.1] tracking-[-0.035em] text-dash-ink">
        {greeting}
        {name ? `, ${name}` : ""}.
      </h2>
      <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-dash-soft sm:text-[17px]">
        {loading && !summary ? (
          "Cargando cómo va Kadesh…"
        ) : (
          <>
            <strong className="font-semibold tabular-nums text-dash-ink">{formatCredits(activeCompanies)}</strong>{" "}
            empresa{activeCompanies === 1 ? "" : "s"} activa{activeCompanies === 1 ? "" : "s"},{" "}
            <strong className="font-semibold tabular-nums text-dash-ink">{formatCredits(summary?.newUsers7d ?? 0)}</strong>{" "}
            registros en 7 días y{" "}
            <strong className="font-semibold tabular-nums text-dash-ink">{formatCredits(summary?.syncs24h ?? 0)}</strong>{" "}
            extracciones en 24 h.{" "}
            {attentionCount > 0 ? (
              <span className="font-semibold text-tint-red-fg">
                {attentionCount} {attentionCount === 1 ? "cosa necesita" : "cosas necesitan"} atención.
              </span>
            ) : (
              <span className="font-semibold text-tint-green-fg">Todo en orden.</span>
            )}
          </>
        )}
      </p>
      {/* No strong orange here: the top bar's «Nuevo» is the screen's one orange action. */}
      <div className="mt-5 flex flex-wrap gap-2">
        <AdminButton variant="dark" size="sm" icon={Search01Icon} onClick={() => goTo(ADMIN_TABS.CLIENTS)}>
          Buscar cliente
        </AdminButton>
        <AdminButton variant="outline" size="sm" onClick={() => onOpenTab(ADMIN_TABS.PET_PLACES)}>
          Kadesh Pet
        </AdminButton>
      </div>

      <div className="pt-7">
        <p className={cn(META_CLASS, "mb-2.5")}>Esperan revisión</p>
        <AdminStatStrip ariaLabel="Esperan revisión" columns="grid-cols-3" inset>
          <ReviewCell
            label="Fichas Pet"
            count={pendingPlaces}
            icon={Stethoscope02Icon}
            onClick={() => onOpenTab(ADMIN_TABS.PET_PLACES, "fichas")}
          />
          <ReviewCell
            label="Servicios"
            count={pendingServices}
            icon={Task01Icon}
            onClick={() => onOpenTab(ADMIN_TABS.PET_PLACES, "servicios")}
          />
          <ReviewCell
            label="Pruebas por vencer"
            count={summary ? summary.trialsEndingSoon : null}
            icon={HourglassIcon}
            onClick={() => goTo(ADMIN_TABS.CLIENTS, { estado: SUBSCRIPTION_STATUS.TRIALING })}
          />
        </AdminStatStrip>
      </div>
    </Reveal>
  );
}

function AttentionCard({
  items,
  loading,
}: {
  items: AdminAttentionItem[];
  loading: boolean;
}) {
  const { openCompany } = useAdminNavigation();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, ATTENTION_PREVIEW);

  return (
    <AdminSectionCard
      index={1}
      title="Requiere atención"
      description="Pagos, solicitudes, pruebas, créditos, errores y riesgo de baja."
      help={HELP.attention}
      icon={Alert02Icon}
      tone="red"
    >
      {loading ? (
        <SkeletonRows count={4} />
      ) : items.length === 0 ? (
        <p className="flex items-center gap-2 py-2 text-sm font-semibold text-tint-green-fg">
          <ToneIcon icon={CheckmarkCircle02Icon} tone="green" />
          Todo en orden. Las empresas están al corriente.
        </p>
      ) : (
        <>
          <ul className={rowListClass}>
            {visible.map((item) => (
              <li key={`${item.companyId}-${item.reason}`}>
                <button
                  type="button"
                  onClick={() =>
                    openCompany(item.companyId, {
                      detalle: item.reason === "services_request" ? CLIENT_SECTIONS.POS : null,
                    })
                  }
                  className={rowButton}
                >
                  <ToneIcon icon={Alert02Icon} tone={SEVERITY_TONE[item.severity]} />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="font-semibold text-dash-ink">{item.companyName}</span>
                    <span className="text-dash-soft">
                      {" · "}
                      {ATTENTION_REASON_LABELS[item.reason] ?? item.reason}
                    </span>
                    {item.detail || item.at ? (
                      <span className="mt-0.5 block truncate text-[13px] text-dash-muted">
                        {item.detail ?? (item.at ? formatDate(item.at) : "")}
                      </span>
                    ) : null}
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="shrink-0 text-dash-faint" />
                </button>
              </li>
            ))}
          </ul>
          {items.length > ATTENTION_PREVIEW ? (
            <div className="mt-2">
              <LinkButton
                label={expanded ? "Ver menos" : `Ver ${items.length - ATTENTION_PREVIEW} más`}
                onClick={() => setExpanded((value) => !value)}
              />
            </div>
          ) : null}
        </>
      )}
    </AdminSectionCard>
  );
}

/** Inicio de Operaciones: saludo, lo que requiere atención, KPIs, actividad y colas de Kadesh Pet. */
export default function AdminOverview({
  onOpenTab,
  onReviewPlace,
  onReviewService,
}: {
  onOpenTab: (tab: AdminTab, vista?: string) => void;
  onReviewPlace: (placeId: string) => void;
  onReviewService: (serviceId: string) => void;
}) {
  const { goTo, openCompany } = useAdminNavigation();
  const { data: opsData, loading: opsLoading, error: opsError } = useQuery<AdminOpsSummaryResponse>(
    ADMIN_OPS_SUMMARY_QUERY,
    { fetchPolicy: "cache-and-network" },
  );
  const { data, loading, error } = useQuery<AdminOverviewResponse>(ADMIN_OVERVIEW_QUERY, {
    fetchPolicy: "network-only",
    variables: {
      pendingWhere: { claimStatus: { equals: PET_PLACE_CLAIM_STATUS.PENDING } },
      verifiedWhere: { verified: { equals: true } },
      pendingServiceWhere: { status: { equals: PET_PLACE_SERVICE_STATUS.PENDING } },
    },
  });
  const feedInput = useMemo(() => ({ take: 8 }), []);
  const feed = useActivityFeed(feedInput);

  const summary = opsData?.adminOpsSummary;
  const opsPending = opsLoading && !summary;
  const statusCount = (key: string) => summary?.statusCounts.find((s) => s.key === key)?.count ?? 0;
  const num = (n: number | undefined) => (opsPending ? "—" : (n ?? 0));
  const mrr = summary?.mrr ?? [];
  const attention = summary?.attention ?? [];
  const activeCompanies = statusCount(SUBSCRIPTION_STATUS.ACTIVE);
  const pendingPlaces = data?.pendingPetPlaces ?? [];
  const pendingServices = data?.pendingPetPlaceServices ?? [];

  const mrrValue =
    opsPending ? "—" : mrr.length === 0 ? 0 : mrr.length === 1 ? mrr[0].amount : mrr.map((m) => formatMoney(m.amount, m.currency)).join(" · ");
  const mrrCurrency = mrr[0]?.currency ?? "MXN";

  return (
    <div className="flex flex-col gap-4">
      {opsError ? <AdminErrorState message="No se pudieron cargar los indicadores de operación." /> : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start">
        <GreetingCard
          summary={summary}
          loading={opsLoading}
          activeCompanies={activeCompanies}
          attentionCount={attention.length}
          pendingPlaces={data ? (data.pendingPlaces ?? 0) : null}
          pendingServices={data ? (data.pendingServices ?? 0) : null}
          onOpenTab={onOpenTab}
        />
        <AttentionCard items={attention} loading={opsPending} />
      </div>

      {/* Two bordered strips (not loose cards): the business first, then usage and risk. */}
      <Reveal index={2}>
        <AdminStatStrip ariaLabel="Indicadores del negocio" columns="grid-cols-2 xl:grid-cols-4">
          <AdminStatTile
            bare
            variant="dark"
            icon={Building06Icon}
            iconTone="blue"
            label="Empresas activas"
            help={HELP.activeCompanies}
            value={num(activeCompanies)}
            hint={summary ? `de ${formatCredits(summary.companiesTotal)} empresa${summary.companiesTotal === 1 ? "" : "s"}` : undefined}
            onClick={() => goTo(ADMIN_TABS.CLIENTS, { estado: SUBSCRIPTION_STATUS.ACTIVE })}
          />
          <AdminStatTile
            bare
            icon={MoneyBag02Icon}
            iconTone="green"
            label="MRR estimado"
            help={HELP.mrr}
            value={mrrValue}
            formatValue={(n) => formatMoney(n, mrrCurrency)}
            hint="Planes activos, a mes"
          />
          <AdminStatTile
            bare
            icon={UserAdd01Icon}
            iconTone="violet"
            label="Registros · 7 días"
            help={HELP.signups}
            value={num(summary?.newUsers7d)}
            hint={summary ? `${summary.newCompanies7d} empresa${summary.newCompanies7d === 1 ? " nueva" : "s nuevas"}` : undefined}
            onClick={() => goTo(ADMIN_TABS.CLIENTS, { vista: CLIENTS_VISTAS.PEOPLE })}
          />
          <AdminStatTile
            bare
            icon={Download04Icon}
            iconTone="orange"
            label="Extracciones · 24 h"
            help={HELP.extractions24h}
            value={num(summary?.syncs24h)}
            tone={summary?.failedSyncs24h ? "warning" : "default"}
            hint={summary?.failedSyncs24h ? `${summary.failedSyncs24h} con error` : "Sin errores"}
            onClick={() =>
              goTo(ADMIN_TABS.ACTIVITY, { tipo: "extraccion", error: summary?.failedSyncs24h ? "1" : null })
            }
          />
        </AdminStatStrip>
      </Reveal>

      <Reveal index={3}>
        <AdminStatStrip ariaLabel="Pruebas, pagos, accesos y créditos" columns="grid-cols-2 xl:grid-cols-4">
          <AdminStatTile
            bare
            icon={HourglassIcon}
            iconTone="amber"
            label="En prueba"
            help={HELP.trialCompanies}
            value={num(statusCount(SUBSCRIPTION_STATUS.TRIALING))}
            tone={summary?.trialsEndingSoon ? "warning" : "default"}
            hint={
              summary?.trialsEndingSoon
                ? `${summary.trialsEndingSoon} vence${summary.trialsEndingSoon === 1 ? "" : "n"} en ≤3 días`
                : undefined
            }
            onClick={() => goTo(ADMIN_TABS.CLIENTS, { estado: SUBSCRIPTION_STATUS.TRIALING })}
          />
          <AdminStatTile
            bare
            icon={CreditCardIcon}
            iconTone="red"
            label="Pagos con problema"
            help={HELP.paymentIssues}
            value={num(summary?.paymentIssues)}
            tone={summary?.paymentIssues ? "danger" : "default"}
            hint="Vencidas o no pagadas"
            onClick={() => goTo(ADMIN_TABS.CLIENTS, { estado: SUBSCRIPTION_STATUS.PAST_DUE })}
          />
          <AdminStatTile
            bare
            icon={Login03Icon}
            iconTone="teal"
            label="Con acceso · 7 días"
            help={HELP.activeUsers7d}
            value={num(summary?.activeUsers7d)}
            hint="Personas que entraron"
            onClick={() => goTo(ADMIN_TABS.CLIENTS, { vista: CLIENTS_VISTAS.PEOPLE })}
          />
          <AdminStatTile
            bare
            icon={Coins01Icon}
            iconTone="orange"
            label="Créditos del mes"
            help={HELP.creditsMonth}
            value={num(summary?.creditsConsumedMonth)}
            hint={
              summary
                ? `${formatCredits(summary.aiCalls7d)} llamada${summary.aiCalls7d === 1 ? "" : "s"} a IA en 7 días`
                : "Extracción e IA"
            }
            onClick={() => goTo(ADMIN_TABS.ACTIVITY, { tipo: "ia" })}
          />
        </AdminStatStrip>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start">
        <AdminSectionCard
          index={2}
          title="Actividad reciente"
          icon={Activity01Icon}
          tone="blue"
          action={<LinkButton label="Ver toda" onClick={() => goTo(ADMIN_TABS.ACTIVITY)} />}
        >
          <ActivityTimeline
            items={feed.items}
            loading={feed.loading}
            error={feed.error}
            hasMore={false}
            loadingMore={false}
            onLoadMore={feed.loadMore}
            onOpenCompany={(companyId) => openCompany(companyId)}
            bare
          />
        </AdminSectionCard>
        <SearchSavingsCard
          index={3}
          reused={summary?.leadsReusedMonth ?? 0}
          created={summary?.leadsCreatedMonth ?? 0}
          loading={opsPending}
        />
      </div>

      {error ? <AdminErrorState message="No se pudieron cargar las fichas por revisar." /> : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <AdminSectionCard
          index={4}
          title="Reclamos por revisar"
          icon={Stethoscope02Icon}
          tone="teal"
          description="Alguien pidió una ficha de Kadesh Pet. Confirma que es suya antes de verificarla."
          action={<LinkButton label="Ver todas" onClick={() => onOpenTab(ADMIN_TABS.PET_PLACES, "fichas")} />}
        >
          {loading ? (
            <SkeletonRows count={3} height="h-16" />
          ) : pendingPlaces.length === 0 ? (
            <p className="py-4 text-sm text-dash-muted">No hay fichas en revisión. Las nuevas solicitudes aparecerán aquí.</p>
          ) : (
            <ul className={rowListClass}>
              {pendingPlaces.map((place) => (
                <li key={place.id}>
                  <button type="button" onClick={() => onReviewPlace(place.id)} className={rowButton}>
                    <ToneIcon icon={Stethoscope02Icon} tone="teal" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-dash-ink">{place.name}</span>
                      <span className="mt-0.5 block truncate text-[13px] text-dash-muted">
                        {[place.municipality, place.state].filter(Boolean).join(", ") || "Sin ubicación"}
                        {" · "}
                        {formatPersonName(place.user?.name, place.user?.lastName)}
                      </span>
                    </span>
                    <AdminStatusBadge
                      label={PET_PLACE_CLAIM_STATUS_LABELS[place.claimStatus ?? ""] ?? "Sin estado"}
                      className={PET_PLACE_CLAIM_STATUS_CLASSES[place.claimStatus ?? ""]}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </AdminSectionCard>

        <AdminSectionCard
          index={5}
          title="Servicios por aprobar"
          icon={Task01Icon}
          tone="blue"
          description="Un dueño pidió un servicio que no estaba en el catálogo. Al aprobarlo se marca en su ficha."
          action={<LinkButton label="Ver todos" onClick={() => onOpenTab(ADMIN_TABS.PET_PLACES, "servicios")} />}
        >
          {loading ? (
            <SkeletonRows count={3} height="h-16" />
          ) : pendingServices.length === 0 ? (
            <p className="py-4 text-sm text-dash-muted">No hay servicios pendientes.</p>
          ) : (
            <ul className={rowListClass}>
              {pendingServices.map((service) => (
                <li key={service.id}>
                  <button type="button" onClick={() => onReviewService(service.id)} className={rowButton}>
                    <ToneIcon icon={Task01Icon} tone="blue" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-dash-ink">{service.name ?? "Servicio"}</span>
                      <span className="mt-0.5 block truncate text-[13px] text-dash-muted">
                        {service.requestedFor?.name ?? "Sin clínica"}
                        {" · "}
                        {formatPersonName(service.requestedBy?.name, service.requestedBy?.lastName)}
                      </span>
                    </span>
                    <AdminStatusBadge
                      label={PET_PLACE_SERVICE_STATUS_LABELS[service.status ?? ""] ?? "Pendiente"}
                      className={PET_PLACE_SERVICE_STATUS_CLASSES[service.status ?? ""]}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </AdminSectionCard>
      </div>
    </div>
  );
}
