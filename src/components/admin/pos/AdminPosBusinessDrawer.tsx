"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { dayKeyMx, formatDateShort } from "kadesh/utils/format-date";
import { adminErrorText } from "../errors";
import { useAdminNavigation } from "../hooks/useAdminNavigation";
import {
  AdminButton,
  AdminDefinitionList,
  AdminDrawer,
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  adminInputClass,
  adminLabelClass,
  formatMoney,
  formatPersonName,
} from "../ui";
import PosActivityList from "./PosActivityList";
import { PosStatusBadge, posDeadline, posPlanText } from "./PosBusinessRow";
import { DAY_MS, POS_APP_STATUS, centsToPesos, isBilledByStripe, roundedNow } from "./constants";
import {
  ADMIN_POS_BUSINESS_QUERY,
  ADMIN_UPDATE_POS_APP_MUTATION,
  type AdminPosApp,
  type AdminPosBusinessResponse,
} from "./queries";

const count = (value: number | null | undefined) => (value ?? 0).toLocaleString("es-MX");

/** Un negocio de Kadesh POS: su estado y cómo cambiarlo, cuánto lo usa y lo último que pasó. */
export default function AdminPosBusinessDrawer({
  companyId,
  onClose,
  onChanged,
}: {
  companyId: string | null;
  onClose: () => void;
  onChanged?: () => void;
}) {
  const { openCompany } = useAdminNavigation();
  const [now] = useState(roundedNow);
  const { data, error } = useQuery<AdminPosBusinessResponse>(ADMIN_POS_BUSINESS_QUERY, {
    variables: { companyId: companyId ?? "", salesSince: new Date(now - 30 * DAY_MS).toISOString() },
    skip: !companyId,
    fetchPolicy: "cache-and-network",
  });
  const app = data?.saasCompanyApps[0] ?? null;
  const lastSale = data?.lastSale[0];
  const payer = app?.billingUser;

  return (
    <AdminDrawer
      open={Boolean(companyId)}
      onClose={onClose}
      ariaLabel="Negocio de Kadesh POS"
      title={app?.company?.name || "Negocio"}
      subtitle={app ? posPlanText(app) : undefined}
    >
      {error && !data ? (
        <AdminErrorState message="No se pudo cargar este negocio." />
      ) : !data ? (
        <AdminLoadingRows rows={5} />
      ) : !app ? (
        <AdminErrorState message="Esta empresa no tiene Kadesh POS." />
      ) : (
        <div className="flex flex-col gap-4">
          <AdminSectionCard title="Estado" action={<PosStatusBadge app={app} now={now} />}>
            <AdminDefinitionList
              columns={2}
              items={[
                { label: "Vigencia", value: posDeadline(app, now) ?? "No puede vender" },
                { label: "Activó Kadesh POS", value: formatDateShort(app.activatedAt, false) },
                {
                  label: "Quién paga",
                  value: payer
                    ? [formatPersonName(payer.name ?? null, payer.lastName ?? null), payer.email].filter(Boolean).join(" · ")
                    : "—",
                },
              ]}
            />
            <div className="mt-5 border-t border-dash-line pt-5">
              <PosAccessForm key={app.id} app={app} now={now} onChanged={onChanged} />
            </div>
          </AdminSectionCard>

          <AdminSectionCard title="Uso">
            <AdminDefinitionList
              columns={2}
              items={[
                { label: "Ventas cobradas en 30 días", value: count(data.sales) },
                {
                  label: "Última venta",
                  value: lastSale
                    ? `${formatMoney(centsToPesos(lastSale.totalCents), "MXN")} · ${formatDateShort(lastSale.createdAt)}`
                    : "Aún no vende",
                },
                { label: "Productos", value: count(data.products) },
                { label: "Clientes", value: count(data.customers) },
                { label: "Sucursales", value: count(data.branches) },
                { label: "Cajas", value: count(data.registers) },
                { label: "Personal", value: count(data.staff) },
                { label: "Dispositivos", value: count(data.devices) },
              ]}
            />
          </AdminSectionCard>

          <AdminSectionCard title="Actividad reciente">
            {data.posActivities.length ? (
              <PosActivityList rows={data.posActivities} />
            ) : (
              <p className="text-sm text-dash-muted">Sin movimientos todavía.</p>
            )}
          </AdminSectionCard>

          <AdminButton variant="outline" onClick={() => companyId && openCompany(companyId)}>
            Ver la empresa completa
          </AdminButton>
        </div>
      )}
    </AdminDrawer>
  );
}

type Access = { status: string; trialEndsAt: string | null; graceEndsAt: null };

const CONFIRM_COPY: Record<string, { question: string; confirm: string }> = {
  [POS_APP_STATUS.ACTIVE]: {
    question: "Podrá vender sin fecha de fin y sin que se le cobre.",
    confirm: "Activar sin cobro",
  },
  [POS_APP_STATUS.READ_ONLY]: {
    question: "Sus cajas dejarán de vender. Podrá ver sus datos.",
    confirm: "Pausar ventas",
  },
  [POS_APP_STATUS.CANCELLED]: {
    question: "Dejará de vender y tampoco podrá ver sus datos. No se borra nada.",
    confirm: "Cancelar acceso",
  },
};

/**
 * Cambia el acceso a mano: dar o extender la prueba, activar sin cobro, pausar o cancelar.
 * Si Stripe está cobrando no se ofrece: el webhook volvería a escribir el estado y al negocio se
 * le seguiría cobrando.
 */
function PosAccessForm({ app, now, onChanged }: { app: AdminPosApp; now: number; onChanged?: () => void }) {
  const [trialDay, setTrialDay] = useState("");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [update, { loading: saving }] = useMutation(ADMIN_UPDATE_POS_APP_MUTATION);

  if (isBilledByStripe(app)) {
    return (
      <p className="text-sm text-dash-muted">
        Este negocio tiene una suscripción en Stripe y su estado cambia solo con cada cobro. Para pausarla o cancelarla,
        hazlo en Stripe o pídele al dueño que la cancele desde su panel.
      </p>
    );
  }

  const save = async (access: Access, message: string) => {
    try {
      await update({ variables: { id: app.id, data: access } });
      sileo.success({ title: message });
      setConfirming(null);
      setTrialDay("");
      onChanged?.();
    } catch (error) {
      sileo.error({ title: "No se pudo guardar", description: adminErrorText(error, "Inténtalo de nuevo.") });
    }
  };

  const saveTrial = (endsAt: Date) =>
    save(
      { status: POS_APP_STATUS.TRIAL, trialEndsAt: endsAt.toISOString(), graceEndsAt: null },
      `Prueba hasta el ${formatDateShort(endsAt.toISOString(), false)}`,
    );

  /** Los días se suman a lo que le quede de prueba; si ya venció, cuentan desde hoy. */
  const extendTrial = (days: number) => {
    const current =
      app.status === POS_APP_STATUS.TRIAL && app.trialEndsAt ? new Date(app.trialEndsAt).getTime() : 0;
    void saveTrial(new Date(Math.max(current, now) + days * DAY_MS));
  };

  const copy = confirming ? CONFIRM_COPY[confirming] : null;
  const actions = [
    { status: POS_APP_STATUS.ACTIVE, label: "Activar sin cobro", variant: "outline" },
    { status: POS_APP_STATUS.READ_ONLY, label: "Pausar ventas", variant: "outline" },
    { status: POS_APP_STATUS.CANCELLED, label: "Cancelar acceso", variant: "danger-ghost" },
  ] as const;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className={adminLabelClass}>Dar o extender la prueba</p>
        <div className="flex flex-wrap gap-2">
          {[7, 14, 30].map((days) => (
            <AdminButton key={days} size="sm" variant="outline" disabled={saving} onClick={() => extendTrial(days)}>
              +{days} días
            </AdminButton>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="pos-trial-day" className={adminLabelClass}>
              O elige el último día
            </label>
            <input
              id="pos-trial-day"
              type="date"
              min={dayKeyMx(new Date(now).toISOString())}
              value={trialDay}
              onChange={(event) => setTrialDay(event.target.value)}
              className={adminInputClass}
            />
          </div>
          <AdminButton
            variant="dark"
            disabled={saving || !trialDay}
            onClick={() => void saveTrial(new Date(`${trialDay}T23:59:59-06:00`))}
          >
            Guardar fecha
          </AdminButton>
        </div>
      </div>

      <div>
        <p className={adminLabelClass}>Cambiar acceso</p>
        {copy && confirming ? (
          <div className="rounded-2xl bg-dash-surface-2 p-4">
            <p className="text-sm text-dash-ink">{copy.question}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <AdminButton
                size="sm"
                variant={confirming === POS_APP_STATUS.ACTIVE ? "dark" : "danger"}
                disabled={saving}
                onClick={() =>
                  void save({ status: confirming, trialEndsAt: null, graceEndsAt: null }, "Acceso actualizado")
                }
              >
                {saving ? "Guardando..." : copy.confirm}
              </AdminButton>
              <AdminButton size="sm" variant="ghost" disabled={saving} onClick={() => setConfirming(null)}>
                Volver
              </AdminButton>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {actions
              .filter((action) => action.status !== app.status)
              .map((action) => (
                <AdminButton
                  key={action.status}
                  size="sm"
                  variant={action.variant}
                  disabled={saving}
                  onClick={() => setConfirming(action.status)}
                >
                  {action.label}
                </AdminButton>
              ))}
          </div>
        )}
        <p className="mt-2 text-xs text-dash-muted">El negocio puede tardar hasta un minuto en ver el cambio.</p>
      </div>
    </div>
  );
}
