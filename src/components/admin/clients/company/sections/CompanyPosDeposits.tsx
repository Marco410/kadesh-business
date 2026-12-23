"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { adminErrorText } from "kadesh/components/admin/errors";
import {
  AdminButton,
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  AdminStatusBadge,
  adminInputClass,
  adminLabelClass,
} from "../../../ui";
import {
  ADMIN_COMPANY_POS_DEPOSITS_QUERY,
  SAVE_COMPANY_POS_DEPOSITS_MUTATION,
  companyPosPortalVariables,
  type AdminCompanyPosDepositsResponse,
} from "../../clients-queries";

type Account = { bank: string; holder: string; clabe: string };

const clean = (account: Account): Account => ({
  bank: account.bank.trim(),
  holder: account.holder.trim(),
  clabe: account.clabe.replace(/\D/g, ""),
});
const same = (a: Account, b: Account) => a.bank === b.bank && a.holder === b.holder && a.clabe === b.clabe;

/** Where the store transfers to top up its two balances. The store sees them in its POS with its bank reference. */
export default function CompanyPosDeposits({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<AdminCompanyPosDepositsResponse>(ADMIN_COMPANY_POS_DEPOSITS_QUERY, {
    variables: companyPosPortalVariables(companyId),
    fetchPolicy: "cache-and-network",
  });
  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudieron cargar las cuentas para depositar.")} />;
  if (loading && !data) return <AdminLoadingRows rows={2} />;
  const row = data?.posServiceAccounts?.[0];
  const recharges = { bank: row?.depositRechargesBank ?? "", holder: row?.depositRechargesHolder ?? "", clabe: row?.depositRechargesClabe ?? "" };
  const services = { bank: row?.depositServicesBank ?? "", holder: row?.depositServicesHolder ?? "", clabe: row?.depositServicesClabe ?? "" };
  // The form starts again from what was saved each time it changes.
  return <DepositsForm key={JSON.stringify([companyId, recharges, services])} companyId={companyId} saved={{ recharges, services }} />;
}

function DepositsForm({ companyId, saved }: { companyId: string; saved: { recharges: Account; services: Account } }) {
  const [recharges, setRecharges] = useState(saved.recharges);
  const [services, setServices] = useState(saved.services);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [save, { loading: saving }] = useMutation(SAVE_COMPANY_POS_DEPOSITS_MUTATION, {
    refetchQueries: ["AdminCompanyPosDeposits"],
    awaitRefetchQueries: true,
  });
  const dirty = !same(clean(recharges), saved.recharges) || !same(clean(services), saved.services);
  const count = [saved.recharges, saved.services].filter((account) => account.clabe).length;
  const badge =
    count === 2
      ? { label: "Guardadas", tone: "ok" as const }
      : count === 1
        ? { label: "Falta una", tone: "warning" as const }
        : { label: "Sin capturar", tone: "neutral" as const };

  async function submit() {
    setErrorText(null);
    try {
      await save({ variables: { input: { companyId, recharges: clean(recharges), services: clean(services) } } });
      sileo.success({ title: "Cuentas guardadas: la tienda ya las ve en su POS" });
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo guardar."));
    }
  }

  return (
    <AdminSectionCard
      title="Cuentas para depositar"
      description="A dónde transfiere la tienda para cargar cada saldo. Las ve en su POS, junto con su concepto o referencia bancaria."
      action={<AdminStatusBadge label={badge.label} tone={badge.tone} />}
    >
      <form
        className="space-y-4"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <AccountFields id="recharges" title="Cuenta para recargas" value={recharges} onChange={setRecharges} />
          <AccountFields id="services" title="Cuenta para pago de servicios" value={services} onChange={setServices} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AdminButton type="submit" variant="dark" size="sm" disabled={!dirty || saving}>
            {saving ? "Guardando…" : "Guardar"}
          </AdminButton>
          {errorText ? (
            <span role="alert" className="text-sm text-tint-red-fg">
              {errorText}
            </span>
          ) : null}
        </div>
      </form>
    </AdminSectionCard>
  );
}

function AccountFields({ id, title, value, onChange }: { id: string; title: string; value: Account; onChange: (next: Account) => void }) {
  const field = (key: keyof Account, label: string, placeholder: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`pos-deposit-${id}-${key}`} className={adminLabelClass}>
        {label}
      </label>
      <input
        id={`pos-deposit-${id}-${key}`}
        className={adminInputClass}
        value={value[key]}
        maxLength={120}
        autoComplete="off"
        placeholder={placeholder}
        onChange={(e) => onChange({ ...value, [key]: e.target.value })}
        {...extra}
      />
    </div>
  );
  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="mb-3 text-sm font-semibold text-dash-ink">{title}</legend>
      {field("bank", "Banco", "Ej. BBVA")}
      {field("holder", "Beneficiario", "A nombre de quién está la cuenta")}
      {field("clabe", "CLABE", "18 dígitos", { inputMode: "numeric", maxLength: 24, spellCheck: false })}
    </fieldset>
  );
}
