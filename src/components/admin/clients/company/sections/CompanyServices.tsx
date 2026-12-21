"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { formatDateShort } from "kadesh/utils/format-date";
import { adminErrorText } from "kadesh/components/admin/errors";
import {
  AdminButton,
  AdminDefinitionList,
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  AdminSegmented,
  AdminStatusBadge,
  adminInputClass,
  adminLabelClass,
} from "../../../ui";
import {
  ADMIN_COMPANY_SERVICES_QUERY,
  CREATE_COMPANY_SERVICES_MUTATION,
  UPDATE_COMPANY_SERVICES_MUTATION,
  type AdminCompanyServicesAccount,
} from "../../clients-queries";

type State = "on" | "off";

const mxn = (cents: number) =>
  (cents / 100).toLocaleString("es-MX", { style: "currency", currency: "MXN" });

/**
 * Servicios y recargas del POS (Red Nacional de Pagos). Vienen prendidos en todas las empresas; aquí
 * se apagan o se escribe la referencia de la tienda con RNP. Sin fila, la empresa usa los valores
 * por omisión y la fila se crea al guardar.
 */
export default function CompanyServices({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<{ posServiceAccounts: AdminCompanyServicesAccount[] }>(
    ADMIN_COMPANY_SERVICES_QUERY,
    { variables: { where: { company: { id: { equals: companyId } } } }, fetchPolicy: "cache-and-network" },
  );
  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar servicios y recargas.")} />;
  if (loading && !data) return <AdminLoadingRows rows={2} />;
  const account = data?.posServiceAccounts?.[0] ?? null;
  // The form starts again from what was saved each time the account changes.
  return <ServicesForm key={account ? `${account.id}:${account.updatedAt}` : "default"} companyId={companyId} account={account} />;
}

function ServicesForm({ companyId, account }: { companyId: string; account: AdminCompanyServicesAccount | null }) {
  const [state, setState] = useState<State>(account?.isActive === false ? "off" : "on");
  const [reference, setReference] = useState(account?.storeReference ?? "");
  const savedPercent = ((account?.rechargeCommissionBps ?? 0) / 100).toFixed(2);
  const [percent, setPercent] = useState(savedPercent);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [create, { loading: creating }] = useMutation(CREATE_COMPANY_SERVICES_MUTATION, {
    refetchQueries: [ADMIN_COMPANY_SERVICES_QUERY],
  });
  const [update, { loading: updating }] = useMutation(UPDATE_COMPANY_SERVICES_MUTATION);

  const isActive = account?.isActive !== false;
  const storeReference = account?.storeReference?.trim() || "";
  const dirty = (state === "on") !== isActive || reference.trim() !== storeReference || percent.trim() !== savedPercent;
  const saving = creating || updating;

  async function save() {
    setNotice(null);
    const value = Number(percent.trim().replace(",", "."));
    const bps = Math.round(value * 100);
    if (!percent.trim() || !Number.isFinite(value) || bps < 0 || bps > 699) {
      setNotice({ ok: false, text: "El porcentaje va de 0 a 6.99 %." });
      return;
    }
    const fields = { isActive: state === "on", storeReference: reference.trim(), rechargeCommissionBps: bps };
    try {
      if (account) await update({ variables: { id: account.id, data: fields } });
      else await create({ variables: { data: { company: { connect: { id: companyId } }, ...fields } } });
      setNotice({ ok: true, text: "Guardado. La caja lo toma en un minuto." });
    } catch (err) {
      setNotice({ ok: false, text: adminErrorText(err, "No se pudo guardar.") });
    }
  }

  const badge = !isActive
    ? { label: "Apagado", className: "bg-dash-surface-2 text-dash-muted" }
    : storeReference
      ? { label: "Activo", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" }
      : { label: "Sin referencia RNP", className: "bg-amber-500/15 text-amber-700 dark:text-amber-300" };

  return (
    <AdminSectionCard
      title="Servicios y recargas"
      description="Red Nacional de Pagos en la caja del POS. Prendido en todas las empresas por omisión."
      className="xl:col-span-2"
      action={<AdminStatusBadge label={badge.label} className={badge.className} />}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div>
            <span className={adminLabelClass}>En la caja</span>
            <AdminSegmented<State>
              ariaLabel="Servicios y recargas en la caja"
              items={[
                { id: "on", label: "Prendido" },
                { id: "off", label: "Apagado" },
              ]}
              value={state}
              onChange={setState}
            />
          </div>
          <div>
            <label htmlFor="rnp-store-reference" className={adminLabelClass}>
              Referencia de la tienda con RNP
            </label>
            <input
              id="rnp-store-reference"
              className={adminInputClass}
              value={reference}
              maxLength={64}
              onChange={(e) => setReference(e.target.value)}
              placeholder="La que da RNP al dar de alta la tienda"
            />
            <p className="mt-1.5 text-[13px] text-dash-muted">
              Con ella la tienda deposita su saldo y cobra. Sin referencia no puede cobrar con RNP.
            </p>
          </div>
          <div>
            <label htmlFor="rnp-recharge-commission" className={adminLabelClass}>
              Comisión que RNP le paga a la tienda en recargas (%)
            </label>
            <input
              id="rnp-recharge-commission"
              className={adminInputClass}
              inputMode="decimal"
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              placeholder="0.00"
            />
            <p className="mt-1.5 text-[13px] text-dash-muted">
              El que diga el contrato con RNP. Con 5 %, en una recarga de $100 la tienda gana $5. Solo cuenta para su
              utilidad en reportes; no cambia lo que se cobra.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <AdminButton type="submit" size="sm" disabled={!dirty || saving}>
              {saving ? "Guardando…" : "Guardar"}
            </AdminButton>
            {notice ? (
              <span className={notice.ok ? "text-sm text-emerald-700 dark:text-emerald-300" : "text-sm text-red-700 dark:text-red-300"}>
                {notice.text}
              </span>
            ) : null}
          </div>
        </form>
        <AdminDefinitionList
          columns={2}
          items={[
            {
              label: "Comisión que cobra por pago de servicio",
              value: mxn(account?.billFeeCents ?? 1000),
            },
            {
              label: "Última actualización",
              value: account?.updatedAt ? formatDateShort(account.updatedAt, false) : "Valores por omisión",
            },
          ]}
        />
      </div>
    </AdminSectionCard>
  );
}
