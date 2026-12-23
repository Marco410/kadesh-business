"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { Copy01Icon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { formatDateShort } from "kadesh/utils/format-date";
import { adminErrorText } from "kadesh/components/admin/errors";
import CompanyPosRequest from "./CompanyPosRequest";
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
  ADMIN_COMPANY_POS_PORTAL_QUERY,
  REVEAL_COMPANY_POS_PORTAL_PASSWORD_MUTATION,
  SAVE_COMPANY_POS_PORTAL_MUTATION,
  companyPosPortalVariables,
  type AdminCompanyPosPortal,
  type AdminCompanyPosPortalResponse,
} from "../../clients-queries";

async function copyText(text: string, title: string) {
  try {
    await navigator.clipboard.writeText(text);
    sileo.success({ title });
  } catch {
    sileo.error({ title: "No se pudo copiar" });
  }
}

/**
 * The store's sign-in to the top-ups portal: username, password and bank reference. The store
 * only sees the bank reference, for its deposits. The password does not come with the query: it is asked for on "Ver" or "Copiar",
 * and the back records each time.
 */
export default function CompanyPosPortal({ companyId }: { companyId: string }) {
  const { data, loading, error } = useQuery<AdminCompanyPosPortalResponse>(ADMIN_COMPANY_POS_PORTAL_QUERY, {
    variables: companyPosPortalVariables(companyId),
    fetchPolicy: "cache-and-network",
  });
  if (error) {
    return <AdminErrorState message={adminErrorText(error, "No se pudo cargar el acceso al portal de recargas.")} />;
  }
  if (loading && !data) return <AdminLoadingRows rows={2} />;
  const portal = data?.posServiceAccounts?.[0] ?? null;
  // The form starts again from what was saved each time it changes.
  return (
    <>
      <CompanyPosRequest companyId={companyId} portal={portal} />
      <PortalForm
        key={[companyId, portal?.portalUsername, portal?.portalBankReference, portal?.portalPasswordSetAt].join("|")}
        companyId={companyId}
        portal={portal}
      />
    </>
  );
}

function PortalForm({ companyId, portal }: { companyId: string; portal: AdminCompanyPosPortal | null }) {
  const savedUsername = portal?.portalUsername ?? "";
  const savedReference = portal?.portalBankReference ?? "";
  const hasPassword = !!portal?.portalPasswordSetAt;
  const [username, setUsername] = useState(savedUsername);
  const [reference, setReference] = useState(savedReference);
  const [password, setPassword] = useState("");
  const [removePassword, setRemovePassword] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const [save, { loading: saving }] = useMutation(SAVE_COMPANY_POS_PORTAL_MUTATION, {
    // The services card shows whether the store is active.
    refetchQueries: ["AdminCompanyPosPortal", "AdminCompanyServices"],
    awaitRefetchQueries: true,
  });
  // no-cache: the password lives only in this component while it is on screen.
  const [reveal, { loading: revealing }] = useMutation<{ adminRevealPosPortalPassword: string }>(
    REVEAL_COMPANY_POS_PORTAL_PASSWORD_MUTATION,
    { variables: { companyId }, fetchPolicy: "no-cache" },
  );

  const dirty =
    username.trim() !== savedUsername ||
    reference.trim() !== savedReference ||
    password.trim() !== "" ||
    removePassword;
  const savedCount = [savedUsername, savedReference, hasPassword].filter(Boolean).length;
  const active = !!portal?.activatedAt;
  const willHavePassword = password.trim() !== "" || (hasPassword && !removePassword);
  const willBeComplete = username.trim() !== "" && reference.trim() !== "" && willHavePassword;
  const badge =
    savedCount === 3
      ? { label: "Guardado", tone: "ok" as const }
      : savedCount > 0
        ? { label: "Incompleto", tone: "warning" as const }
        : { label: "Sin capturar", tone: "neutral" as const };

  async function submit() {
    setErrorText(null);
    const newPassword = password.trim();
    try {
      await save({
        variables: {
          input: {
            companyId,
            username: username.trim(),
            bankReference: reference.trim(),
            password: newPassword || null,
            removePassword: removePassword && !newPassword,
          },
        },
      });
      sileo.success({
        title: willBeComplete && !active ? "Guardado: la tienda ya está activa" : "Acceso al portal guardado",
      });
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo guardar."));
    }
  }

  async function readPassword(): Promise<string | null> {
    if (revealed !== null) return revealed;
    setErrorText(null);
    try {
      const result = await reveal();
      return result.data?.adminRevealPosPortalPassword ?? null;
    } catch (err) {
      setErrorText(adminErrorText(err, "No se pudo leer la contraseña."));
      return null;
    }
  }

  async function toggleReveal() {
    if (revealed !== null) setRevealed(null);
    else setRevealed(await readPassword());
  }

  async function copyPassword() {
    const value = await readPassword();
    if (value) await copyText(value, "Contraseña copiada");
  }

  return (
    <AdminSectionCard
      title="Acceso al portal de recargas"
      description="Al guardar usuario, contraseña y referencia, la tienda se activa en su POS. La tienda solo ve la referencia, para el concepto de sus depósitos."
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
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="pos-portal-username" className={adminLabelClass}>
              Usuario
            </label>
            <div className="flex gap-2">
              <input
                id="pos-portal-username"
                className={adminInputClass}
                value={username}
                maxLength={120}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                data-1p-ignore
                data-lpignore="true"
                onChange={(e) => setUsername(e.target.value)}
                placeholder="El que da el portal"
              />
              {savedUsername ? (
                <AdminButton
                  variant="outline"
                  size="icon"
                  icon={Copy01Icon}
                  className="shrink-0"
                  aria-label="Copiar usuario"
                  onClick={() => void copyText(savedUsername, "Usuario copiado")}
                />
              ) : null}
            </div>
          </div>
          <div>
            <label htmlFor="pos-portal-reference" className={adminLabelClass}>
              Concepto o referencia bancaria
            </label>
            <div className="flex gap-2">
              <input
                id="pos-portal-reference"
                className={adminInputClass}
                value={reference}
                maxLength={64}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setReference(e.target.value)}
                placeholder="La que va en sus depósitos"
              />
              {savedReference ? (
                <AdminButton
                  variant="outline"
                  size="icon"
                  icon={Copy01Icon}
                  className="shrink-0"
                  aria-label="Copiar referencia bancaria"
                  onClick={() => void copyText(savedReference, "Referencia copiada")}
                />
              ) : null}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="pos-portal-password" className={adminLabelClass}>
            Contraseña
          </label>
          {hasPassword ? (
            <div className="mb-2 flex flex-wrap items-center gap-2 rounded-[14px] border border-dash-line bg-dash-surface-2 px-3.5 py-2">
              <div className="min-w-0 flex-1">
                <p className="font-k-mono text-[15px] text-dash-ink [overflow-wrap:anywhere]" aria-live="polite">
                  {revealed ?? "••••••••"}
                </p>
                <p className="text-[13px] text-dash-muted">
                  Guardada el {formatDateShort(portal?.portalPasswordSetAt ?? null, false)}
                </p>
              </div>
              <AdminButton
                variant="outline"
                size="sm"
                icon={revealed !== null ? ViewOffSlashIcon : ViewIcon}
                disabled={revealing}
                onClick={() => void toggleReveal()}
              >
                {revealed !== null ? "Ocultar" : "Ver"}
              </AdminButton>
              <AdminButton
                variant="outline"
                size="sm"
                icon={Copy01Icon}
                disabled={revealing}
                onClick={() => void copyPassword()}
              >
                Copiar
              </AdminButton>
            </div>
          ) : null}
          <input
            id="pos-portal-password"
            type="password"
            className={adminInputClass}
            value={password}
            maxLength={200}
            autoComplete="new-password"
            spellCheck={false}
            data-1p-ignore
            data-lpignore="true"
            disabled={removePassword}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={hasPassword ? "Escribe una nueva solo para reemplazarla" : "La que da el portal"}
          />
          <p className="mt-1.5 text-[13px] text-dash-muted">
            {removePassword ? (
              <span className="text-tint-red-fg">Se quitará al guardar. </span>
            ) : (
              "Se guarda cifrada. Cada vez que alguien la ve o la copia queda en Actividad. "
            )}
            {hasPassword ? (
              <button
                type="button"
                className="font-semibold text-dash-ink underline"
                onClick={() => {
                  setPassword("");
                  setRemovePassword(!removePassword);
                }}
              >
                {removePassword ? "Deshacer" : "Quitar contraseña"}
              </button>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <AdminButton type="submit" variant="dark" size="sm" disabled={!dirty || saving}>
            {saving ? "Guardando…" : willBeComplete && !active ? "Guardar y activar" : "Guardar"}
          </AdminButton>
          {active && !willBeComplete ? (
            <span className="text-sm text-tint-amber-fg">Sin los tres datos se bloquea en la caja de la tienda.</span>
          ) : null}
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
