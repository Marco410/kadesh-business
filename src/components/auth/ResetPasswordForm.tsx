"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { EyeIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { useLogin } from "./hooks";
import {
  AUTH_BUTTON_CLASS,
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_LINK_CLASS,
  AUTH_SUCCESS_CLASS,
} from "./AuthShell";
import {
  PASSWORD_RESET_TOKEN_STATUS_QUERY,
  RESET_PASSWORD_MUTATION,
  type PasswordResetTokenStatusResponse,
  type PasswordResetTokenStatusVariables,
  type ResetPasswordResponse,
  type ResetPasswordVariables,
} from "./queries";

/** Same rule as the sign-up and kadesh-back `passwordProblem`. */
const MIN_LENGTH = 8;

const TITLE_CLASS = "text-xl font-bold text-[#212121] dark:text-white";
const TEXT_CLASS = "text-sm leading-relaxed text-[#616161] dark:text-[#b0b0b0]";

/**
 * The page the emailed link opens (`/auth/restablecer?token=…`). Checks the link once, asks for
 * the new password and signs in with it (to the panel). A used or expired link says so before anything is typed.
 */
export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  const status = useQuery<PasswordResetTokenStatusResponse, PasswordResetTokenStatusVariables>(
    PASSWORD_RESET_TOKEN_STATUS_QUERY,
    // The answer changes once the link is used: never from the cache.
    { variables: { token }, skip: !token, fetchPolicy: "network-only" },
  );
  const [resetPassword, { loading: saving }] = useMutation<ResetPasswordResponse, ResetPasswordVariables>(
    RESET_PASSWORD_MUTATION,
  );
  const login = useLogin({ redirectTo: Routes.panel });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < MIN_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_LENGTH} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    try {
      const { data } = await resetPassword({ variables: { token, password } });
      const email = data?.resetPassword.email;
      if (!email) throw new Error("");
      setDoneEmail(email);
      // Signs in and goes home; if it fails, the success box below sends to the login.
      await login.handleSubmit(event, email, password);
    } catch (err) {
      setError(friendlyErrorText(err, "No pudimos cambiar tu contraseña. Intenta de nuevo."));
    }
  };

  if (doneEmail) {
    return (
      <div className="space-y-5" role="status">
        <div className={AUTH_SUCCESS_CLASS}>
          Listo, tu contraseña quedó guardada.{" "}
          {login.loading || !login.error ? "Entrando a tu cuenta…" : "Ya puedes iniciar sesión con ella."}
        </div>
        {login.error && (
          <Link href={Routes.auth.login} className={AUTH_BUTTON_CLASS}>
            Iniciar sesión
          </Link>
        )}
      </div>
    );
  }

  const linkStatus = !token ? "invalid" : status.data?.passwordResetTokenStatus;

  if (!linkStatus) {
    if (status.error) {
      return (
        <div className="space-y-5">
          <div role="alert" className={AUTH_ERROR_CLASS}>
            {friendlyErrorText(status.error, "No pudimos revisar el enlace. Intenta de nuevo.")}
          </div>
          <button type="button" onClick={() => void status.refetch()} className={AUTH_BUTTON_CLASS}>
            Intentar de nuevo
          </button>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-3 py-8 text-sm text-[#616161] dark:text-[#b0b0b0]">
        <div className="size-5 animate-spin rounded-full border-2 border-orange-500 border-b-transparent" />
        Revisando el enlace…
      </div>
    );
  }

  if (linkStatus !== "valid") {
    return (
      <div className="space-y-5">
        <div className="space-y-2">
          <h1 className={TITLE_CLASS}>
            {linkStatus === "expired" ? "Este enlace ya venció" : "Este enlace ya no sirve"}
          </h1>
          <p className={TEXT_CLASS}>
            {linkStatus === "expired"
              ? "Los enlaces valen 1 hora. Pide otro y úsalo en cuanto te llegue."
              : "Puede que ya lo hayas usado, que pidieras uno más nuevo o que se haya copiado incompleto. Pide otro."}
          </p>
        </div>
        <Link href={Routes.auth.forgotPassword()} className={AUTH_BUTTON_CLASS}>
          Pedir otro enlace
        </Link>
        <p className="text-center text-sm">
          <Link href={Routes.auth.login} className={AUTH_LINK_CLASS}>
            Volver a iniciar sesión
          </Link>
        </p>
      </div>
    );
  }

  const busy = saving || login.loading;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-2">
        <h1 className={TITLE_CLASS}>Crea una contraseña nueva</h1>
        <p className={TEXT_CLASS}>
          Usa al menos {MIN_LENGTH} caracteres. Al guardarla cerramos tu sesión en otros dispositivos.
        </p>
      </div>

      {error && (
        <div role="alert" className={AUTH_ERROR_CLASS}>
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="reset-password" className={AUTH_LABEL_CLASS}>
          Contraseña nueva <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <input
            id="reset-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={MIN_LENGTH}
            required
            autoFocus
            className={`${AUTH_INPUT_CLASS} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-md text-[#616161] dark:text-[#b0b0b0] hover:text-[#212121] dark:hover:text-white hover:bg-[#f0f0f0] dark:hover:bg-[#2a2a2a] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <HugeiconsIcon icon={showPassword ? ViewOffIcon : EyeIcon} className="size-5" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="reset-password-confirm" className={AUTH_LABEL_CLASS}>
          Repite la contraseña <span className="text-red-500">*</span>
        </label>
        <input
          id="reset-password-confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          required
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <button type="submit" disabled={busy} className={AUTH_BUTTON_CLASS}>
        {busy ? "Guardando…" : "Guardar y entrar"}
      </button>
    </form>
  );
}
