"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  CallIcon,
  Mail01Icon,
  Note01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { formatDateShort } from "kadesh/utils/format-date";
import type { AdminPetPlaceRow } from "./types";
import {
  PET_PLACE_CLAIM_ROLE_LABELS,
  PET_PLACE_CLAIM_STATUS,
  PET_PLACE_CLAIM_STATUS_CLASSES,
  PET_PLACE_CLAIM_STATUS_LABELS,
} from "./constants";
import { AdminAvatar, AdminButton, AdminModal, AdminStatusBadge, formatPersonName } from "./ui";
import { DATA_BOX_CLASS, MONO_META_CLASS, NAME_CLASS, petPill } from "./pet/petStyles";

/**
 * Review a vet listing claim (Veterinarias and Operaciones → Inicio). Brand v2: `AdminModal`
 * (bottom sheet on phones), claimant in a surface-2 box, mono labels; verify in ink, reject and
 * «Quitar verificación» as red-text outline pills.
 */
export default function AdminPetPlaceReviewModal({
  isOpen,
  onClose,
  place,
  busy,
  onVerify,
  onReject,
  onUnverify,
}: {
  isOpen: boolean;
  onClose: () => void;
  place: AdminPetPlaceRow | null;
  busy: boolean;
  onVerify: () => Promise<void>;
  onReject: () => Promise<void>;
  onUnverify: () => Promise<void>;
}) {
  const isPending = place?.claimStatus === PET_PLACE_CLAIM_STATUS.PENDING;
  const isVerified = Boolean(place?.verified);

  const footer = place ? (
    isPending ? (
      <>
        <AdminButton variant="danger-outline" disabled={busy} onClick={onReject} className="w-full sm:w-auto">
          Rechazar solicitud
        </AdminButton>
        <AdminButton variant="dark" disabled={busy || !place.user} onClick={onVerify} className="w-full sm:w-auto">
          {busy ? "Guardando..." : "Verificar ficha"}
        </AdminButton>
      </>
    ) : isVerified ? (
      <AdminButton variant="danger-outline" disabled={busy} onClick={onUnverify} className="w-full sm:w-auto">
        {busy ? "Guardando..." : "Quitar verificación"}
      </AdminButton>
    ) : place.user ? (
      <AdminButton variant="dark" disabled={busy} onClick={onVerify} className="w-full sm:w-auto">
        {busy ? "Guardando..." : "Marcar como verificada"}
      </AdminButton>
    ) : (
      <p className="mr-auto text-sm text-dash-muted">
        Esta ficha no tiene solicitante. Solo se verifica cuando alguien la reclamó.
      </p>
    )
  ) : null;

  return (
    <AdminModal
      open={isOpen}
      onClose={onClose}
      ariaLabel={place ? `Revisar ${place.name}` : "Revisar ficha"}
      title={
        place ? (
          <span className="font-k-display tracking-[-0.02em]">{place.name}</span>
        ) : (
          <span className="block h-7 w-48 rounded-full dash-shimmer" />
        )
      }
      subtitle={
        place
          ? [place.municipality, place.state].filter(Boolean).join(", ") || "Sin ubicación"
          : undefined
      }
      footer={footer}
    >
      {!place ? (
        <div className="space-y-3" aria-hidden>
          <div className="h-8 rounded-[14px] dash-shimmer" />
          <div className="h-24 rounded-[14px] dash-shimmer" />
          <div className="h-24 rounded-[14px] dash-shimmer" />
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <AdminStatusBadge
              label={PET_PLACE_CLAIM_STATUS_LABELS[place.claimStatus ?? ""] ?? "Sin estado"}
              className={PET_PLACE_CLAIM_STATUS_CLASSES[place.claimStatus ?? ""]}
            />
            {isVerified ? (
              <AdminStatusBadge label="Verificada" className={petPill("green")} />
            ) : (
              <AdminStatusBadge label="No verificada" className={petPill("gray")} />
            )}
          </div>

          <section>
            <h4 className={cn(META_CLASS, "mb-2.5 flex items-center gap-2")}>
              <ToneIcon icon={UserIcon} tone="teal" size="card" />
              Quién la reclamó
            </h4>
            {place.user ? (
              <div className={cn(DATA_BOX_CLASS, "flex items-start gap-3")}>
                <AdminAvatar name={place.user.name} lastName={place.user.lastName} size={40} />
                <div className="min-w-0 space-y-1 text-sm text-dash-soft">
                  <p className={NAME_CLASS}>{formatPersonName(place.user.name, place.user.lastName)}</p>
                  {place.user.email ? (
                    <p className={cn(MONO_META_CLASS, "flex items-center gap-2 break-all text-[0.78rem]")}>
                      <HugeiconsIcon icon={Mail01Icon} size={14} className="shrink-0" />
                      {place.user.email}
                    </p>
                  ) : null}
                  {place.user.phone ? (
                    <p className={cn(MONO_META_CLASS, "flex items-center gap-2 text-[0.78rem]")}>
                      <HugeiconsIcon icon={CallIcon} size={14} className="shrink-0" />
                      {place.user.phone}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="text-sm text-dash-muted">Nadie ha reclamado esta ficha.</p>
            )}
          </section>

          <section className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-dash-line bg-dash-line sm:grid-cols-4">
            <InfoRow
              label="Rol declarado"
              value={PET_PLACE_CLAIM_ROLE_LABELS[place.claimRole ?? ""] ?? place.claimRole ?? "—"}
            />
            <InfoRow label="Teléfono del reclamo" value={place.claimPhone || "—"} mono />
            <InfoRow label="Solicitó" value={formatDateShort(place.claimedAt, false)} mono />
            <InfoRow label="Verificada" value={formatDateShort(place.verifiedAt, false)} mono />
          </section>

          <section>
            <h4 className={cn(META_CLASS, "mb-2.5 flex items-center gap-2")}>
              <ToneIcon icon={Note01Icon} tone="gray" size="card" />
              Cómo lo comprueba
            </h4>
            <p className="min-h-16 whitespace-pre-wrap rounded-[14px] border border-dash-line p-3.5 text-sm leading-relaxed text-dash-soft">
              {place.claimNotes?.trim() || "No dejó notas."}
            </p>
          </section>

          {place.phone || place.email ? (
            <p className="flex items-start gap-2 text-xs text-dash-muted">
              <HugeiconsIcon icon={CallIcon} size={14} className="mt-px shrink-0 text-dash-faint" />
              <span className="[overflow-wrap:anywhere]">
                Contacto público: {[place.phone, place.email].filter(Boolean).join(" · ")}
              </span>
            </p>
          ) : null}
        </div>
      )}
    </AdminModal>
  );
}

function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0 bg-dash-surface px-3.5 py-3">
      <p className={cn(META_CLASS, "text-[0.6rem]")}>{label}</p>
      <p className={cn("mt-1 truncate font-semibold text-dash-ink", mono ? "font-k-mono text-[0.8rem]" : "text-sm")}>
        {value}
      </p>
    </div>
  );
}
