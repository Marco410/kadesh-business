"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "@apollo/client";
import { sileo } from "sileo";
import { ConfirmModal, ModalPortal } from "kadesh/components/shared";
import {
  CREATE_TECH_CALENDAR_EVENT_MUTATION,
  DELETE_TECH_CALENDAR_EVENT_MUTATION,
  type CreateTechCalendarEventVariables,
  type NativeCalendarEvent,
} from "./queries";
import { localDateKey } from "./dates";
import { useGoogleCalendarAccounts } from "./useGoogleCalendarAccounts";
import { accountDisplayLabel, calendarDisplayName } from "./labels";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { cn } from "kadesh/utils/cn";
import { TONE_TILE_CLASS } from "kadesh/components/app-shell";
import { EVENT_LABELS, EVENT_TONES } from "kadesh/constants/constans";
import { FOCUS_RING_CLASS, META_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import {
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  MODAL_BACKDROP_CLASS,
  MODAL_CLOSE_CLASS,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_TITLE_CLASS,
} from "kadesh/components/profile/sales/detail_lead/detailLeadStyles";

/** Brand v2 (same language as the lead-detail modals). */
const LABEL_CLASS = FORM_LABEL_CLASS;
const DANGER_PILL_CLASS = `inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-dash-line-strong bg-dash-surface px-5 font-k-display text-sm font-semibold tracking-[-0.01em] text-tint-red-fg transition-colors hover:border-current ${FOCUS_RING_CLASS}`;

interface CalendarEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Se llama tras crear o borrar, para refrescar el calendario. */
  onChanged: () => void;
  /** Con evento: modo detalle (con borrar). Sin evento: formulario de creación. */
  event?: NativeCalendarEvent | null;
  /** `YYYY-MM-DD` a precargar en la creación (día seleccionado en el calendario). */
  defaultDateKey?: string | null;
}

function todayKey(): string {
  return localDateKey(new Date().toISOString());
}

/** Los eventos de día completo guardan su fecha en UTC (00:00Z). */
function utcDay(iso: string): string {
  return iso.slice(0, 10);
}

export default function CalendarEventModal({
  isOpen,
  onClose,
  onChanged,
  event,
  defaultDateKey,
}: CalendarEventModalProps) {
  if (!isOpen) return null;
  // Remontar el formulario en cada apertura resetea su estado sin efectos.
  return (
    <ModalPortal>
      <AnimatePresence>
        <ModalBody
          key={event?.id ?? `new-${defaultDateKey ?? ""}`}
          onClose={onClose}
          onChanged={onChanged}
          event={event ?? null}
          defaultDateKey={defaultDateKey ?? null}
        />
      </AnimatePresence>
    </ModalPortal>
  );
}

function ModalBody({
  onClose,
  onChanged,
  event,
  defaultDateKey,
}: {
  onClose: () => void;
  onChanged: () => void;
  event: NativeCalendarEvent | null;
  defaultDateKey: string | null;
}) {
  const [createEvent, { loading: creating }] = useMutation<unknown, CreateTechCalendarEventVariables>(
    CREATE_TECH_CALENDAR_EVENT_MUTATION,
  );
  const [deleteEvent, { loading: deleting }] = useMutation(DELETE_TECH_CALENDAR_EVENT_MUTATION);

  const initialDay = defaultDateKey ?? todayKey();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [allDay, setAllDay] = useState(false);
  const [start, setStart] = useState(`${initialDay}T09:00`);
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Calendarios de Google que pueden recibir el evento: los visibles de cuentas activas.
  // Todos vienen marcados; el usuario desmarca los que no quiere.
  const { accounts } = useGoogleCalendarAccounts({ skip: !!event });
  const [unchecked, setUnchecked] = useState<Set<string>>(new Set());
  const targetGroups = accounts
    .filter((a) => a.isActive)
    .map((a) => ({ account: a, calendars: a.calendars.filter((c) => c.isSelected) }))
    .filter((g) => g.calendars.length > 0);
  const targetIds = targetGroups
    .flatMap((g) => g.calendars.map((c) => c.id))
    .filter((id) => !unchecked.has(id));

  const toggleTarget = (id: string) =>
    setUnchecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const startDate = start.slice(0, 10);
  const endDate = end.slice(0, 10);

  const handleAllDayChange = (checked: boolean) => {
    setAllDay(checked);
    // Al cambiar de modo se conservan las fechas y se ajusta el formato del valor.
    setStart(checked ? startDate : `${startDate}T09:00`);
    setEnd(checked ? endDate : "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) return setError("Escribe un título para el evento.");
    if (!start) return setError("Elige la fecha de inicio.");
    if (end && end < start) return setError("El fin no puede ser anterior al inicio.");

    const startAt = allDay ? `${startDate}T00:00:00.000Z` : new Date(start).toISOString();
    const endAt = end
      ? allDay
        ? `${endDate}T00:00:00.000Z`
        : new Date(end).toISOString()
      : null;

    try {
      await createEvent({
        variables: {
          data: {
            title: title.trim(),
            description: description.trim() || null,
            location: location.trim() || null,
            startAt,
            endAt,
            allDay,
            sourceType: "native",
            ...(targetIds.length > 0
              ? { googleTargets: { connect: targetIds.map((id) => ({ id })) } }
              : {}),
          },
        },
      });
      sileo.success({ title: "Evento creado" });
      onChanged();
      onClose();
    } catch (err) {
      setError(friendlyErrorText(err, "No se pudo crear el evento."));
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    try {
      await deleteEvent({ variables: { id: event.id } });
      sileo.success({ title: "Evento eliminado" });
      onChanged();
      onClose();
    } catch (err) {
      sileo.error({ title: friendlyErrorText(err, "No se pudo eliminar el evento.") });
    }
  };

  const whenLabel = event
    ? event.allDay
      ? new Date(`${utcDay(event.startAt)}T12:00:00`).toLocaleDateString("es-MX", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })
      : `${new Date(event.startAt).toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" })}${
          event.endAt
            ? ` – ${new Date(event.endAt).toLocaleTimeString("es-MX", { timeStyle: "short" })}`
            : ""
        }`
    : "";

  return (
    <>
      <motion.div data-body-scroll-lock
        key="calendar-event-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={cn("fixed inset-0 z-[100]", MODAL_BACKDROP_CLASS)}
        onClick={onClose}
      />
      <motion.div
        key="calendar-event-content"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center p-4"
      >
        <div
          className={cn(MODAL_PANEL_CLASS, "max-h-[90vh] max-w-md")}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={MODAL_HEADER_CLASS}>
            <h4 className={MODAL_TITLE_CLASS}>
              {event ? "Detalle del evento" : "Nuevo evento"}
            </h4>
            <button
              type="button"
              onClick={onClose}
              className={MODAL_CLOSE_CLASS}
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>

          {event ? (
            <div className="space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
              <div>
                {/* Color layer: same violet chip as the Kadesh events in the calendar. */}
                <span
                  className={cn(
                    "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    TONE_TILE_CLASS[EVENT_TONES.native],
                  )}
                >
                  {EVENT_LABELS.native}
                </span>
                <p className="mt-2 font-k-display text-lg font-semibold leading-snug tracking-[-0.01em] text-dash-ink">
                  {event.title}
                </p>
                <p className="mt-1 text-sm text-dash-muted first-letter:uppercase">
                  {whenLabel}
                </p>
              </div>
              {event.location ? (
                <p className="flex items-center gap-1.5 text-sm text-dash-ink">
                  <HugeiconsIcon icon={Location01Icon} size={16} className="shrink-0 text-dash-muted" aria-hidden />
                  {event.location}
                </p>
              ) : null}
              {event.description ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-dash-ink">
                  {event.description}
                </p>
              ) : null}
              <p className="text-xs text-dash-muted">
                {event.googleLinks.length > 0
                  ? `Enviado a ${event.googleLinks.filter((l) => l.lastPushStatus === "success").length} de ${event.googleLinks.length} calendarios de Google.`
                  : "No se envió a Google (no hay calendarios seleccionados)."}
              </p>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className={DANGER_PILL_CLASS}
              >
                <HugeiconsIcon icon={Delete02Icon} size={16} aria-hidden />
                Eliminar evento
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
              <div>
                <label className={LABEL_CLASS} htmlFor="calendar-event-title">
                  Título
                </label>
                <input
                  id="calendar-event-title"
                  className={INPUT_CLASS}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Reunión con cliente"
                  autoFocus
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-dash-ink">
                <input
                  type="checkbox"
                  checked={allDay}
                  onChange={(e) => handleAllDayChange(e.target.checked)}
                  className="size-4 accent-dash-ink"
                />
                Todo el día
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="calendar-event-start">
                    Inicio
                  </label>
                  <input
                    id="calendar-event-start"
                    className={INPUT_CLASS}
                    type={allDay ? "date" : "datetime-local"}
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="calendar-event-end">
                    Fin (opcional)
                  </label>
                  <input
                    id="calendar-event-end"
                    className={INPUT_CLASS}
                    type={allDay ? "date" : "datetime-local"}
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </div>
              </div>
              {!allDay ? (
                <p className="-mt-2 text-xs text-dash-muted">Sin fin, el evento dura 1 hora.</p>
              ) : null}

              <div>
                <label className={LABEL_CLASS} htmlFor="calendar-event-location">
                  Lugar (opcional)
                </label>
                <input
                  id="calendar-event-location"
                  className={INPUT_CLASS}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="calendar-event-description">
                  Descripción (opcional)
                </label>
                <textarea
                  id="calendar-event-description"
                  className={`${INPUT_CLASS} min-h-[80px]`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <fieldset className="rounded-2xl border border-dash-line p-3.5">
                <legend className={cn(META_CLASS, "px-1")}>
                  Enviar a Google Calendar
                </legend>
                {targetGroups.length === 0 ? (
                  <p className="text-xs text-dash-muted">
                    No tienes calendarios de Google visibles. El evento se guardará solo en Kadesh.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {targetGroups.map(({ account, calendars }) => (
                      <div key={account.id}>
                        <p className="mb-1.5 truncate text-[11px] text-dash-muted">
                          {accountDisplayLabel(account)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {calendars.map((calendar) => {
                            const on = !unchecked.has(calendar.id);
                            const color = calendar.colorHex ?? "#039be5";
                            return (
                              <label
                                key={calendar.id}
                                className={cn(
                                  "inline-flex h-8 max-w-full cursor-pointer select-none items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#a8561f] dark:has-[:focus-visible]:outline-[#ffa366]",
                                  on
                                    ? "border-dash-ink bg-dash-ink text-dash-on-ink"
                                    : "border-dash-line-strong bg-dash-surface text-dash-muted hover:border-dash-ink",
                                )}
                              >
                                <input
                                  type="checkbox"
                                  checked={on}
                                  onChange={() => toggleTarget(calendar.id)}
                                  className="sr-only"
                                />
                                <span
                                  aria-hidden
                                  className="size-2.5 shrink-0 rounded-full border-2"
                                  style={{ borderColor: color, backgroundColor: on ? color : "transparent" }}
                                />
                                <span className="truncate">{calendarDisplayName(account, calendar)}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </fieldset>

              {error ? <p className="rounded-xl bg-tint-red px-3 py-2 text-sm text-tint-red-fg">{error}</p> : null}

              <button
                type="submit"
                disabled={creating}
                className={cn(MODAL_PRIMARY_CLASS, "w-full")}
              >
                {creating ? "Guardando…" : "Crear evento"}
              </button>

            </form>
          )}
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        isLoading={deleting}
        stackedOverModal
        title="Eliminar evento"
        message="También se borrará de los calendarios de Google a los que se envió."
        confirmText="Eliminar"
      />
    </>
  );
}
