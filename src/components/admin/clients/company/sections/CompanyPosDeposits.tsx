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
  type AdminPosDepositAccount,
} from "../../clients-queries";

/** The provider gives at least two accounts per balance. Same limits as kadesh-back `utils/pos/depositAccounts.ts`. */
const MIN_ACCOUNTS = 2;
const MAX_ACCOUNTS = 10;

/** `id` only tells the rows apart on screen while they are added and removed. */
type Row = AdminPosDepositAccount & { id: number };
type RowGroup = "recharges" | "services";

let nextRowId = 0;
const emptyRow = (): Row => ({ id: nextRowId++, bank: "", holder: "", clabe: "" });

/** The saved accounts, with empty rows up to the minimum. */
function toRows(accounts: AdminPosDepositAccount[]): Row[] {
  const rows = accounts.map(({ bank, holder, clabe }) => ({ id: nextRowId++, bank, holder, clabe }));
  while (rows.length < MIN_ACCOUNTS) rows.push(emptyRow());
  return rows;
}

/** Empty rows stay, so the server names the same account number the person sees. */
const toInput = (rows: Row[]): AdminPosDepositAccount[] =>
  rows.map((row) => ({ bank: row.bank.trim(), holder: row.holder.trim(), clabe: row.clabe.replace(/[\s-]/g, "") }));

const signature = (accounts: AdminPosDepositAccount[]) =>
  JSON.stringify(accounts.filter((a) => a.bank || a.holder || a.clabe).map((a) => [a.bank, a.holder, a.clabe]));

/** Where the store transfers to top up its two balances. The store sees them in its POS with its bank reference. */
export default function CompanyPosDeposits({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<AdminCompanyPosDepositsResponse>(ADMIN_COMPANY_POS_DEPOSITS_QUERY, {
    variables: companyPosPortalVariables(companyId),
    fetchPolicy: "cache-and-network",
  });
  if (error) return <AdminErrorState message={adminErrorText(error, "No se pudieron cargar las cuentas para depositar.")} />;
  if (loading && !data) return <AdminLoadingRows rows={2} />;
  const row = data?.posServiceAccounts?.[0];
  const recharges = row?.rechargesDepositAccounts ?? [];
  const services = row?.servicesDepositAccounts ?? [];
  // The form starts again from what was saved each time it changes.
  return <DepositsForm key={`${companyId}:${signature(recharges)}:${signature(services)}`} companyId={companyId} saved={{ recharges, services }} />;
}

function DepositsForm({ companyId, saved }: { companyId: string; saved: Record<RowGroup, AdminPosDepositAccount[]> }) {
  const [recharges, setRecharges] = useState(() => toRows(saved.recharges));
  const [services, setServices] = useState(() => toRows(saved.services));
  const [errorText, setErrorText] = useState<string | null>(null);
  const [save, { loading: saving }] = useMutation(SAVE_COMPANY_POS_DEPOSITS_MUTATION, {
    refetchQueries: ["AdminCompanyPosDeposits"],
    awaitRefetchQueries: true,
  });
  const dirty = signature(toInput(recharges)) !== signature(saved.recharges) || signature(toInput(services)) !== signature(saved.services);
  const isComplete = saved.recharges.length >= MIN_ACCOUNTS && saved.services.length >= MIN_ACCOUNTS;
  const badge = isComplete
    ? { label: "Guardadas", tone: "ok" as const }
    : saved.recharges.length + saved.services.length > 0
      ? { label: "Faltan cuentas", tone: "warning" as const }
      : { label: "Sin capturar", tone: "neutral" as const };

  async function submit() {
    setErrorText(null);
    try {
      await save({ variables: { input: { companyId, recharges: toInput(recharges), services: toInput(services) } } });
      sileo.success({ title: "Cuentas guardadas: la tienda ya las ve en su POS" });
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo guardar."));
    }
  }

  return (
    <AdminSectionCard
      title="Cuentas para depositar"
      description="A dónde transfiere la tienda para cargar cada saldo: al menos dos cuentas por saldo. Las ve en su POS, junto con su concepto o referencia bancaria."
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
          <AccountList group="recharges" title="Cuentas para recargas" rows={recharges} onChange={setRecharges} />
          <AccountList group="services" title="Cuentas para pago de servicios" rows={services} onChange={setServices} />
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

function AccountList({ group, title, rows, onChange }: { group: RowGroup; title: string; rows: Row[]; onChange: (next: Row[]) => void }) {
  return (
    <div className="min-w-0 space-y-3">
      <h4 className="text-sm font-semibold text-dash-ink">{title}</h4>
      {rows.map((row, index) => (
        <AccountFields
          key={row.id}
          id={`${group}-${row.id}`}
          title={`Cuenta ${index + 1}`}
          value={row}
          onChange={(next) => onChange(rows.map((r) => (r.id === row.id ? next : r)))}
          onRemove={rows.length > MIN_ACCOUNTS ? () => onChange(rows.filter((r) => r.id !== row.id)) : undefined}
        />
      ))}
      {rows.length < MAX_ACCOUNTS ? (
        <AdminButton type="button" variant="outline" size="sm" onClick={() => onChange([...rows, emptyRow()])}>
          Agregar cuenta
        </AdminButton>
      ) : null}
    </div>
  );
}

function AccountFields({ id, title, value, onChange, onRemove }: { id: string; title: string; value: Row; onChange: (next: Row) => void; onRemove?: () => void }) {
  const field = (key: keyof AdminPosDepositAccount, label: string, placeholder: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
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
    <div role="group" aria-label={title} className="space-y-3 rounded-2xl border border-dash-line p-4">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-dash-soft">{title}</p>
        {onRemove ? (
          <button type="button" onClick={onRemove} aria-label={`Quitar ${title.toLowerCase()}`} className="cursor-pointer text-[13px] font-semibold text-tint-red-fg underline-offset-2 hover:underline">
            Quitar
          </button>
        ) : null}
      </div>
      {field("bank", "Banco", "Ej. BBVA")}
      {field("holder", "Beneficiario", "A nombre de quién está la cuenta")}
      {field("clabe", "CLABE", "18 dígitos", { inputMode: "numeric", maxLength: 24, spellCheck: false })}
    </div>
  );
}
