"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { useConfirm } from "kadesh/components/shared";
import { adminErrorText } from "kadesh/components/admin/errors";
import {
  CANCEL_COMPANY_SUBSCRIPTION,
  RESUME_COMPANY_SUBSCRIPTION,
  SUBSCRIPTION_RENEWAL_QUERY,
  type CompanyBillingResult,
  type SubscriptionRenewalResponse,
} from "kadesh/components/profile/sales/queries";
import { ADMIN_COMPANY_BILLING_QUERY } from "../../clients-queries";

const button =
  "h-9 rounded-full border border-dash-line px-3.5 text-sm font-semibold text-dash-ink hover:border-orange-300 disabled:opacity-50 cursor-pointer";

/**
 * Platform admin controls for a paid Stripe plan: cancel at period end, cancel now, or resume.
 * They act in Stripe first; the local record follows (now, or through the webhook at period end).
 */
export default function SubscriptionAdminActions({
  companyId,
  periodEnd,
}: {
  companyId: string;
  periodEnd: string | null;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const [busy, setBusy] = useState(false);
  const { data, loading, refetch } = useQuery<SubscriptionRenewalResponse>(
    SUBSCRIPTION_RENEWAL_QUERY,
    { variables: { companyId }, fetchPolicy: "no-cache" },
  );
  const refetchQueries = [ADMIN_COMPANY_BILLING_QUERY];
  const [cancelSubscription] = useMutation<{ cancelCompanySubscription: CompanyBillingResult }>(
    CANCEL_COMPANY_SUBSCRIPTION,
    { refetchQueries },
  );
  const [resumeSubscription] = useMutation<{ resumeCompanySubscription: CompanyBillingResult }>(
    RESUME_COMPANY_SUBSCRIPTION,
    { refetchQueries },
  );

  const cancelAtPeriodEnd = data?.subscriptionStatus?.cancelAtPeriodEnd === true;

  const run = async (action: () => Promise<CompanyBillingResult | undefined>) => {
    setBusy(true);
    try {
      const result = await action();
      if (result?.success) {
        sileo.success({ title: result.message });
        await refetch();
      } else {
        sileo.error({ title: result?.message ?? "No se pudo completar la acción." });
      }
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo completar la acción.") });
    } finally {
      setBusy(false);
    }
  };

  const cancelAtEnd = async () => {
    const ok = await confirm({
      title: "Cancelar al fin del periodo",
      message: `Stripe no renovará el plan. La empresa conserva el acceso${periodEnd ? ` hasta el ${periodEnd}` : " hasta el fin del periodo pagado"}.`,
      confirmText: "Cancelar al fin del periodo",
      cancelText: "Volver",
    });
    if (!ok) return;
    await run(
      async () =>
        (await cancelSubscription({ variables: { companyId } })).data?.cancelCompanySubscription,
    );
  };

  const cancelNow = async () => {
    const ok = await confirm({
      title: "Cancelar ahora",
      message:
        "Se cancela en Stripe en este momento y la empresa pierde el plan de inmediato. No se hace reembolso automático.",
      confirmText: "Cancelar ahora",
      cancelText: "Volver",
    });
    if (!ok) return;
    await run(
      async () =>
        (await cancelSubscription({ variables: { companyId, immediately: true } })).data
          ?.cancelCompanySubscription,
    );
  };

  const resume = () =>
    run(
      async () =>
        (await resumeSubscription({ variables: { companyId } })).data?.resumeCompanySubscription,
    );

  return (
    <div className="flex flex-col gap-2 border-t border-dash-line pt-4">
      <p className="text-xs text-dash-faint">
        {loading
          ? "Consultando Stripe…"
          : cancelAtPeriodEnd
            ? `Cancelado en Stripe: termina${periodEnd ? ` el ${periodEnd}` : " al fin del periodo"} y no se renueva.`
            : "Stripe renueva el plan automáticamente."}
      </p>
      <div className="flex flex-wrap gap-2">
        {cancelAtPeriodEnd ? (
          <button type="button" className={button} onClick={resume} disabled={busy || loading}>
            Reanudar
          </button>
        ) : (
          <button type="button" className={button} onClick={cancelAtEnd} disabled={busy || loading}>
            Cancelar al fin del periodo
          </button>
        )}
        <button
          type="button"
          className={`${button} text-red-700 dark:text-red-400 hover:border-red-300`}
          onClick={cancelNow}
          disabled={busy}
        >
          Cancelar ahora
        </button>
      </div>
      {confirmDialog}
    </div>
  );
}
