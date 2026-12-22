"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowDown01Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import GoogleCalendarLogo from "./GoogleCalendarLogo";
import { sileo } from "sileo";
import { useUser } from "kadesh/utils/UserContext";
import { isAdminCompanyUser, isPlatformAdminUser } from "kadesh/utils/user-roles";
import { ConfirmModal } from "kadesh/components/shared";
import {
  DISCONNECT_GOOGLE_CALENDAR_ACCOUNT_MUTATION,
  GET_GOOGLE_CALENDAR_AUTH_URL_MUTATION,
  REFRESH_GOOGLE_CALENDAR_LIST_MUTATION,
  SET_GOOGLE_CALENDAR_PUSH_SETTINGS_MUTATION,
  TOGGLE_GOOGLE_CALENDAR_SELECTION_MUTATION,
  type DisconnectGoogleCalendarAccountResponse,
  type GetGoogleCalendarAuthUrlResponse,
  type GetGoogleCalendarAuthUrlVariables,
  type GoogleCalendarAccountItem,
  type GoogleCalendarScopeType,
  type GoogleCalendarSelectionItem,
  type GooglePushFlag,
  type RefreshGoogleCalendarListResponse,
  type SetGoogleCalendarPushSettingsResponse,
  type ToggleGoogleCalendarSelectionResponse,
} from "./queries";
import { useGoogleCalendarAccounts } from "./useGoogleCalendarAccounts";
import { accountDisplayLabel, calendarDisplayName } from "./labels";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { cn } from "kadesh/utils/cn";
import { DashAvatar, TONE_TILE_CLASS } from "kadesh/components/app-shell";
import {
  FIELD_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "kadesh/components/profile/sales/clientesStyles";
import {
  MODAL_ROW_BUTTON_CLASS,
  MODAL_ROW_BUTTON_INK_CLASS,
  SPINNER_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

const DEFAULT_COLOR = "#039be5";

/**
 * Brand v2: the screen's one strong-orange action is «Nuevo evento», so connecting Google is a
 * secondary bordered pill with the Google logo.
 */
const BUTTON_CONNECT = cn(GHOST_PILL_CLASS, "h-10 pr-4 pl-2.5 text-sm");
const BUTTON_SECONDARY = cn(GHOST_PILL_CLASS, "h-10 px-4 text-sm");
/** Row actions: ghost; «Reconectar» in ink (the row's main action); «Desconectar» red text. */
const BUTTON_SMALL = cn(MODAL_ROW_BUTTON_CLASS, "disabled:cursor-not-allowed disabled:opacity-60");
const BUTTON_SMALL_PRIMARY = cn(MODAL_ROW_BUTTON_INK_CLASS, "disabled:cursor-not-allowed disabled:opacity-60");
const BUTTON_DANGER = `inline-flex items-center gap-1 rounded-full border border-dash-line-strong bg-dash-surface px-2.5 py-1 text-xs font-medium text-tint-red-fg transition-colors hover:border-current ${FOCUS_RING_CLASS}`;

/** Status pill by tint: connected green, revoked/expired amber, sync error red. */
const STATUS_PILL_CLASS = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold";

/** Registros del CRM que se pueden enviar a cada calendario. */
const PUSH_OPTIONS: { flag: GooglePushFlag; label: string }[] = [
  { flag: "pushActivities", label: "Actividades" },
  { flag: "pushProposals", label: "Propuestas" },
  { flag: "pushFollowUps", label: "Seguimientos" },
  { flag: "pushTasks", label: "Tareas" },
];

interface GoogleCalendarConnectionsPanelProps {
  /** Se llama tras cambiar cuentas o calendarios (para refrescar el calendario). */
  onChanged?: () => void;
}

function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
        on ? "bg-dash-ink" : "bg-dash-line-strong"
      }`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-dash-surface shadow transition-all ${
          on ? "left-[18px]" : "left-0.5"
        }`}
      />
    </span>
  );
}

export default function GoogleCalendarConnectionsPanel({
  onChanged,
}: GoogleCalendarConnectionsPanelProps) {
  const { user } = useUser();
  const { accounts, loading, refetch } = useGoogleCalendarAccounts();

  const canManageCompanyAccount = isAdminCompanyUser(user) || isPlatformAdminUser(user);
  const hasCompanyAccount = accounts.some((a) => a.scopeType === "company");

  const [getAuthUrl, { loading: gettingUrl }] = useMutation<
    GetGoogleCalendarAuthUrlResponse,
    GetGoogleCalendarAuthUrlVariables
  >(GET_GOOGLE_CALENDAR_AUTH_URL_MUTATION);
  const [disconnect, { loading: disconnecting }] =
    useMutation<DisconnectGoogleCalendarAccountResponse>(
      DISCONNECT_GOOGLE_CALENDAR_ACCOUNT_MUTATION,
    );
  const [refreshList] = useMutation<RefreshGoogleCalendarListResponse>(
    REFRESH_GOOGLE_CALENDAR_LIST_MUTATION,
  );
  const [toggleSelection] = useMutation<ToggleGoogleCalendarSelectionResponse>(
    TOGGLE_GOOGLE_CALENDAR_SELECTION_MUTATION,
  );
  const [setPushSettings] = useMutation<SetGoogleCalendarPushSettingsResponse>(
    SET_GOOGLE_CALENDAR_PUSH_SETTINGS_MUTATION,
  );

  const [busyAccountId, setBusyAccountId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [searchByAccount, setSearchByAccount] = useState<Record<string, string>>({});
  const [accountToDisconnect, setAccountToDisconnect] =
    useState<GoogleCalendarAccountItem | null>(null);

  const toggleExpanded = (accountId: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(accountId)) next.delete(accountId);
      else next.add(accountId);
      return next;
    });

  const canManage = (account: GoogleCalendarAccountItem) =>
    account.scopeType === "personal"
      ? account.user?.id === user?.id || isPlatformAdminUser(user)
      : canManageCompanyAccount;

  // Solo se listan las cuentas que el usuario puede administrar (p. ej. un vendedor no ve la
  // cuenta compartida de la empresa aquí; sus calendarios visibles sí salen en el calendario).
  const manageableAccounts = accounts.filter(canManage);

  const handleConnect = async (scopeType: GoogleCalendarScopeType) => {
    try {
      const { data } = await getAuthUrl({ variables: { scopeType } });
      const result = data?.getGoogleCalendarAuthUrl;
      if (!result?.success || !result.url) {
        sileo.error({ title: result?.message || "No se pudo iniciar la conexión con Google." });
        return;
      }
      // Google pide el consentimiento y regresa a /panel/google-calendar/callback.
      window.location.assign(result.url);
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo iniciar la conexión con Google."),
      });
    }
  };

  const handleToggle = async (selectionId: string, isSelected: boolean) => {
    try {
      const { data } = await toggleSelection({ variables: { selectionId, isSelected } });
      const result = data?.toggleGoogleCalendarSelection;
      if (!result?.success) {
        sileo.error({ title: result?.message || "No se pudo actualizar el calendario." });
        return;
      }
      await refetch();
      onChanged?.();
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo actualizar el calendario."),
      });
    }
  };

  const handlePushFlag = async (selectionId: string, flag: GooglePushFlag, value: boolean) => {
    try {
      const { data } = await setPushSettings({
        variables: { selectionId, settings: { [flag]: value } },
      });
      if (!data?.setGoogleCalendarPushSettings.success) {
        sileo.error({
          title: data?.setGoogleCalendarPushSettings.message || "No se pudo guardar la preferencia.",
        });
        return;
      }
      await refetch();
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo guardar la preferencia."),
      });
    }
  };

  const handleRefresh = async (account: GoogleCalendarAccountItem) => {
    setBusyAccountId(account.id);
    try {
      const { data } = await refreshList({ variables: { accountId: account.id } });
      const result = data?.refreshGoogleCalendarList;
      if (result?.success) {
        sileo.success({ title: result.message });
        await refetch();
        onChanged?.();
      } else {
        sileo.error({ title: result?.message || "No se pudo actualizar la lista." });
      }
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo actualizar la lista."),
      });
    } finally {
      setBusyAccountId(null);
    }
  };

  const handleDisconnect = async () => {
    if (!accountToDisconnect) return;
    try {
      const { data } = await disconnect({ variables: { accountId: accountToDisconnect.id } });
      const result = data?.disconnectGoogleCalendarAccount;
      if (result?.success) {
        sileo.success({ title: result.message });
        setAccountToDisconnect(null);
        await refetch();
        onChanged?.();
      } else {
        sileo.error({ title: result?.message || "No se pudo desconectar la cuenta." });
      }
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo desconectar la cuenta."),
      });
    }
  };

  const renderCalendarRow = (
    account: GoogleCalendarAccountItem,
    calendar: GoogleCalendarSelectionItem,
  ) => (
    <li
      key={calendar.id}
      className={`rounded-xl border bg-dash-surface transition-colors ${
        calendar.isSelected ? "border-dash-line-strong" : "border-dash-line"
      }`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={calendar.isSelected}
        onClick={() => handleToggle(calendar.id, !calendar.isSelected)}
        className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", FOCUS_RING_CLASS)}
      >
        <span
          className="size-3 shrink-0 rounded-full"
          style={{ backgroundColor: calendar.colorHex ?? DEFAULT_COLOR }}
          aria-hidden
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-dash-ink">
            {calendarDisplayName(account, calendar)}
          </span>
          {calendar.isPrimary ? (
            <span className="font-k-mono text-[10px] uppercase tracking-[0.07em] text-dash-faint">Principal</span>
          ) : null}
        </span>
        <span className="hidden font-k-mono text-[11px] text-dash-muted sm:inline">
          {calendar.isSelected ? "Visible" : "Oculto"}
        </span>
        <Switch on={calendar.isSelected} />
      </button>

      {calendar.isSelected ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-dash-line px-3 py-2">
          <span className={META_CLASS}>
            Kadesh envía aquí
          </span>
          {PUSH_OPTIONS.map(({ flag, label }) => (
            <label
              key={flag}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-dash-ink"
            >
              <input
                type="checkbox"
                checked={calendar[flag]}
                onChange={(e) => handlePushFlag(calendar.id, flag, e.target.checked)}
                className="size-3.5 accent-dash-ink"
              />
              {label}
            </label>
          ))}
        </div>
      ) : null}
    </li>
  );

  return (
    <section
      data-tour="calendar-google-accounts"
      className="w-full rounded-[20px] border border-dash-line bg-dash-surface p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-dash-surface-2">
            <GoogleCalendarLogo className="size-7" />
          </span>
          <div className="min-w-0">
            <h3 className="font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">
              Cuentas y calendarios de Google
            </h3>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-dash-muted">
              Activa los calendarios que quieres ver. En cada uno decide qué envía Kadesh
              automáticamente; los eventos que creas a mano eligen su calendario al crearlos.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <button
            type="button"
            data-tour="calendar-google-connect"
            onClick={() => handleConnect("personal")}
            disabled={gettingUrl}
            className={BUTTON_CONNECT}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-dash-surface-2">
              <GoogleCalendarLogo className="size-4" />
            </span>
            Conectar mi cuenta
          </button>
          {canManageCompanyAccount ? (
            <button
              type="button"
              onClick={() => handleConnect("company")}
              disabled={gettingUrl}
              className={BUTTON_SECONDARY}
            >
              {hasCompanyAccount ? "Otra cuenta compartida" : "Cuenta compartida de la empresa"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {loading && manageableAccounts.length === 0 ? (
          <div className="flex justify-center py-6">
            <span className={cn("size-6", SPINNER_CLASS)} />
          </div>
        ) : manageableAccounts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-dash-line-strong px-4 py-7 text-center">
            <p className="font-k-display text-base font-semibold tracking-[-0.01em] text-dash-ink">
              Aún no conectas una cuenta de Google
            </p>
            <p className="mt-1 text-xs text-dash-muted">
              Conecta tu cuenta para ver tus eventos aquí y enviar los que crees en Kadesh.
            </p>
          </div>
        ) : (
          manageableAccounts.map((account) => {
            const busy = busyAccountId === account.id;
            const expanded = expandedIds.has(account.id);
            const visibleCount = account.calendars.filter((c) => c.isSelected).length;
            const search = (searchByAccount[account.id] ?? "").trim().toLowerCase();
            const rows = search
              ? account.calendars.filter((c) => c.calendarName.toLowerCase().includes(search))
              : account.calendars;
            const hiddenCount = account.calendars.length - visibleCount;

            return (
              <article
                key={account.id}
                className="overflow-hidden rounded-2xl border border-dash-line bg-dash-surface-2"
              >
                <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
                  <button
                    type="button"
                    onClick={() => account.isActive && toggleExpanded(account.id)}
                    aria-expanded={expanded}
                    disabled={!account.isActive}
                    className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left disabled:cursor-default", FOCUS_RING_CLASS)}
                  >
                    <DashAvatar
                      name={account.googleAccountEmail}
                      size="md"
                      tone="person"
                      toneKey={account.id}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-dash-ink">
                        {accountDisplayLabel(account)}
                      </span>
                      {account.scopeType === "company" ? (
                        <span className="block truncate text-[11px] text-dash-faint">
                          Conectada con {account.googleAccountEmail}
                        </span>
                      ) : null}
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className={cn(STATUS_PILL_CLASS, TONE_TILE_CLASS.gray)}>
                          {account.scopeType === "company" ? "Empresa" : "Personal"}
                        </span>
                        {account.isActive ? (
                          <>
                            <span className={cn(STATUS_PILL_CLASS, TONE_TILE_CLASS.green)}>
                              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={12} />
                              Conectada
                            </span>
                            <span className="text-dash-muted">
                              {visibleCount} de {account.calendars.length} visibles
                              {!expanded && hiddenCount > 0 ? " · toca para ver todos" : ""}
                            </span>
                          </>
                        ) : (
                          <span className={cn(STATUS_PILL_CLASS, TONE_TILE_CLASS.amber)}>
                            <HugeiconsIcon icon={Alert02Icon} size={12} />
                            Desconectada por Google
                          </span>
                        )}
                      </span>
                    </span>
                    {account.isActive ? (
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        size={20}
                        className={`shrink-0 text-dash-muted transition-transform duration-200 ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    ) : null}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {!account.isActive ? (
                      <button
                        type="button"
                        onClick={() => handleConnect(account.scopeType)}
                        disabled={gettingUrl}
                        className={BUTTON_SMALL_PRIMARY}
                      >
                        Reconectar
                      </button>
                    ) : null}
                    {account.isActive ? (
                      <button
                        type="button"
                        onClick={() => handleRefresh(account)}
                        disabled={busy}
                        className={BUTTON_SMALL}
                        title="Trae de Google los calendarios nuevos"
                      >
                        {busy ? "Actualizando…" : "Actualizar"}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setAccountToDisconnect(account)}
                      className={BUTTON_DANGER}
                    >
                      Desconectar
                    </button>
                  </div>
                </div>

                {account.lastSyncError && account.isActive ? (
                  <p className="mx-3 mb-3 flex items-start gap-2 rounded-xl bg-tint-red px-3 py-2 text-xs text-tint-red-fg sm:mx-4">
                    <HugeiconsIcon icon={Alert02Icon} size={14} className="mt-px shrink-0" />
                    {account.lastSyncError}
                  </p>
                ) : null}

                {!account.isActive ? (
                  <p className="border-t border-dash-line px-4 py-3 text-sm text-dash-muted">
                    Google revocó el acceso. Vuelve a conectar la cuenta para seguir sincronizando.
                  </p>
                ) : expanded ? (
                  <div className="border-t border-dash-line p-3 sm:p-4">
                    {account.calendars.length > 8 ? (
                      <input
                        type="search"
                        value={searchByAccount[account.id] ?? ""}
                        onChange={(e) =>
                          setSearchByAccount((prev) => ({ ...prev, [account.id]: e.target.value }))
                        }
                        placeholder={`Buscar entre ${account.calendars.length} calendarios…`}
                        className={cn(FIELD_CLASS, "mb-3")}
                      />
                    ) : null}

                    {rows.length === 0 ? (
                      <p className="text-sm text-dash-muted">
                        {search
                          ? "Ningún calendario coincide."
                          : "Esta cuenta no tiene calendarios disponibles."}
                      </p>
                    ) : (
                      <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                        {rows.map((calendar) => renderCalendarRow(account, calendar))}
                      </ul>
                    )}

                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>

      <ConfirmModal
        isOpen={accountToDisconnect !== null}
        onClose={() => setAccountToDisconnect(null)}
        onConfirm={handleDisconnect}
        isLoading={disconnecting}
        title="Desconectar cuenta de Google"
        message={`Kadesh dejará de enviar y leer eventos de ${accountToDisconnect?.googleAccountEmail ?? "esta cuenta"}. Los eventos que ya están en Google no se borran.`}
        confirmText="Desconectar"
      />
    </section>
  );
}
