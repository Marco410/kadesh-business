"use client";

import { useCallback, useMemo, useState } from "react";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Copy01Icon,
  CheckmarkCircle01Icon,
  Link01Icon,
  UserAdd01Icon,
  Edit02Icon,
} from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { USER_COMPANY_CATEGORIES_QUERY } from "kadesh/components/profile/sales/queries";
import {
  UPDATE_USER_MUTATION,
  type UpdateUserResponse,
  type UpdateUserVariables,
} from "kadesh/utils/queries";
import { sileo } from "sileo";
import { friendlyErrorText } from "kadesh/utils/errorText";

export interface ReferralLinkSectionProps {
  userId: string;
  referralCode: string;
  bank: string | null | undefined;
  clabe: string | null | undefined;
  cardNumber: string | null | undefined;
}

const REFERRAL_DESCRIPTION =
  "Comparte tu enlace y gana comisiones por cada negocio que se registre con tu código.";

function hasCompletePayout(
  bank: string | null | undefined,
  clabe: string | null | undefined,
  cardNumber: string | null | undefined
): boolean {
  const b = (bank ?? "").trim();
  const c = (clabe ?? "").trim();
  const n = (cardNumber ?? "").trim();
  return Boolean(b && (c || n));
}

export default function ReferralLinkSection({
  userId,
  referralCode,
  bank,
  clabe,
  cardNumber,
}: ReferralLinkSectionProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formBank, setFormBank] = useState("");
  const [formClabe, setFormClabe] = useState("");
  const [formCardNumber, setFormCardNumber] = useState("");

  const payoutComplete = useMemo(
    () => hasCompletePayout(bank, clabe, cardNumber),
    [bank, clabe, cardNumber]
  );

  const syncFormFromProps = useCallback(() => {
    setFormBank((bank ?? "").trim());
    setFormClabe((clabe ?? "").trim());
    setFormCardNumber((cardNumber ?? "").trim());
  }, [bank, clabe, cardNumber]);

  useApplyOnKeyChange(
    [isEditing, bank ?? "", clabe ?? "", cardNumber ?? ""].join("\0"),
    () => {
      if (!isEditing) {
        syncFormFromProps();
      }
    },
  );

  const [updateUser, { loading: saving }] = useMutation<
    UpdateUserResponse,
    UpdateUserVariables
  >(UPDATE_USER_MUTATION, {
    refetchQueries: [
      { query: USER_COMPANY_CATEGORIES_QUERY, variables: { where: { id: userId } } },
    ],
  });

  const referralLink = useMemo(() => {
    if (typeof window === "undefined" || !referralCode) return "";
    return `${window.location.origin}${Routes.auth.registerWithReferral(referralCode)}`;
  }, [referralCode]);

  const handleCopy = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const showForm = !payoutComplete || isEditing;

  const handleStartEdit = () => {
    syncFormFromProps();
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    syncFormFromProps();
  };

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    const nextBank = formBank.trim();
    const nextClabe = formClabe.trim();
    const nextCard = formCardNumber.trim();

    if (!nextBank) {
      sileo.warning({ title: "Indica el nombre del banco." });
      return;
    }
    if (!nextClabe && !nextCard) {
      sileo.warning({
        title: "Agrega CLABE o número de tarjeta",
        description: "Necesitamos al menos uno de los dos para pagos de comisión.",
      });
      return;
    }

    try {
      await updateUser({
        variables: {
          where: { id: userId },
          data: {
            bank: nextBank,
            clabe: nextClabe || null,
            cardNumber: nextCard || null,
          },
        },
      });
      sileo.success({ title: "Datos de pago guardados" });
      setIsEditing(false);
    } catch (err) {
      sileo.error({
        title: "No se pudieron guardar los datos",
        description: friendlyErrorText(err, "Intenta de nuevo."),
      });
    }
  };

  const inputClass =
    "w-full rounded-xl border border-dash-line-strong bg-dash-surface px-3 py-2 text-sm text-dash-ink placeholder:text-dash-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]";
  const focusRing =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8561f] dark:focus-visible:outline-[#ffa366]";
  const labelClass = "mb-1.5 block text-sm font-medium text-dash-soft";

  return (
    <div className="w-full overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface">
      <header className="flex items-start gap-3.5 border-b border-dash-line px-5 py-5 sm:px-6">
        {/* Color layer: Referidos' sidebar tone (orange tint, not the strong orange). */}
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint-orange text-tint-orange-fg">
          <HugeiconsIcon icon={UserAdd01Icon} size={20} />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <h3 className="font-k-display text-xl font-bold leading-tight tracking-[-0.015em] text-dash-ink">
            Programa de referidos
          </h3>
          <p
            title={REFERRAL_DESCRIPTION}
            className="mt-1 line-clamp-3 text-sm leading-relaxed text-dash-muted"
          >
            {REFERRAL_DESCRIPTION}
          </p>
        </div>
      </header>

      <div className="px-5 sm:px-6 py-5">
        {showForm && (
            <div>
              <p className="font-k-mono text-[0.66rem] font-medium uppercase tracking-[0.07em] text-dash-muted">
                Datos para comisiones
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-dash-muted">
                Completa banco y CLABE o tarjeta para ver tu código y enlace de invitación.
              </p>
              <form onSubmit={handleSavePayout} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="referral-payout-bank" className={labelClass}>
                    Banco <span className="text-[#c0392b] dark:text-[#ff7b6b]">*</span>
                  </label>
                  <input
                    id="referral-payout-bank"
                    type="text"
                    value={formBank}
                    onChange={(e) => setFormBank(e.target.value)}
                    autoComplete="organization"
                    className={inputClass}
                    placeholder="Ej. BBVA, Santander…"
                  />
                </div>
                <div>
                  <label htmlFor="referral-payout-clabe" className={labelClass}>
                    CLABE
                  </label>
                  <input
                    id="referral-payout-clabe"
                    type="text"
                    inputMode="numeric"
                    value={formClabe}
                    onChange={(e) => setFormClabe(e.target.value)}
                    autoComplete="off"
                    className={`${inputClass} font-mono text-[13px]`}
                    placeholder="18 dígitos (opcional)"
                  />
                </div>
                <div>
                  <label htmlFor="referral-payout-card" className={labelClass}>
                    Tarjeta
                  </label>
                  <input
                    id="referral-payout-card"
                    type="text"
                    inputMode="numeric"
                    value={formCardNumber}
                    onChange={(e) => setFormCardNumber(e.target.value)}
                    autoComplete="off"
                    className={`${inputClass} font-mono text-[13px]`}
                    placeholder="Opcional si usas CLABE"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className={`inline-flex h-10 min-w-[8rem] items-center justify-center rounded-full bg-[#f7945e] px-5 font-k-display text-sm font-semibold tracking-[-0.01em] text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,#f7945e_88%,#fff)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none ${focusRing}`}
                  >
                    {saving ? "Guardando…" : "Guardar"}
                  </button>
                  {payoutComplete && isEditing && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={saving}
                      className={`inline-flex h-10 items-center justify-center rounded-full border-[1.5px] border-dash-line-strong bg-dash-surface px-5 font-k-display text-sm font-semibold tracking-[-0.01em] text-dash-ink transition-colors hover:border-dash-ink disabled:opacity-45 ${focusRing}`}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
        )}

        {payoutComplete && !isEditing && (
            <div className="space-y-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <span className="shrink-0 font-k-mono text-[0.66rem] font-medium uppercase tracking-[0.07em] text-dash-muted">
                  Tu código
                </span>
                <div className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-dash-line bg-dash-surface-2 px-4 py-2">
                  <HugeiconsIcon icon={Link01Icon} size={16} className="shrink-0 text-dash-muted" />
                  <span className="truncate font-k-mono text-base font-semibold tracking-widest text-dash-ink">
                    {referralCode || "—"}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="referral-link" className={labelClass}>
                  Enlace de registro
                </label>
                <div className="flex gap-2">
                  <input
                    id="referral-link"
                    value={referralLink}
                    readOnly
                    className={`${inputClass} flex-1 min-w-0 text-xs py-2`}
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!referralLink}
                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 font-k-display text-sm font-semibold transition-[background-color,opacity] disabled:opacity-40 ${
                      copied
                        ? "bg-[#1f7a43] text-white"
                        : "bg-dash-ink text-dash-on-ink hover:opacity-90"
                    } ${focusRing}`}
                  >
                    <HugeiconsIcon icon={copied ? CheckmarkCircle01Icon : Copy01Icon} size={16} />
                    {copied ? "Listo" : "Copiar"}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-dash-line">
                <div className="flex items-center justify-between gap-2 border-b border-dash-line px-4 py-3">
                  <span className="font-k-mono text-[0.66rem] font-medium uppercase tracking-[0.07em] text-dash-muted">
                    Datos de pago
                  </span>
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className={`inline-flex items-center gap-1.5 rounded-full border border-dash-line-strong bg-dash-surface px-2.5 py-1 text-xs font-medium text-dash-ink transition-colors hover:border-dash-ink ${focusRing}`}
                  >
                    <HugeiconsIcon icon={Edit02Icon} size={14} />
                    Editar
                  </button>
                </div>
                <dl className="divide-y divide-dash-line">
                  <div className="px-4 py-2.5 flex justify-between gap-3 text-sm">
                    <dt className="shrink-0 text-dash-muted">Banco</dt>
                    <dd className="break-words text-right font-medium text-dash-ink">
                      {(bank ?? "").trim() || "—"}
                    </dd>
                  </div>
                  {(clabe ?? "").trim() ? (
                    <div className="px-4 py-2.5 flex justify-between gap-3 text-sm">
                      <dt className="shrink-0 text-dash-muted">CLABE</dt>
                      <dd className="break-all text-right font-k-mono text-xs text-dash-ink">
                        {(clabe ?? "").trim()}
                      </dd>
                    </div>
                  ) : null}
                  {(cardNumber ?? "").trim() ? (
                    <div className="px-4 py-2.5 flex justify-between gap-3 text-sm">
                      <dt className="shrink-0 text-dash-muted">Tarjeta</dt>
                      <dd className="break-all text-right font-k-mono text-xs text-dash-ink">
                        {(cardNumber ?? "").trim()}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
        )}
      </div>
    </div>
  );
}
