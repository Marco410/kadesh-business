"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { AdminButton, AdminDrawer, adminInputClass, adminLabelClass } from "../../../ui";
import { cn } from "kadesh/utils/cn";
import { ADMIN_EXTEND_TRIAL_MUTATION, type AdminOpsActionResult } from "../../ops-queries";
import { adminErrorText } from "kadesh/components/admin/errors";

const QUICK_DAYS = [7, 14, 30] as const;

/**
 * Extender la prueba gratuita: suma días al fin actual (o a hoy si ya venció) o fija una fecha.
 * Si la prueba había vencido, la empresa vuelve a "en prueba" y recupera el acceso a extraer.
 */
export default function ExtendTrialDialog({
  open,
  companyId,
  companyName,
  trialEnd,
  onClose,
  onDone,
}: {
  open: boolean;
  companyId: string;
  companyName: string;
  trialEnd: string | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [until, setUntil] = useState("");
  const [extend, { loading }] = useMutation<{ adminExtendTrial: AdminOpsActionResult }>(
    ADMIN_EXTEND_TRIAL_MUTATION,
  );

  const run = async (variables: { days?: number; until?: string }) => {
    try {
      const { data } = await extend({ variables: { companyId, ...variables } });
      const outcome = data?.adminExtendTrial;
      if (!outcome?.success) {
        sileo.error({ title: outcome?.message ?? "No se pudo extender la prueba" });
        return;
      }
      sileo.success({ title: outcome.message });
      setUntil("");
      onDone();
    } catch (error) {
      sileo.error({ title: adminErrorText(error, "No se pudo extender la prueba") });
    }
  };

  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      ariaLabel="Extender prueba"
      title="Extender prueba"
      subtitle={companyName}
    >
      <div className="flex flex-col gap-5">
        <p className="text-sm text-dash-muted">
          {trialEnd
            ? `La prueba termina (o terminó) el ${formatDateShort(trialEnd, false)}.`
            : "La prueba no tiene fecha de fin guardada."}{" "}
          Los días se suman desde esa fecha, o desde hoy si ya venció. Queda registrado en
          Actividad.
        </p>

        <div>
          <p className={adminLabelClass}>Sumar días</p>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_DAYS.map((days) => (
              <AdminButton
                key={days}
                variant="outline"
                disabled={loading}
                onClick={() => run({ days })}
                className="w-full px-2"
              >
                +{days} días
              </AdminButton>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (until) run({ until });
          }}
          className="flex flex-col gap-2"
        >
          <label htmlFor="extend-trial-until" className={adminLabelClass}>
            O hasta una fecha
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="extend-trial-until"
              type="date"
              value={until}
              onChange={(e) => setUntil(e.target.value)}
              className={cn(adminInputClass, "sm:flex-1")}
            />
            <AdminButton type="submit" variant="dark" disabled={loading || !until}>
              Extender
            </AdminButton>
          </div>
        </form>
      </div>
    </AdminDrawer>
  );
}
