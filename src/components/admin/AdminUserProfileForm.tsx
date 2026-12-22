"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import {
  ADMIN_USER_DETAIL_QUERY,
  UPDATE_ADMIN_USER_MUTATION,
  type AdminUserDetailResponse,
} from "./queries";
import { ROLE_LABELS } from "./constants";
import type { AdminUserDetail } from "./types";
import AdminUserBlogSubscriptions from "./AdminUserBlogSubscriptions";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { cn } from "kadesh/utils/cn";
import { AdminButton, AdminErrorState, adminInputClass, adminLabelClass } from "./ui";
import { adminErrorText } from "./errors";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ProfileDraft = {
  name: string;
  lastName: string;
  secondLastName: string;
  email: string;
  phone: string;
  verified: boolean;
  roleIds: string[];
};

function toDraft(user: AdminUserDetail): ProfileDraft {
  return {
    name: user.name ?? "",
    lastName: user.lastName ?? "",
    secondLastName: user.secondLastName ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    verified: Boolean(user.verified),
    roleIds: user.roles.map((r) => r.id),
  };
}

function sameIds(a: string[], b: string[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

const inputClass = adminInputClass;

/**
 * Datos, roles y suscripción al blog de una persona. Vive dentro del panel de la persona
 * (360 de su empresa) y en la ficha de quien no tiene empresa.
 */
export default function AdminUserProfileForm({ userId }: { userId: string }) {
  const [edits, setEdits] = useState<Partial<ProfileDraft>>({});
  const [saving, setSaving] = useState(false);

  const { data, error, refetch } = useQuery<AdminUserDetailResponse>(
    ADMIN_USER_DETAIL_QUERY,
    {
      variables: { id: userId },
      fetchPolicy: "network-only",
    },
  );

  const [updateUser] = useMutation(UPDATE_ADMIN_USER_MUTATION, {
    refetchQueries: ["AdminUsers", "AdminCompanyProfile", "AdminPersonHeader"],
  });

  const user = data?.user ?? null;
  const roleOptions = data?.roles ?? [];

  const initial = useMemo(() => (user ? toDraft(user) : null), [user]);
  const draft = useMemo(
    () => (initial ? { ...initial, ...edits } : null),
    [initial, edits],
  );
  const emailError =
    draft && draft.email.trim() === ""
      ? "El correo es obligatorio."
      : draft && !EMAIL_PATTERN.test(draft.email.trim())
        ? "Revisa el formato del correo."
        : null;
  const nameError = draft && draft.name.trim() === "" ? "El nombre es obligatorio." : null;
  const hasChanges = Boolean(
    draft &&
      initial &&
      (draft.name.trim() !== initial.name ||
        draft.lastName.trim() !== initial.lastName ||
        draft.secondLastName.trim() !== initial.secondLastName ||
        draft.email.trim() !== initial.email ||
        draft.phone.trim() !== initial.phone ||
        draft.verified !== initial.verified ||
        !sameIds(draft.roleIds, initial.roleIds)),
  );
  const canSave = hasChanges && !emailError && !nameError && !saving;

  function patch(next: Partial<ProfileDraft>) {
    setEdits((prev) => ({ ...prev, ...next }));
  }

  function toggleRole(roleId: string) {
    if (!draft) return;
    patch({
      roleIds: draft.roleIds.includes(roleId)
        ? draft.roleIds.filter((id) => id !== roleId)
        : [...draft.roleIds, roleId],
    });
  }

  async function handleSave() {
    if (!draft || !initial || !user) return;

    const trimmed = {
      name: draft.name.trim(),
      lastName: draft.lastName.trim(),
      secondLastName: draft.secondLastName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    };
    const changes: Record<string, unknown> = {};
    if (trimmed.name !== initial.name) changes.name = trimmed.name;
    if (trimmed.lastName !== initial.lastName) changes.lastName = trimmed.lastName;
    if (trimmed.secondLastName !== initial.secondLastName) {
      changes.secondLastName = trimmed.secondLastName || null;
    }
    if (trimmed.email !== initial.email) changes.email = trimmed.email;
    if (trimmed.phone !== initial.phone) changes.phone = trimmed.phone;
    if (draft.verified !== initial.verified) changes.verified = draft.verified;
    if (!sameIds(draft.roleIds, initial.roleIds)) {
      changes.roles = { set: draft.roleIds.map((id) => ({ id })) };
    }

    setSaving(true);
    try {
      await updateUser({ variables: { where: { id: user.id }, data: changes } });
      await refetch();
      setEdits({});
      sileo.success({ title: "Usuario actualizado" });
    } catch (err) {
      sileo.error({
        title: "No se pudo guardar el usuario",
        description: adminErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {error ? (
          <AdminErrorState message="No se pudo cargar el usuario." />
        ) : !user || !draft ? (
          <div className="space-y-3" aria-hidden>
            <div className="h-20 rounded-[14px] dash-shimmer" />
            <div className="h-40 rounded-[16px] dash-shimmer" />
            <div className="h-40 rounded-[16px] dash-shimmer" />
          </div>
        ) : (
          <>
            {/* Facts as one hairline strip with mono labels (not three gray boxes). */}
            <section className="grid grid-cols-1 gap-px overflow-hidden rounded-[14px] border border-dash-line bg-dash-line sm:grid-cols-3">
              <InfoTile label="Empresa" value={user.company?.name ?? "Sin empresa"} />
              <InfoTile label="Alta" value={formatDateShort(user.createdAt, false)} />
              <InfoTile
                label="Último acceso"
                value={user.lastLoginAt ? formatDateShort(user.lastLoginAt, false) : "Nunca"}
              />
            </section>

            <section>
              <h4 className={cn(META_CLASS, "mb-3")}>
                Datos del usuario
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Nombre" error={nameError}>
                  <input
                    value={draft.name}
                    onChange={(e) => patch({ name: e.target.value })}
                    disabled={saving}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
                <Field label="Apellido paterno">
                  <input
                    value={draft.lastName}
                    onChange={(e) => patch({ lastName: e.target.value })}
                    disabled={saving}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
                <Field label="Apellido materno">
                  <input
                    value={draft.secondLastName}
                    onChange={(e) => patch({ secondLastName: e.target.value })}
                    disabled={saving}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
                <Field label="Teléfono">
                  <input
                    type="tel"
                    inputMode="tel"
                    value={draft.phone}
                    onChange={(e) => patch({ phone: e.target.value })}
                    disabled={saving}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Correo" error={emailError}>
                    <input
                      type="email"
                      inputMode="email"
                      value={draft.email}
                      onChange={(e) => patch({ email: e.target.value })}
                      disabled={saving}
                      autoComplete="off"
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>

              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.verified}
                  disabled={saving}
                  onChange={(e) => patch({ verified: e.target.checked })}
                  className="h-4 w-4 accent-dash-ink"
                />
                <span className="text-sm text-dash-ink">
                  Cuenta verificada
                </span>
              </label>
            </section>

            <section>
              <h4 className={META_CLASS}>
                Roles
              </h4>
              <p className="text-xs text-dash-muted mt-1 mb-3">
                Definen a qué partes de la plataforma entra esta persona.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {roleOptions.map((role) => (
                  // Selected role: ink border + surface-2 (selection in ink, never orange).
                  <label
                    key={role.id}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3 rounded-[14px] border px-3.5 py-3 transition-colors",
                      draft.roleIds.includes(role.id)
                        ? "border-dash-ink bg-dash-surface-2"
                        : "border-dash-line bg-dash-surface hover:border-dash-line-strong",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={draft.roleIds.includes(role.id)}
                      disabled={saving}
                      onChange={() => toggleRole(role.id)}
                      className="h-4 w-4 accent-dash-ink"
                    />
                    <span className="text-sm font-medium text-dash-ink">
                      {ROLE_LABELS[role.name] ?? role.name}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <AdminButton variant="outline" disabled={!hasChanges || saving} onClick={() => setEdits({})}>
                Descartar cambios
              </AdminButton>
              {/* Ink, not orange: the top bar «Nuevo» is this screen's one orange action. */}
              <AdminButton variant="dark" disabled={!canSave} onClick={handleSave}>
                {saving ? "Guardando..." : "Guardar usuario"}
              </AdminButton>
            </div>

            <div className="border-t border-dash-line pt-6 pb-2">
              <AdminUserBlogSubscriptions
                userId={user.id}
                userEmail={user.email}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 bg-dash-surface px-4 py-3">
      <p className={META_CLASS}>{label}</p>
      <p className="mt-1 break-words font-k-display text-[15px] font-semibold tracking-[-0.01em] text-dash-ink">
        {value}
      </p>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className={adminLabelClass}>
        {label}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-medium text-tint-red-fg">
          {error}
        </span>
      ) : null}
    </label>
  );
}
