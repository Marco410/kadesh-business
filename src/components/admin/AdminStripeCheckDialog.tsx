"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DASH_EASE, ToneIcon } from "kadesh/components/app-shell";
import { TONE_FILL_CLASS, TONE_TILE_CLASS } from "kadesh/components/app-shell/tones";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  CancelCircleIcon,
  CreditCardIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import type { StripePlanCheckResult } from "./types";
import { AdminButton } from "./ui";
import { ROW_CLASS, TABLE_WRAP_CLASS, TD_CLASS, TH_CLASS } from "./analytics/analyticsStyles";
import { MODAL_FOOTER_CLASS, MODAL_PANEL_CLASS, MODAL_TITLE_CLASS } from "./contentStyles";

/**
 * Antes de guardar un cambio de precio: comparativo entre lo que está por
 * guardarse en Kadesh y lo que Stripe tiene en ese price. Kadesh nunca escribe
 * en Stripe; el admin confirma o cancela.
 */
export default function AdminStripeCheckDialog({
  isOpen,
  planName,
  loading,
  result,
  error,
  saving,
  onRetry,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  planName: string;
  loading: boolean;
  result: StripePlanCheckResult | null;
  error: string | null;
  saving: boolean;
  onRetry: () => void;
  onClose: () => void;
  /** Sin handler, el diálogo es solo de consulta (no ofrece guardar). */
  onConfirm?: () => void;
}) {
  const mismatches = result?.fields.filter((f) => !f.match) ?? [];
  const blocked = Boolean(error) || result?.success === false;

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[70]"
            onClick={saving ? undefined : onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.3, ease: DASH_EASE }}
            className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6 pointer-events-none"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Verificar ${planName} con Stripe`}
              className={cn(MODAL_PANEL_CLASS, "max-w-2xl")}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3 border-b border-dash-line px-5 py-4 sm:px-6">
                <ToneIcon icon={CreditCardIcon} tone="violet" />
                <div className="min-w-0">
                  <h3 className={MODAL_TITLE_CLASS}>
                    Verificar {planName} con Stripe
                  </h3>
                  <p className="mt-1 text-sm text-dash-muted">
                    Así se ve este plan en Kadesh y así está en Stripe. Nada se
                    guarda hasta que confirmes.
                  </p>
                </div>
              </div>

              <div className="px-5 py-5 sm:px-6">
                {loading ? (
                  <div className="flex items-center justify-center gap-3 py-10">
                    <span className="size-6 animate-spin rounded-full border-2 border-dash-ink border-t-transparent" />
                    <span className="text-sm text-dash-muted">
                      Consultando Stripe...
                    </span>
                  </div>
                ) : blocked ? (
                  <div className={cn("rounded-[14px] p-4", TONE_TILE_CLASS.red)}>
                    <p className="text-sm font-semibold">
                      No se pudo verificar
                    </p>
                    <p className="mt-1 text-sm">
                      {error ?? result?.message}
                    </p>
                    <AdminButton variant="outline" onClick={onRetry} className="mt-3">
                      Reintentar
                    </AdminButton>
                  </div>
                ) : result ? (
                  <div className="flex flex-col gap-4">
                    <div
                      className={cn(
                        "flex items-start gap-3 rounded-[14px] p-4",
                        result.allMatch ? TONE_TILE_CLASS.green : TONE_TILE_CLASS.amber,
                      )}
                    >
                      <HugeiconsIcon
                        icon={
                          result.allMatch ? CheckmarkCircle02Icon : Alert02Icon
                        }
                        size={20}
                        className="mt-0.5 shrink-0"
                      />
                      <div>
                        <p className="text-sm font-semibold">
                          {result.allMatch
                            ? "Todo coincide con Stripe"
                            : `${mismatches.length} ${
                                mismatches.length === 1
                                  ? "dato no coincide"
                                  : "datos no coinciden"
                              }`}
                        </p>
                        {!result.allMatch ? (
                          <p className="mt-1 text-sm">
                            Los precios de Stripe no se pueden editar: crea uno
                            nuevo en Stripe y pega su ID aquí antes de guardar.
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className={TABLE_WRAP_CLASS}>
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className={TH_CLASS}>Dato</th>
                            <th className={TH_CLASS}>Vas a guardar</th>
                            <th className={TH_CLASS}>En Stripe</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.fields.map((f) => (
                            <tr
                              key={f.field}
                              className={cn(ROW_CLASS, f.match ? null : "bg-tint-red")}
                            >
                              <td className={cn(TD_CLASS, f.match ? "text-dash-muted" : "font-semibold text-tint-red-fg")}>
                                {f.label}
                              </td>
                              <td className={cn(TD_CLASS, "break-all font-k-mono text-[0.8rem] font-medium text-dash-ink")}>
                                {f.local ?? "—"}
                              </td>
                              <td className={TD_CLASS}>
                                <span
                                  className={cn(
                                    "inline-flex items-start gap-1.5 break-all font-k-mono text-[0.8rem] font-medium",
                                    f.match ? "text-dash-ink" : "text-tint-red-fg",
                                  )}
                                >
                                  <HugeiconsIcon
                                    icon={
                                      f.match
                                        ? CheckmarkCircle02Icon
                                        : CancelCircleIcon
                                    }
                                    size={16}
                                    className={cn("mt-px shrink-0", f.match ? "text-tint-green-fg" : null)}
                                  />
                                  {f.stripe ?? "—"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 font-k-mono text-[0.72rem] text-dash-muted">
                      {result.productName ? (
                        <span>Producto: {result.productName}</span>
                      ) : null}
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          aria-hidden
                          className={cn("size-2 rounded-full", result.livemode ? TONE_FILL_CLASS.green : TONE_FILL_CLASS.amber)}
                        />
                        Modo: {result.livemode ? "producción" : "pruebas"}
                      </span>
                      {result.subscriptionsCount != null ? (
                        <span>
                          {result.subscriptionsCount} suscripción
                          {result.subscriptionsCount === 1 ? "" : "es"} activa
                          {result.subscriptionsCount === 1 ? "" : "s"} en este
                          precio
                        </span>
                      ) : null}
                    </div>

                    {!result.allMatch && result.subscriptionsCount ? (
                      <p className="text-xs leading-relaxed text-dash-muted">
                        Quien ya está suscrito sigue pagando lo que dice Stripe,
                        no lo que guardes aquí. Guardar solo cambia lo que se
                        muestra y lo que se cobra a quien contrate de ahora en
                        adelante.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className={MODAL_FOOTER_CLASS}>
                <AdminButton variant="outline" onClick={onClose} disabled={saving}>
                  {onConfirm ? "Cancelar" : "Cerrar"}
                </AdminButton>
                {onConfirm ? (
                  <AdminButton
                    variant="dark"
                    onClick={onConfirm}
                    disabled={loading || saving || blocked}
                  >
                    {saving
                      ? "Guardando..."
                      : result?.allMatch
                        ? "Guardar plan"
                        : "Guardar de todas formas"}
                  </AdminButton>
                ) : null}
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
