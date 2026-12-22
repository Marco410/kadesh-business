"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { useTheme } from "next-themes";
import { sileo } from "sileo";
import { ModalPortal, useConfirm } from "kadesh/components/shared";
import { formatDateShort, formatShortDateMx } from "kadesh/utils/format-date";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { useSubscription } from "../SubscriptionContext";
import {
  CANCEL_COMPANY_SUBSCRIPTION,
  CHANGE_COMPANY_PAYMENT_METHOD,
  COMPANY_BILLING_QUERY,
  RESUME_COMPANY_SUBSCRIPTION,
  type CompanyBillingCard,
  type CompanyBillingResponse,
  type CompanyBillingResult,
} from "../queries";
import { cardElementOptionsDark, cardElementOptionsLight } from "./cardElementOptions";
import { confirmStripeIntent } from "./confirmStripeIntent";

/** Stripe.js loads only when someone opens «Cambiar tarjeta», not with the profile page. */
let stripePromise: Promise<Stripe | null> | null = null;
function getStripe() {
  stripePromise ??= loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "", {
    locale: "es",
  });
  return stripePromise;
}

const MANAGED_STATUSES = new Set(["active", "trialing", "past_due"]);

const PAYMENT_STATUS: Record<string, { label: string; className: string }> = {
  succeeded: {
    label: "Pagado",
    className: "bg-green-500/15 text-green-700 dark:text-green-400 dark:bg-green-500/20",
  },
  pending: { label: "Pendiente", className: "bg-dash-surface-3 text-dash-muted" },
  processing: { label: "Procesando", className: "bg-dash-surface-3 text-dash-muted" },
  failed: {
    label: "Rechazado",
    className: "bg-red-500/15 text-red-700 dark:text-red-400 dark:bg-red-500/20",
  },
  cancelled: { label: "Cancelado", className: "bg-dash-surface-3 text-dash-muted" },
  refunded: { label: "Devuelto", className: "bg-dash-surface-3 text-dash-muted" },
};

const BRAND_NAME: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
  jcb: "JCB",
  diners: "Diners Club",
  unionpay: "UnionPay",
};

const secondaryButton =
  "inline-flex items-center justify-center rounded-full border border-dash-line px-3.5 py-1.5 text-sm font-medium text-dash-ink transition-colors hover:bg-dash-surface-3 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50";
const primaryButton =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium text-white dash-grad-accent shadow-dash-accent transition-shadow hover:shadow-dash-accent-lift disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50";

function money(amount: number, currency: string | null | undefined) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: currency || "MXN",
  }).format(amount);
}

function cardLabel(card: CompanyBillingCard | null | undefined) {
  if (!card?.last4) return null;
  const brand = BRAND_NAME[card.brand ?? ""] ?? "Tarjeta";
  const expiry =
    card.expMonth && card.expYear
      ? ` · vence ${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}`
      : "";
  return `${brand} terminación ${card.last4}${expiry}`;
}

/**
 * Plan management for the company admin: the card Stripe charges, cancel or resume the
 * renewal, and the last 12 payments. One query on mount (no polling); after each action it
 * refetches that query and the subscription context.
 */
export default function BillingManageSection({ isAdminCompany }: { isAdminCompany: boolean }) {
  const { subscription, companyId, refreshSubscription } = useSubscription();
  const [confirm, confirmDialog] = useConfirm();
  const [cardOpen, setCardOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const enabled =
    isAdminCompany &&
    Boolean(companyId) &&
    Boolean(subscription?.stripeSubscriptionId) &&
    (subscription?.planCost ?? 0) > 0 &&
    MANAGED_STATUSES.has(subscription?.status ?? "");

  const { data, loading, refetch } = useQuery<CompanyBillingResponse>(COMPANY_BILLING_QUERY, {
    variables: { companyId },
    skip: !enabled,
    // Shares the `subscriptionStatus` root field with the global context; caching it would
    // overwrite one selection with the other.
    fetchPolicy: "no-cache",
  });

  const [cancelSubscription] = useMutation<{ cancelCompanySubscription: CompanyBillingResult }>(
    CANCEL_COMPANY_SUBSCRIPTION,
  );
  const [resumeSubscription] = useMutation<{ resumeCompanySubscription: CompanyBillingResult }>(
    RESUME_COMPANY_SUBSCRIPTION,
  );

  if (!enabled || !subscription) return null;

  const pastDue = subscription.status === "past_due";
  const cancelAtPeriodEnd = data?.subscriptionStatus?.cancelAtPeriodEnd === true;
  const card = data?.subscriptionStatus?.card ?? null;
  const payments = data?.companyPayments ?? [];
  // A date-only value (YYYY-MM-DD), shown as stored, like the plan card above.
  const periodEnd = subscription.currentPeriodEnd
    ? formatDateShort(subscription.currentPeriodEnd, false)
    : null;

  const reload = async () => {
    await Promise.allSettled([refetch(), refreshSubscription()]);
  };

  const runAction = async (
    action: () => Promise<CompanyBillingResult | undefined>,
    fallbackError: string,
  ) => {
    setBusy(true);
    try {
      const result = await action();
      if (result?.success) {
        sileo.success({ title: result.message });
        await reload();
      } else {
        sileo.error({ title: result?.message ?? fallbackError });
      }
    } catch (err) {
      sileo.error({ title: friendlyErrorText(err, fallbackError) });
    } finally {
      setBusy(false);
    }
  };

  const onCancel = async () => {
    const ok = await confirm({
      title: "Cancelar mi plan",
      message: periodEnd
        ? `Tu plan ${subscription.planName ?? ""} sigue activo hasta el ${periodEnd}. Después no se renueva y no se te cobra de nuevo. Puedes reanudarlo antes de esa fecha.`
        : "Tu plan sigue activo hasta el fin del periodo pagado. Después no se renueva y no se te cobra de nuevo.",
      confirmText: "Cancelar al fin del periodo",
      cancelText: "Conservar mi plan",
    });
    if (!ok) return;
    await runAction(
      async () =>
        (await cancelSubscription({ variables: { companyId } })).data?.cancelCompanySubscription,
      "No se pudo cancelar el plan. Intenta de nuevo.",
    );
  };

  const onResume = () =>
    runAction(
      async () =>
        (await resumeSubscription({ variables: { companyId } })).data?.resumeCompanySubscription,
      "No se pudo reanudar el plan. Intenta de nuevo.",
    );

  return (
    <section
      aria-labelledby="billing-manage-title"
      className="rounded-xl border border-dash-line bg-dash-surface shadow-sm"
    >
      {pastDue ? (
        <div className="flex flex-col gap-3 border-b border-red-500/20 bg-red-500/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-dash-ink">
            <span className="font-semibold">No pudimos cobrar tu plan.</span> Actualiza tu
            tarjeta para no perder el acceso; cobramos el saldo pendiente en ese momento.
          </p>
          <button type="button" className={primaryButton} onClick={() => setCardOpen(true)}>
            Actualizar tarjeta
          </button>
        </div>
      ) : null}

      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col gap-5">
          <h2 id="billing-manage-title" className="text-lg font-bold text-dash-ink">
            Pago del plan
          </h2>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-dash-muted">
              Tarjeta
            </span>
            <p className="text-sm text-dash-ink">
              {loading ? "Cargando…" : (cardLabel(card) ?? "Sin tarjeta registrada en Stripe")}
            </p>
            <div>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => setCardOpen(true)}
                disabled={busy}
              >
                Cambiar tarjeta
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-dash-muted">
              Renovación
            </span>
            {loading ? (
              <p className="text-sm text-dash-muted">Cargando…</p>
            ) : cancelAtPeriodEnd ? (
              <>
                <p className="text-sm text-dash-ink">
                  Cancelado. Tu plan termina{periodEnd ? ` el ${periodEnd}` : " al fin del periodo"}{" "}
                  y no se vuelve a cobrar.
                </p>
                <div>
                  <button
                    type="button"
                    className={primaryButton}
                    onClick={onResume}
                    disabled={busy}
                  >
                    Seguir con mi plan
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-dash-ink">
                  {periodEnd
                    ? `Se renueva el ${periodEnd} por ${money(subscription.planCost ?? 0, subscription.planCurrency)}.`
                    : "Se renueva automáticamente al fin de cada periodo."}
                </p>
                <div>
                  <button
                    type="button"
                    className="text-sm font-medium text-dash-muted underline decoration-dash-line underline-offset-4 hover:text-dash-ink disabled:opacity-50"
                    onClick={onCancel}
                    disabled={busy || pastDue}
                  >
                    Cancelar mi plan
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-dash-muted">
            Pagos recientes
          </span>
          {loading ? (
            <p className="text-sm text-dash-muted">Cargando…</p>
          ) : payments.length === 0 ? (
            <p className="text-sm text-dash-muted">Aún no hay pagos registrados.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-dash-line text-xs text-dash-muted">
                    <th scope="col" className="py-2 pr-3 font-medium">Fecha</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Concepto</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Tarjeta</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">Monto</th>
                    <th scope="col" className="py-2 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => {
                    const status = PAYMENT_STATUS[payment.status] ?? PAYMENT_STATUS.pending;
                    return (
                      <tr key={payment.id} className="border-b border-dash-line/60 last:border-0">
                        <td className="whitespace-nowrap py-2.5 pr-3 text-dash-ink">
                          {formatShortDateMx(payment.createdAt)}
                        </td>
                        <td className="max-w-[16rem] truncate py-2.5 pr-3 text-dash-muted">
                          {payment.notes || "Plan"}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 text-dash-muted">
                          {payment.cardLast4 ? `•••• ${payment.cardLast4}` : "—"}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 text-right font-medium tabular-nums text-dash-ink">
                          {money(payment.amount, subscription.planCurrency)}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {cardOpen ? (
        <ChangeCardModal
          companyId={companyId}
          pastDue={pastDue}
          onClose={() => setCardOpen(false)}
          onSaved={async () => {
            setCardOpen(false);
            await reload();
          }}
        />
      ) : null}
      {confirmDialog}
    </section>
  );
}

function ChangeCardModal(props: {
  companyId: string | null;
  pastDue: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const options = useMemo(() => ({ locale: "es" as const }), []);
  return (
    <ModalPortal>
      <Elements stripe={getStripe()} options={options}>
        <ChangeCardForm {...props} />
      </Elements>
    </ModalPortal>
  );
}

function ChangeCardForm({
  companyId,
  pastDue,
  onClose,
  onSaved,
}: {
  companyId: string | null;
  pastDue: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { resolvedTheme } = useTheme();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [changeCard] = useMutation<{ changeCompanyPaymentMethod: CompanyBillingResult }>(
    CHANGE_COMPANY_PAYMENT_METHOD,
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;
    setSaving(true);
    setError(null);
    try {
      const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
        billing_details: name.trim() ? { name: name.trim() } : undefined,
      });
      if (stripeError || !paymentMethod) {
        setError(stripeError?.message ?? "No se pudo leer la tarjeta.");
        return;
      }
      const result = (
        await changeCard({ variables: { companyId, paymentMethodId: paymentMethod.id } })
      ).data?.changeCompanyPaymentMethod;
      if (!result?.success) {
        setError(result?.message ?? "No se pudo cambiar la tarjeta.");
        return;
      }
      // A past-due plan is charged right away; the bank may ask for its check first.
      if (result.clientSecret) {
        const confirmError = await confirmStripeIntent(stripe, result.clientSecret, result.intent);
        if (confirmError) {
          setError(`La tarjeta quedó guardada, pero el cobro no pasó: ${confirmError}`);
          return;
        }
      }
      sileo.success({
        title: result.message,
        description: pastDue
          ? "Tu plan se reactiva en cuanto Stripe confirme el pago (unos segundos)."
          : undefined,
      });
      await onSaved();
    } catch (err) {
      setError(friendlyErrorText(err, "No se pudo cambiar la tarjeta. Intenta de nuevo."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      data-body-scroll-lock
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-card-title"
        onSubmit={submit}
        className="w-full max-w-md rounded-2xl border border-dash-line bg-dash-surface p-6 shadow-xl"
      >
        <h2 id="change-card-title" className="text-lg font-bold text-dash-ink">
          {pastDue ? "Actualizar tarjeta y pagar" : "Cambiar tarjeta"}
        </h2>
        <p className="mt-1 text-sm text-dash-muted">
          {pastDue
            ? "Guardamos la tarjeta nueva y cobramos el saldo pendiente de tu plan."
            : "Los próximos cobros de tu plan se harán a esta tarjeta."}
        </p>

        <label className="mt-5 block text-sm font-medium text-dash-ink" htmlFor="change-card-name">
          Nombre en la tarjeta
        </label>
        <input
          id="change-card-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="cc-name"
          className="mt-1.5 w-full rounded-xl border border-dash-line bg-dash-surface px-4 py-2.5 text-sm text-dash-ink focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-500"
        />

        <span className="mt-4 block text-sm font-medium text-dash-ink">Datos de la tarjeta</span>
        <div className="mt-1.5 rounded-xl border border-dash-line bg-dash-surface px-4 py-3 focus-within:border-transparent focus-within:ring-2 focus-within:ring-orange-500">
          <CardElement
            options={resolvedTheme === "dark" ? cardElementOptionsDark : cardElementOptionsLight}
          />
        </div>

        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className={secondaryButton} onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button type="submit" className={primaryButton} disabled={saving || !stripe}>
            {saving ? "Guardando…" : pastDue ? "Guardar y pagar" : "Guardar tarjeta"}
          </button>
        </div>
      </form>
    </div>
  );
}
