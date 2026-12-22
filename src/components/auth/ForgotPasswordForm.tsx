"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation } from "@apollo/client";
import { Routes } from "kadesh/core/routes";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { PillButton } from "kadesh/components/brand";
import {
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_LINK_CLASS,
  AUTH_REQUIRED_CLASS,
  AUTH_SUBMIT_CLASS,
  AUTH_TEXT_CLASS,
  AUTH_TITLE_CLASS,
} from "./AuthShell";
import {
  REQUEST_PASSWORD_RESET_MUTATION,
  type RequestPasswordResetResponse,
  type RequestPasswordResetVariables,
} from "./queries";

/** Seconds before «Mandar otra vez» works again (the back also caps 3 emails per hour). */
const RESEND_AFTER_S = 60;

/**
 * «¿Olvidaste tu contraseña?»: asks for the email and sends the link. The answer is the same
 * whether or not the email has an account, so the copy never says it does.
 */
export default function ForgotPasswordForm({ initialEmail = "" }: { initialEmail?: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [canResend, setCanResend] = useState(false);
  /** Bumps on every send so the resend timer restarts, also for the same address. */
  const [sends, setSends] = useState(0);

  const [requestReset, { loading }] = useMutation<RequestPasswordResetResponse, RequestPasswordResetVariables>(
    REQUEST_PASSWORD_RESET_MUTATION,
  );

  // One timer per send, not a poll.
  useEffect(() => {
    if (sends === 0) return;
    const timer = window.setTimeout(() => setCanResend(true), RESEND_AFTER_S * 1000);
    return () => window.clearTimeout(timer);
  }, [sends]);

  const send = async (address: string) => {
    setError("");
    try {
      await requestReset({ variables: { email: address } });
      setSentTo(address);
      setCanResend(false);
      setSends((count) => count + 1);
    } catch (err) {
      setError(friendlyErrorText(err, "No pudimos mandar el enlace. Intenta de nuevo."));
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const address = email.trim();
    if (!address) {
      setError("Escribe el correo con el que te registraste.");
      return;
    }
    void send(address);
  };

  if (sentTo) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <h1 className={AUTH_TITLE_CLASS}>Revisa tu correo</h1>
          <p className={AUTH_TEXT_CLASS}>
            Si <strong className="break-all font-semibold text-k-ink">{sentTo}</strong> tiene una cuenta en
            Kadesh, te llegará un enlace para crear una contraseña nueva. Vale 1 hora y se usa una sola vez.
          </p>
          <p className={AUTH_TEXT_CLASS}>
            ¿No lo ves en unos minutos? Busca en spam o promociones.
          </p>
        </div>

        {error && (
          <div role="alert" className={AUTH_ERROR_CLASS}>
            {error}
          </div>
        )}

        <PillButton href={Routes.auth.login} className={AUTH_SUBMIT_CLASS}>
          Volver a iniciar sesión
        </PillButton>

        <div className="flex flex-col items-center gap-1 text-sm">
          <button
            type="button"
            onClick={() => void send(sentTo)}
            disabled={!canResend || loading}
            className={`${AUTH_LINK_CLASS} min-h-11 px-2 disabled:cursor-not-allowed disabled:text-k-ink-muted disabled:no-underline`}
          >
            {loading ? "Mandando…" : canResend ? "Mandar otra vez" : `Podrás pedir otro en ${RESEND_AFTER_S} s`}
          </button>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setError("");
            }}
            className={`${AUTH_LINK_CLASS} min-h-11 px-2`}
          >
            Usar otro correo
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-3">
        <h1 className={AUTH_TITLE_CLASS}>¿Olvidaste tu contraseña?</h1>
        <p className={AUTH_TEXT_CLASS}>
          Escribe el correo de tu cuenta y te mandamos un enlace para crear una nueva. También sirve si
          siempre entraste con Google.
        </p>
      </div>

      {error && (
        <div role="alert" className={AUTH_ERROR_CLASS}>
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="forgot-email" className={AUTH_LABEL_CLASS}>
          Correo electrónico <span className={AUTH_REQUIRED_CLASS}>*</span>
        </label>
        <input
          id="forgot-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoFocus={!initialEmail}
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <PillButton type="submit" disabled={loading} className={AUTH_SUBMIT_CLASS}>
        {loading ? "Mandando…" : "Mandarme el enlace"}
      </PillButton>

      <p className="text-center text-sm text-k-ink-muted">
        ¿Ya te acordaste?{" "}
        <Link href={Routes.auth.login} className={AUTH_LINK_CLASS}>
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
