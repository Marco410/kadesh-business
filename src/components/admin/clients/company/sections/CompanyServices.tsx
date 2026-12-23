"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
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
  SAVE_COMPANY_SERVICES_MUTATION,
  companyServicesVariables,
  type AdminCompanyServicesAccount,
  type AdminCompanyServicesResponse,
} from "../../clients-queries";

type State = "on" | "off";

const mxn = (cents: number) =>
  (cents / 100).toLocaleString("es-MX", { style: "currency", currency: "MXN" });

/**
 * Servicios y recargas del POS (Red Nacional de Pagos). Solo lo ve el equipo de Kadesh.
 *
 * El alta de cada tienda la hace RNP: Kadesh le manda los datos de la tienda y la comisión
 * asignada, y RNP devuelve la referencia y la API Key de la tienda. Aquí se capturan las dos con la
 * comisión y se prende o apaga el servicio. La API Key solo entra: el back la guarda cifrada y nunca
 * la regresa; aquí solo se ven sus últimos 4 caracteres.
 */
export default function CompanyServices({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<AdminCompanyServicesResponse>(ADMIN_COMPANY_SERVICES_QUERY, {
    variables: companyServicesVariables(companyId),
    fetchPolicy: "cache-and-network",
  });
  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudo cargar servicios y recargas.")} />;
  if (loading && !data) return <AdminLoadingRows rows={2} />;
  const account = data?.posServiceAccounts?.[0] ?? null;
  // The form starts again from what was saved each time the account changes.
  return (
    <ServicesForm
      // Only what this form edits: saving the portal card must not erase an API key being typed here.
      key={[
        companyId,
        account?.isActive !== false,
        account?.storeReference ?? "",
        account?.rechargeCommissionBps ?? 0,
        account?.apiKeySetAt ?? "",
      ].join("|")}
      companyId={companyId}
      account={account}
      data={data ?? null}
    />
  );
}

function ServicesForm({
  companyId,
  account,
  data,
}: {
  companyId: string;
  account: AdminCompanyServicesAccount | null;
  data: AdminCompanyServicesResponse | null;
}) {
  const [state, setState] = useState<State>(account?.isActive === false ? "off" : "on");
  const [reference, setReference] = useState(account?.storeReference ?? "");
  const [apiKey, setApiKey] = useState("");
  const [removeKey, setRemoveKey] = useState(false);
  const savedPercent = ((account?.rechargeCommissionBps ?? 0) / 100).toFixed(2);
  const [percent, setPercent] = useState(savedPercent);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [save, { loading: saving }] = useMutation(SAVE_COMPANY_SERVICES_MUTATION, {
    refetchQueries: ["AdminCompanyServices"],
    awaitRefetchQueries: true,
  });

  const isActive = account?.isActive !== false;
  const storeReference = account?.storeReference?.trim() || "";
  const hasKey = !!account?.apiKeyLast4;
  const dirty =
    (state === "on") !== isActive ||
    reference.trim() !== storeReference ||
    percent.trim() !== savedPercent ||
    apiKey.trim() !== "" ||
    removeKey;

  async function submit() {
    setNotice(null);
    const value = Number(percent.trim().replace(",", "."));
    const bps = Math.round(value * 100);
    if (!percent.trim() || !Number.isFinite(value) || bps < 0 || bps > 699) {
      setNotice({ ok: false, text: "El porcentaje va de 0 a 6.99 %." });
      return;
    }
    const key = apiKey.trim();
    try {
      await save({
        variables: {
          input: {
            companyId,
            isActive: state === "on",
            storeReference: reference.trim(),
            rechargeCommissionBps: bps,
            apiKey: key || null,
            removeApiKey: removeKey && !key,
          },
        },
      });
      setApiKey("");
      setNotice({ ok: true, text: "Guardado. La caja lo toma en un minuto." });
    } catch (err) {
      // The server's messages never carry the key.
      setNotice({ ok: false, text: adminErrorText(err, "No se pudo guardar.") });
    }
  }

  const registered = !!storeReference && hasKey;
  const badge = !account?.activatedAt
    ? { label: "Bloqueado", tone: "neutral" as const }
    : !isActive
      ? { label: "En pausa", tone: "neutral" as const }
      : registered
        ? { label: "Activo", tone: "ok" as const }
        : { label: "Pendiente de alta en RNP", tone: "warning" as const };

  return (
    <AdminSectionCard
      title="API Key y cobro en la caja"
      description="Red Nacional de Pagos en la caja del POS. La misma API Key sirve para recargas y pago de servicios: cada tienda cobra con la referencia y la API Key que le da RNP."
      action={<AdminStatusBadge label={badge.label} tone={badge.tone} />}
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <form
          className="space-y-4"
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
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
            {!account?.activatedAt ? (
              <p className="mt-1.5 text-[13px] text-dash-muted">
                La tienda sigue bloqueada hasta guardar arriba su usuario, contraseña y referencia del portal.
              </p>
            ) : null}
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
              placeholder="La que devuelve RNP al dar de alta la tienda"
            />
            <p className="mt-1.5 text-[13px] text-dash-muted">
              Con ella la tienda deposita su saldo. Si la cambias, escribe también su API Key.
            </p>
          </div>
          <div>
            <label htmlFor="rnp-api-key" className={adminLabelClass}>
              API Key de la tienda
            </label>
            <input
              id="rnp-api-key"
              type="password"
              className={adminInputClass}
              value={apiKey}
              maxLength={512}
              autoComplete="off"
              spellCheck={false}
              data-1p-ignore
              data-lpignore="true"
              disabled={removeKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasKey ? "Escribe una nueva solo para reemplazarla" : "La que devuelve RNP con la referencia"}
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-dash-muted">
              {hasKey ? (
                removeKey ? (
                  <>
                    <span className="text-tint-red-fg">Se quitará al guardar: la tienda dejará de cobrar.</span>
                    <button type="button" className="font-semibold text-dash-ink underline" onClick={() => setRemoveKey(false)}>
                      Deshacer
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      Guardada <span className="font-k-mono">••••{account?.apiKeyLast4}</span>
                      {account?.apiKeySetAt ? ` · desde ${formatDateShort(account.apiKeySetAt, false)}` : ""}
                    </span>
                    <button
                      type="button"
                      className="font-semibold text-dash-ink underline"
                      onClick={() => {
                        setApiKey("");
                        setRemoveKey(true);
                      }}
                    >
                      Quitar
                    </button>
                  </>
                )
              ) : (
                <span>Sin API Key: la tienda no puede cobrar servicios.</span>
              )}
            </div>
            <p className="mt-1 text-[13px] text-dash-muted">Se guarda cifrada y nunca se vuelve a mostrar.</p>
          </div>
          <div>
            <label htmlFor="rnp-recharge-commission" className={adminLabelClass}>
              Comisión asignada a la tienda en recargas (%)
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
              La misma que se manda a RNP en el alta. Con 5 %, en una recarga de $100 la tienda gana $5. Solo cuenta para
              su utilidad en reportes; no cambia lo que se cobra.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <AdminButton type="submit" variant="dark" size="sm" disabled={!dirty || saving}>
              {saving ? "Guardando…" : "Guardar"}
            </AdminButton>
            {notice ? (
              <span className={notice.ok ? "text-sm text-tint-green-fg" : "text-sm text-tint-red-fg"}>
                {notice.text}
              </span>
            ) : null}
          </div>
        </form>
        <div className="space-y-5">
          <RegistrationData data={data} companyId={companyId} percent={percent} />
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
      </div>
    </AdminSectionCard>
  );
}

/** What Kadesh sends RNP to register the store, ready to copy. */
function RegistrationData({
  data,
  companyId,
  percent,
}: {
  data: AdminCompanyServicesResponse | null;
  companyId: string;
  percent: string;
}) {
  const company = data?.saasCompany ?? null;
  const settings = data?.posBusinessSettings ?? null;
  const branches = data?.posBranches ?? [];
  const value = Number(percent.trim().replace(",", "."));
  const commission = percent.trim() && Number.isFinite(value) ? `${value.toFixed(2)} %` : "—";
  const rows: Array<[string, string]> = [
    ["Negocio", company?.name?.trim() || "—"],
    ["Razón social", settings?.legalName?.trim() || "—"],
    ["RFC", settings?.taxId?.trim() || "—"],
    ["Correo", company?.contactEmail?.trim() || "—"],
    ["Teléfono", company?.contactPhone?.trim() || branches.find((b) => b.phone)?.phone?.trim() || "—"],
    ...branches.map((b, i): [string, string] => [
      branches.length > 1 ? `Sucursal ${i + 1}` : "Sucursal",
      [b.name?.trim(), b.address?.trim()].filter(Boolean).join(" · ") || "—",
    ]),
    ["Comisión asignada en recargas", commission],
    ["Id en Kadesh", companyId],
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(rows.map(([label, v]) => `${label}: ${v}`).join("\n"));
      sileo.success({ title: "Datos copiados" });
    } catch {
      sileo.error({ title: "No se pudo copiar" });
    }
  }

  return (
    <div className="rounded-2xl border border-dash-line p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-dash-ink">Datos para el alta en RNP</p>
          <p className="text-[13px] text-dash-muted">Mándalos a RNP; te devuelve la referencia y la API Key.</p>
        </div>
        <AdminButton variant="outline" size="sm" onClick={() => void copy()}>
          Copiar
        </AdminButton>
      </div>
      <dl className="space-y-1.5 text-[13px]">
        {rows.map(([label, v]) => (
          <div key={label} className="grid grid-cols-[minmax(0,10rem)_1fr] gap-3">
            <dt className="text-dash-faint">{label}</dt>
            <dd className="min-w-0 break-words text-dash-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
