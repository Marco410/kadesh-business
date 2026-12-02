"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import { HugeiconsIcon } from "@hugeicons/react";
import { EyeIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import {
  CHANGE_MY_PASSWORD_MUTATION,
  MY_ACCOUNT_HAS_PASSWORD_QUERY,
  REQUEST_PASSWORD_RESET_MUTATION,
  type ChangeMyPasswordResponse,
  type ChangeMyPasswordVariables,
  type MyAccountHasPasswordResponse,
  type RequestPasswordResetResponse,
  type RequestPasswordResetVariables,
} from "kadesh/components/auth/queries";
import { persistSessionToken } from "kadesh/components/auth/hooks/session";
import { friendlyErrorText } from "kadesh/utils/errorText";

/** Same rule as the sign-up and kadesh-back `passwordProblem`. */
const MIN_LENGTH = 8;

const INPUT_CLASS =
  "w-full px-4 py-3 rounded-lg border border-dash-line bg-dash-surface text-dash-ink placeholder:text-[#616161] dark:placeholder:text-[#b0b0b0] focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-400 focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed";
const LABEL_CLASS = "block text-sm font-semibold text-dash-muted mb-2";
const PRIMARY_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold text-white dash-grad-accent shadow-dash-accent transition-colors hover:shadow-dash-accent-lift disabled:cursor-not-allowed disabled:opacity-70";
const OUTLINE_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-dash-line bg-dash-surface px-5 py-2.5 font-semibold text-dash-ink transition-colors hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-60";
const TEXT_BUTTON_CLASS =
  "rounded py-1 text-sm font-semibold text-orange-600 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:opacity-50 dark:text-orange-400";

/**
 * Panel → Perfil → «Contraseña». With a password: current + new, and the back answers a fresh
 * session token (the change closes every session, this one included) that is saved right away.
 * Without one (signed up with Google): the emailed link of «¿Olvidaste tu contraseña?» to create it.
 * Shown to everyone, also without the «ver perfil» permission: it is their own account.
 * Copy of kadesh-landing `src/components/profile/PasswordSection.tsx` with this panel's styles.
 */
export default function PasswordSection({ email }: { email: string }) {
  const { data, loading, error, refetch } = useQuery<MyAccountHasPasswordResponse>(MY_ACCOUNT_HAS_PASSWORD_QUERY, {
    // Can change from another tab (a link used): ask once per visit, not from the cache.
    fetchPolicy: "network-only",
  });
  const [linkSentTo, setLinkSentTo] = useState<string | null>(null);
  const [requestLink, { loading: sendingLink }] = useMutation<
    RequestPasswordResetResponse,
    RequestPasswordResetVariables
  >(REQUEST_PASSWORD_RESET_MUTATION);

  const sendLink = async () => {
    try {
      await requestLink({ variables: { email } });
      setLinkSentTo(email);
    } catch (err) {
      sileo.error({ title: friendlyErrorText(err, "No pudimos mandar el enlace. Intenta de nuevo.") });
    }
  };

  const linkNotice = linkSentTo ? (
    <p
      role="status"
      className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
    >
      Te mandamos un enlace a <strong className="break-all">{linkSentTo}</strong>. Vale 1 hora; si no lo ves, busca
      en spam.
    </p>
  ) : null;

  const hasPassword = data?.myAccountHasPassword;

  return (
    <section className="rounded-xl border border-dash-line bg-dash-surface p-6 shadow-md sm:p-8 dark:shadow-lg">
      <h2 className="text-2xl font-bold text-dash-ink">Contraseña</h2>
      <p className="mt-1 mb-6 text-sm text-dash-muted">
        {hasPassword === false
          ? "Tu cuenta todavía no tiene contraseña: entras con Google."
          : "Para entrar con tu correo. Al cambiarla cerramos tu sesión en otros dispositivos."}
      </p>

      {loading && hasPassword === undefined ? (
        <div className="h-11 animate-pulse rounded-lg bg-dash-surface-2" aria-busy="true" />
      ) : error && hasPassword === undefined ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-dash-muted">
            {friendlyErrorText(error, "No pudimos revisar tu contraseña. Intenta de nuevo.")}
          </p>
          <button type="button" onClick={() => void refetch()} className={OUTLINE_BUTTON_CLASS}>
            Reintentar
          </button>
        </div>
      ) : hasPassword ? (
        <ChangePasswordForm onForgot={sendLink} sendingLink={sendingLink} linkNotice={linkNotice} />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-dash-ink">
            Crea una para entrar también con tu correo. Te mandamos un enlace a{" "}
            <strong className="break-all">{email}</strong>.
          </p>
          {linkNotice}
          <button type="button" onClick={() => void sendLink()} disabled={sendingLink} className={OUTLINE_BUTTON_CLASS}>
            {sendingLink ? "Mandando…" : linkSentTo ? "Mandar otro enlace" : "Mandarme el enlace"}
          </button>
        </div>
      )}
    </section>
  );
}

function ChangePasswordForm({
  onForgot,
  sendingLink,
  linkNotice,
}: {
  onForgot: () => Promise<void>;
  sendingLink: boolean;
  linkNotice: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const [changePassword, { loading }] = useMutation<ChangeMyPasswordResponse, ChangeMyPasswordVariables>(
    CHANGE_MY_PASSWORD_MUTATION,
  );

  const reset = () => {
    setOpen(false);
    setCurrent("");
    setNext("");
    setConfirm("");
    setShow(false);
    setError("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!current) return setError("Escribe tu contraseña actual.");
    if (next.length < MIN_LENGTH) return setError(`La contraseña nueva debe tener al menos ${MIN_LENGTH} caracteres.`);
    if (next !== confirm) return setError("Las contraseñas nuevas no coinciden.");
    if (next === current) return setError("La contraseña nueva debe ser distinta de la actual.");
    try {
      const { data } = await changePassword({ variables: { currentPassword: current, newPassword: next } });
      const token = data?.changeMyPassword.sessionToken;
      if (!token) throw new Error("");
      // The old token stopped working with the change: from now on every request uses this one.
      // A poll that left with the old token is ignored (`notifySessionEnded` compares tokens).
      persistSessionToken(token);
      reset();
      sileo.success({ title: "Cambiaste tu contraseña", description: "Cerramos tu sesión en otros dispositivos." });
    } catch (err) {
      setError(friendlyErrorText(err, "No pudimos cambiar tu contraseña. Intenta de nuevo."));
    }
  };

  if (!open) {
    return (
      <div className="space-y-4">
        {linkNotice}
        <button type="button" onClick={() => setOpen(true)} className={OUTLINE_BUTTON_CLASS}>
          Cambiar contraseña
        </button>
      </div>
    );
  }

  const inputType = show ? "text" : "password";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
      {linkNotice}

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <label htmlFor="password-current" className={LABEL_CLASS}>
            Contraseña actual
          </label>
          <button type="button" onClick={() => void onForgot()} disabled={sendingLink} className={`${TEXT_BUTTON_CLASS} mb-2`}>
            {sendingLink ? "Mandando…" : "No la recuerdo"}
          </button>
        </div>
        <div className="relative">
          <input
            id="password-current"
            type={inputType}
            autoComplete="current-password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            className={`${INPUT_CLASS} pr-12`}
            autoFocus
          />
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            aria-label={show ? "Ocultar contraseñas" : "Mostrar contraseñas"}
            className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-dash-muted hover:bg-dash-surface-2 hover:text-dash-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <HugeiconsIcon icon={show ? ViewOffIcon : EyeIcon} className="size-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="password-new" className={LABEL_CLASS}>
            Contraseña nueva
          </label>
          <input
            id="password-new"
            type={inputType}
            autoComplete="new-password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            className={INPUT_CLASS}
            aria-describedby="password-new-hint"
          />
          <p id="password-new-hint" className="mt-1.5 text-xs text-dash-muted">
            Al menos {MIN_LENGTH} caracteres.
          </p>
        </div>
        <div>
          <label htmlFor="password-confirm" className={LABEL_CLASS}>
            Repite la nueva
          </label>
          <input
            id="password-confirm"
            type={inputType}
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={loading} className={PRIMARY_BUTTON_CLASS}>
          {loading ? "Guardando…" : "Guardar contraseña"}
        </button>
        <button type="button" onClick={reset} disabled={loading} className={OUTLINE_BUTTON_CLASS}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
