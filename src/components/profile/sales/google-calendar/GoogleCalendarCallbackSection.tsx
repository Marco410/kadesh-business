"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { Routes } from "kadesh/core/routes";
import { useUser } from "kadesh/utils/UserContext";
import {
  CONNECT_GOOGLE_CALENDAR_ACCOUNT_MUTATION,
  type ConnectGoogleCalendarAccountResponse,
  type ConnectGoogleCalendarAccountVariables,
} from "./queries";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { cn } from "kadesh/utils/cn";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell";
import { META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import {
  MODAL_PRIMARY_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";
import GoogleCalendarLogo from "./GoogleCalendarLogo";

type Status = "working" | "success" | "error";

/**
 * Destino del redirect de Google (`?code&state`). El `code` es de un solo uso, por eso el
 * intercambio se dispara una única vez aunque React monte el efecto dos veces (StrictMode).
 */
export default function GoogleCalendarCallbackSection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: sessionLoading, sessionPending } = useUser();
  // Sesión sin confirmar por red: se espera, no se manda al login.
  const userLoading = sessionLoading || sessionPending;
  const startedRef = useRef(false);
  const [status, setStatus] = useState<Status>("working");
  const [message, setMessage] = useState("Conectando tu cuenta de Google…");

  const [connect] = useMutation<
    ConnectGoogleCalendarAccountResponse,
    ConnectGoogleCalendarAccountVariables
  >(CONNECT_GOOGLE_CALENDAR_ACCOUNT_MUTATION);

  useEffect(() => {
    if (userLoading || startedRef.current) return;

    const fail = (text: string) => {
      startedRef.current = true;
      setStatus("error");
      setMessage(text);
    };

    if (searchParams.get("error")) {
      fail("No autorizaste el acceso a Google Calendar. Puedes intentarlo de nuevo cuando quieras.");
      return;
    }
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    if (!code || !state) {
      fail("La respuesta de Google está incompleta. Vuelve a iniciar la conexión.");
      return;
    }
    if (!user) {
      fail("Inicia sesión en Kadesh y vuelve a conectar tu cuenta de Google.");
      return;
    }

    startedRef.current = true;
    connect({ variables: { code, state } })
      .then(({ data }) => {
        const result = data?.connectGoogleCalendarAccount;
        if (!result?.success) {
          setStatus("error");
          setMessage(result?.message || "No se pudo conectar la cuenta de Google.");
          return;
        }
        setStatus("success");
        setMessage(
          result.googleAccountEmail
            ? `Conectaste ${result.googleAccountEmail}. Ahora elige qué calendarios quieres ver.`
            : result.message,
        );
        sileo.success({ title: result.message });
        setTimeout(() => router.replace(Routes.panelCalendar), 1800);
      })
      .catch((err: unknown) => {
        setStatus("error");
        setMessage(friendlyErrorText(err, "No se pudo conectar la cuenta de Google."));
      });
  }, [userLoading, user, searchParams, connect, router]);

  return (
    <div className="rounded-[20px] border border-dash-line bg-dash-surface p-6 text-center sm:p-8">
      <p className={cn(META_CLASS, "flex items-center justify-center gap-2")}>
        <GoogleCalendarLogo className="size-4" />
        Google Calendar
      </p>
      <div className="mt-6">
        {status === "working" ? (
          <span className={cn("mx-auto block size-10", SPINNER_CLASS)} />
        ) : (
          // Color layer: success green, failure red (tints).
          <div
            className={cn(
              "mx-auto grid size-16 place-items-center rounded-[20px]",
              status === "success" ? TONE_TILE_CLASS.green : TONE_TILE_CLASS.red,
            )}
          >
            <HugeiconsIcon
              icon={status === "success" ? CheckmarkCircle02Icon : Alert02Icon}
              size={32}
              strokeWidth={1.8}
            />
          </div>
        )}
      </div>
      <h1 className="mt-6 font-k-display text-[1.75rem] leading-tight font-extrabold tracking-[-0.03em] text-dash-ink">
        {status === "success"
          ? "Cuenta conectada"
          : status === "error"
            ? "No se pudo conectar"
            : "Conectando Google Calendar"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-dash-muted">{message}</p>
      {status !== "working" ? (
        <Link
          href={Routes.panelCalendar}
          className={cn(MODAL_PRIMARY_CLASS, "mt-8 w-full")}
        >
          Ir a mi calendario
        </Link>
      ) : null}
    </div>
  );
}
