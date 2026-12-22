"use client";

import { useState, useMemo, useEffect, type ReactNode } from "react";
import { EVENT_COLORS, EVENT_TONES } from "kadesh/constants/constans";
import TaskDetailModal from "kadesh/components/profile/sales/detail_lead/TaskDetailModal";
import ActivityDetailModal from "kadesh/components/profile/sales/detail_lead/ActivityDetailModal";
import ProposalDetailModal from "kadesh/components/profile/sales/detail_lead/ProposalDetailModal";
import FollowUpDetailModal from "kadesh/components/profile/sales/detail_lead/FollowUpDetailModal";
import { cn } from "kadesh/utils/cn";
import {
  TONE_FILL_CLASS,
  TONE_TILE_CLASS,
  ToneIcon,
  initialsOf,
  personTone,
} from "kadesh/components/app-shell";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import GoogleCalendarLogo from "./google-calendar/GoogleCalendarLogo";
import { FOCUS_RING_CLASS, GHOST_PILL_CLASS, META_CLASS } from "./clientesStyles";

/** Brand v2 month arrows, only for the compact variant (lead detail). */
const COMPACT_NAV_BUTTON_CLASS = `grid size-8 place-items-center rounded-full border border-dash-line-strong bg-dash-surface text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Brand v2 month arrows of the full calendar (Mi Calendario): round, bordered, 36px. */
const FULL_NAV_BUTTON_CLASS = `grid size-9 place-items-center rounded-full border border-dash-line-strong bg-dash-surface text-dash-ink transition-colors hover:border-dash-ink ${FOCUS_RING_CLASS}`;

/** Side panel of the full calendar (selected day / upcoming). */
const FULL_SIDE_PANEL_CLASS =
  "w-full shrink-0 flex flex-col overflow-hidden rounded-2xl border border-dash-line bg-dash-surface-2 lg:w-[360px] xl:w-[400px]";

/** Max chips per day cell before "+N" (full variant, from `sm`). */
const MAX_CELL_CHIPS = 3;

const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/** Tipos con modal de detalle propio (registros del CRM). */
type CrmEventType = "activity" | "proposal" | "followup" | "task";

export type CalendarEvent = {
  id: string;
  recordId: string;
  /**
   * `activity`/`proposal`/`followup` vienen del CRM; `native` es un evento creado a mano en
   * Kadesh; `google` vive solo en un calendario de Google conectado.
   */
  type: CrmEventType | "native" | "google";
  typeLabel: string;
  dateKey: string;
  timeLabel: string | null;
  businessName: string;
  sellerName: string;
  /** Optional user id of the seller/creator: stable person tone for the initials (full variant). */
  sellerId?: string | null;
  extra?: string;
  /** Solo `google`: enlace al evento en Google Calendar. */
  href?: string | null;
  /** Solo `google`: color hex del calendario en Google (`#rrggbb`). */
  color?: string | null;
};

const LEGEND: { type: CalendarEvent["type"]; label: string; title: string }[] = [
  { type: "activity", label: "Actividades", title: "Actividad" },
  { type: "proposal", label: "Propuestas", title: "Propuesta" },
  { type: "followup", label: "Seguimientos", title: "Seguimiento" },
  { type: "task", label: "Tareas", title: "Tarea" },
  { type: "native", label: "Eventos", title: "Evento" },
];

/** Sort by time label; all-day (no time) last. Returns a new array. */
function sortByTime(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    if (a.timeLabel && b.timeLabel) return a.timeLabel.localeCompare(b.timeLabel);
    if (a.timeLabel) return -1;
    if (b.timeLabel) return 1;
    return 0;
  });
}

/**
 * Color layer (full variant): tinted type chip. Kadesh types use `EVENT_TONES`; Google events
 * use the gray tint plus a dot in their Google calendar color, so they stay distinguishable.
 */
function EventTypeChip({ event }: { event: CalendarEvent }) {
  const isGoogle = event.type === "google";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
        TONE_TILE_CLASS[EVENT_TONES[event.type]],
      )}
    >
      {isGoogle ? (
        <span
          aria-hidden
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: event.color ?? "#039be5" }}
        />
      ) : null}
      {event.typeLabel}
    </span>
  );
}

/** Brand v2 list item for the full calendar's side panel. */
function FullEventListItem({
  event,
  onOpen,
}: {
  event: CalendarEvent;
  onOpen: (event: CalendarEvent) => void;
}) {
  const hasSeller = event.sellerName && event.sellerName !== "—";
  return (
    <li
      role="button"
      tabIndex={0}
      onClick={() => onOpen(event)}
      onKeyDown={(ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          onOpen(event);
        }
      }}
      className={cn(
        "flex cursor-pointer flex-col gap-1.5 rounded-xl border border-dash-line bg-dash-surface p-3 transition-colors hover:border-dash-ink",
        FOCUS_RING_CLASS,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <EventTypeChip event={event} />
        {event.timeLabel ? (
          <span className="font-k-mono text-[11px] tabular-nums text-dash-muted">
            {event.timeLabel}
          </span>
        ) : null}
        {event.extra ? (
          <span className="min-w-0 truncate text-xs text-dash-muted">{event.extra}</span>
        ) : null}
      </div>
      <span className="block text-sm font-medium text-dash-ink">{event.businessName}</span>
      {hasSeller ? (
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-dash-muted">
          {event.type === "google" ? (
            <GoogleCalendarLogo className="size-4 shrink-0" />
          ) : (
            <span
              aria-hidden
              className={cn(
                "inline-grid size-5 shrink-0 place-items-center rounded-full font-k-display text-[9px] font-bold",
                TONE_TILE_CLASS[personTone(event.sellerId || event.sellerName)],
              )}
            >
              {initialsOf(event.sellerName)}
            </span>
          )}
          <span className="truncate">{event.sellerName}</span>
        </span>
      ) : null}
    </li>
  );
}

function EventListItem({
  event,
  onOpen,
  hideSeller,
}: {
  event: CalendarEvent;
  onOpen: (event: CalendarEvent) => void;
  hideSeller?: boolean;
}) {
  return (
    <li
      role="button"
      tabIndex={0}
      onClick={() => onOpen(event)}
      onKeyDown={(ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          onOpen(event);
        }
      }}
      style={event.color ? { borderLeft: `4px solid ${event.color}` } : undefined}
      className="flex flex-col gap-1 p-3 rounded-lg bg-dash-surface border border-dash-line cursor-pointer hover:border-orange-500/50 hover:ring-1 hover:ring-orange-500/30 transition-colors"
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span
          style={event.color ? { backgroundColor: event.color } : undefined}
          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium text-white ${
            event.color ? "" : EVENT_COLORS[event.type]
          }`}
        >
          {event.typeLabel}
        </span>
        {event.timeLabel ? (
          <span className="text-xs text-dash-muted tabular-nums font-medium">
            {event.timeLabel}
          </span>
        ) : null}
        {event.extra ? (
          <span className="text-xs text-dash-muted">
            {event.extra}
          </span>
        ) : null}
      </div>
      <span className="text-sm font-medium text-dash-ink block">
        {event.businessName}
      </span>
      {hideSeller ? null : (
        <span className="text-xs text-dash-muted">
          {event.sellerName}
        </span>
      )}
    </li>
  );
}

export interface SalesCalendarViewProps {
  /** Mapa de fecha (YYYY-MM-DD) a eventos del día. */
  eventsByDate: Map<string, CalendarEvent[]>;
  /** Título del encabezado del calendario. */
  title?: string;
  /** Clases adicionales para el contenedor (ej. mt-8). */
  className?: string;
  /** `compact` para la ficha del cliente; `full` para el calendario del panel. */
  variant?: "full" | "compact";
  /** Se llama con el mes visible (día 1) al montar y cada vez que cambia. */
  onVisibleMonthChange?: (month: Date) => void;
  /** Clic en un evento `native` o `google` (los del CRM abren su propio modal). */
  onOpenExternalEvent?: (event: CalendarEvent) => void;
  /** Oculta la leyenda de colores cuando otro control (capas) ya cumple ese papel. */
  hideLegend?: boolean;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function SalesCalendarView({
  eventsByDate,
  title = "Calendario",
  className = "",
  variant = "full",
  onVisibleMonthChange,
  onOpenExternalEvent,
  hideLegend = false,
}: SalesCalendarViewProps) {
  const isCompact = variant === "compact";
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(() =>
    isCompact ? todayKey() : null
  );
  const [openedEvent, setOpenedEvent] = useState<{
    type: CrmEventType;
    recordId: string;
  } | null>(null);

  useEffect(() => {
    onVisibleMonthChange?.(currentMonth);
  }, [currentMonth, onVisibleMonthChange]);

  const handleOpen = (item: CalendarEvent) => {
    if (item.type === "native" || item.type === "google") {
      if (onOpenExternalEvent) onOpenExternalEvent(item);
      else if (item.href) window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    setOpenedEvent({ type: item.type, recordId: item.recordId });
  };

  const calendarGrid = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startWeekday = first.getDay();
    const daysInMonth = last.getDate();
    const cells: { dateKey: string | null; day: number | null }[] = [];
    const pad = startWeekday;
    for (let i = 0; i < pad; i++) cells.push({ dateKey: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ dateKey, day: d });
    }
    const remainder = (7 - (cells.length % 7)) % 7;
    for (let i = 0; i < remainder; i++) cells.push({ dateKey: null, day: null });
    return cells;
  }, [currentMonth]);

  const prevMonth = () => {
    setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
    if (!isCompact) setSelectedDateKey(null);
  };
  const nextMonth = () => {
    setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
    if (!isCompact) setSelectedDateKey(null);
  };

  const goToToday = () => {
    const d = new Date();
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDateKey(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    );
  };

  const selectedEvents = selectedDateKey
    ? (eventsByDate.get(selectedDateKey) ?? []).sort((a, b) => {
        if (a.timeLabel && b.timeLabel) return a.timeLabel.localeCompare(b.timeLabel);
        if (a.timeLabel) return -1;
        if (b.timeLabel) return 1;
        return 0;
      })
    : [];

  // Un punto por tipo; los de Google se distinguen por el color de su calendario.
  const dotsFor = (dateKey: string) => {
    const dots = new Map<string, { key: string; className?: string; toneClass?: string; color?: string; title: string }>();
    (eventsByDate.get(dateKey) ?? []).forEach((e) => {
      const key = e.color ? `color-${e.color}` : e.type;
      if (dots.has(key)) return;
      dots.set(key, {
        key,
        className: e.color ? undefined : EVENT_COLORS[e.type],
        toneClass: e.color ? undefined : TONE_FILL_CLASS[EVENT_TONES[e.type]],
        color: e.color ?? undefined,
        title: e.type === "google" ? (e.extra ?? "Google") : e.typeLabel,
      });
    });
    return [...dots.values()].slice(0, 6);
  };

  // En la ficha compacta, "Eventos" solo sale en la leyenda si hay eventos nativos.
  const legendItems = useMemo(() => {
    if (!isCompact) return LEGEND;
    const hasNative = [...eventsByDate.values()].some((list) => list.some((e) => e.type === "native"));
    return LEGEND.filter((item) => item.type !== "native" || hasNative);
  }, [eventsByDate, isCompact]);

  const todayDateKey = todayKey();

  const upcomingEvents = useMemo(() => {
    const all: CalendarEvent[] = [];
    eventsByDate.forEach((list) => {
      all.push(...list);
    });
    return all
      .filter((e) => e.dateKey >= todayDateKey)
      .sort((a, b) => {
        if (a.dateKey !== b.dateKey) return a.dateKey.localeCompare(b.dateKey);
        return (a.timeLabel ?? "").localeCompare(b.timeLabel ?? "");
      })
      .slice(0, 8);
  }, [eventsByDate, todayDateKey]);

  const detailModals = (
    <>
        <ActivityDetailModal
          activityId={openedEvent?.type === "activity" ? openedEvent.recordId : null}
          isOpen={openedEvent !== null && openedEvent.type === "activity"}
          onClose={() => setOpenedEvent(null)}
        />
        <ProposalDetailModal
          proposalId={openedEvent?.type === "proposal" ? openedEvent.recordId : null}
          isOpen={openedEvent !== null && openedEvent.type === "proposal"}
          onClose={() => setOpenedEvent(null)}
        />
        <TaskDetailModal
          taskId={openedEvent?.type === "task" ? openedEvent.recordId : null}
          isOpen={openedEvent !== null && openedEvent.type === "task"}
          onClose={() => setOpenedEvent(null)}
        />
        <FollowUpDetailModal
          taskId={openedEvent?.type === "followup" ? openedEvent.recordId : null}
          isOpen={openedEvent !== null && openedEvent.type === "followup"}
          onClose={() => setOpenedEvent(null)}
        />
    </>
  );

  if (!isCompact) {
    const monthLabel = `${MONTHS[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;
    const renderSidePanel = (heading: ReactNode, events: CalendarEvent[], emptyText: string, onClose?: () => void) => (
      <div className={FULL_SIDE_PANEL_CLASS}>
        <div className="flex items-center justify-between gap-3 border-b border-dash-line px-4 py-3">
          <h3 className="font-k-display text-[0.95rem] font-semibold tracking-[-0.01em] text-dash-ink first-letter:uppercase">
            {heading}
          </h3>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className={cn(GHOST_PILL_CLASS, "h-8 px-3.5 text-xs")}
              aria-label="Cerrar"
            >
              Cerrar
            </button>
          ) : null}
        </div>
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {events.length === 0 ? (
            <p className="text-sm text-dash-muted">{emptyText}</p>
          ) : (
            <ul className="space-y-2">
              {events.map((e) => (
                <FullEventListItem key={e.id} event={e} onOpen={handleOpen} />
              ))}
            </ul>
          )}
        </div>
      </div>
    );

    return (
      <section
        className={cn(
          "w-full overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface",
          className,
        )}
      >
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 px-4 pt-4 sm:px-5 sm:pt-5">
          <div className="min-w-0">
            <h2 className={META_CLASS}>{title}</h2>
            <p className="mt-1 font-k-display text-[1.6rem] leading-none font-bold tracking-[-0.025em] text-dash-ink sm:text-[1.85rem]">
              {monthLabel}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={prevMonth} className={FULL_NAV_BUTTON_CLASS} aria-label="Mes anterior">
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={1.8} />
            </button>
            <button type="button" onClick={nextMonth} className={FULL_NAV_BUTTON_CLASS} aria-label="Mes siguiente">
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className={cn(GHOST_PILL_CLASS, "h-9 px-4 text-sm")}
              aria-label="Ir a hoy"
            >
              Hoy
            </button>
          </div>
          {hideLegend ? null : (
            <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dash-muted">
              {legendItems.map((item) => (
                <span key={item.type} className="flex items-center gap-1.5">
                  <span className={cn("size-2.5 rounded-full", TONE_FILL_CLASS[EVENT_TONES[item.type]])} />
                  {item.label}
                </span>
              ))}
            </div>
          )}
          {!selectedDateKey ? (
            <p className="w-full text-xs text-dash-faint">Toca un día para ver sus eventos</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 p-3 sm:p-5 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-dash-line bg-dash-line">
              {WEEKDAYS.map((w) => (
                <div key={w} className={cn(META_CLASS, "bg-dash-surface-2 px-1 py-2 text-center sm:px-2 sm:text-left")}>
                  {w}
                </div>
              ))}
              {calendarGrid.map((cell, i) => {
                if (!cell.dateKey || cell.day == null) {
                  return <div key={i} aria-hidden className="min-h-[64px] bg-dash-surface-2 sm:min-h-[112px] lg:min-h-[124px]" />;
                }
                const dayEvents = sortByTime(eventsByDate.get(cell.dateKey) ?? []);
                const isToday = cell.dateKey === todayDateKey;
                const isSelected = selectedDateKey === cell.dateKey;
                const chips = dayEvents.slice(0, MAX_CELL_CHIPS);
                const more = dayEvents.length - chips.length;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.dateKey)}
                    aria-pressed={isSelected}
                    aria-label={`${cell.day} de ${monthLabel}${dayEvents.length ? `, ${dayEvents.length} eventos` : ""}`}
                    className={cn(
                      "flex min-h-[64px] min-w-0 flex-col items-center gap-1 bg-dash-surface p-1 text-left transition-colors hover:bg-dash-hover sm:min-h-[112px] sm:items-stretch sm:p-1.5 lg:min-h-[124px]",
                      isSelected ? "ring-2 ring-inset ring-dash-ink" : "",
                      FOCUS_RING_CLASS,
                    )}
                  >
                    <span
                      className={cn(
                        "inline-grid size-7 shrink-0 place-items-center rounded-full font-k-display text-[0.85rem] font-semibold tabular-nums sm:ml-0.5",
                        isToday ? "bg-dash-ink text-dash-on-ink" : "text-dash-ink",
                      )}
                    >
                      {cell.day}
                    </span>
                    {/* Phone: one dot per event type. From sm: tinted chips. */}
                    {dayEvents.length > 0 ? (
                      <span className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                        {dotsFor(cell.dateKey).map((dot) => (
                          <span
                            key={dot.key}
                            style={dot.color ? { backgroundColor: dot.color } : undefined}
                            className={cn("size-1.5 rounded-full", dot.toneClass ?? "")}
                            title={dot.title}
                          />
                        ))}
                      </span>
                    ) : null}
                    <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                      {chips.map((e) => (
                        <span
                          key={e.id}
                          title={`${e.typeLabel} · ${e.businessName}`}
                          className={cn(
                            "flex min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-tight font-medium",
                            TONE_TILE_CLASS[EVENT_TONES[e.type]],
                          )}
                        >
                          {e.type === "google" ? (
                            <span
                              aria-hidden
                              className="size-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: e.color ?? "#039be5" }}
                            />
                          ) : null}
                          <span className="truncate">{e.businessName}</span>
                        </span>
                      ))}
                      {more > 0 ? (
                        <span className="px-1.5 font-k-mono text-[10px] text-dash-muted">+{more} más</span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedDateKey
            ? renderSidePanel(
                new Date(selectedDateKey + "T12:00:00").toLocaleDateString("es-MX", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }),
                selectedEvents,
                "Sin eventos este día.",
                () => setSelectedDateKey(null),
              )
            : upcomingEvents.length > 0
              ? renderSidePanel("Próximos", upcomingEvents, "No hay actividades, propuestas ni seguimientos próximos.")
              : null}
        </div>

        {detailModals}
      </section>
    );
  }

  return (
    <section
      className={`w-full border border-dash-line bg-dash-surface overflow-hidden ${
        isCompact ? "rounded-[20px]" : "rounded-xl min-h-[calc(100vh-12rem)]"
      } ${className}`.trim()}
    >
      <div
        className={
          isCompact
            ? "flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-4 sm:px-5"
            : "px-4 py-3 border-b border-dash-line bg-dash-surface-2 flex flex-wrap items-center justify-between gap-4"
        }
      >
        <div>
          <h2
            className={
              isCompact
                ? cn(META_CLASS, "flex items-center gap-2")
                : "text-sm font-semibold uppercase tracking-wide text-dash-muted"
            }
          >
            {/* Color layer (compact = lead detail only): calendar tone, red as in the sidebar. */}
            {isCompact ? <ToneIcon icon={Calendar03Icon} tone="red" size="card" /> : null}
            {title}
          </h2>
          {!isCompact && !selectedDateKey ? (
            <p className="mt-0.5 text-xs font-normal normal-case tracking-normal text-dash-faint">
              Toca un día para ver sus eventos
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            className={isCompact ? COMPACT_NAV_BUTTON_CLASS : "p-2 rounded-lg border border-dash-line bg-white dark:bg-[#2a2a2a] text-dash-ink hover:bg-[#f0f0f0] dark:hover:bg-[#333] transition-colors"}
            aria-label="Mes anterior"
          >
            ‹
          </button>
          <span
            className={
              isCompact
                ? "min-w-[9.5rem] text-center font-k-display font-semibold tracking-[-0.01em] text-dash-ink"
                : "min-w-[180px] text-center font-semibold text-dash-ink"
            }
          >
            {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            className={isCompact ? COMPACT_NAV_BUTTON_CLASS : "p-2 rounded-lg border border-dash-line bg-white dark:bg-[#2a2a2a] text-dash-ink hover:bg-[#f0f0f0] dark:hover:bg-[#333] transition-colors"}
            aria-label="Mes siguiente"
          >
            ›
          </button>
          <button
            type="button"
            onClick={goToToday}
            className={
              isCompact
                ? cn(GHOST_PILL_CLASS, "h-8 px-3.5 text-xs")
                : "px-3 py-2 rounded-lg border border-orange-500/50 dark:border-orange-400/50 bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-medium text-sm hover:bg-orange-500/20 dark:hover:bg-orange-500/30 transition-colors"
            }
            aria-label="Ir a hoy"
          >
            Hoy
          </button>
        </div>
        {hideLegend ? null : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dash-muted">
          {legendItems.map((item) => (
            <span key={item.type} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded-full ${EVENT_COLORS[item.type]}`} />
              {item.label}
            </span>
          ))}
        </div>
        )}
      </div>

      <div className={`p-4 flex flex-col lg:flex-row gap-4 ${isCompact ? "" : "min-h-[500px]"}`}>
        <div className="flex-1 min-w-0">
          <div
            className={
              isCompact
                ? "grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-dash-line bg-dash-line"
                : "grid grid-cols-7 gap-px bg-dash-surface-3 rounded-lg overflow-hidden"
            }
          >
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className={
                  isCompact
                    ? cn(META_CLASS, "bg-dash-surface-2 px-1 py-2 text-center")
                    : "bg-dash-surface-2 px-2 py-2 text-center text-xs font-semibold text-dash-muted"
                }
              >
                {w}
              </div>
            ))}
            {calendarGrid.map((cell, i) => (
              <button
                key={i}
                type="button"
                onClick={() => cell.dateKey && setSelectedDateKey(cell.dateKey)}
                className={`${
                  isCompact
                    ? "min-h-[48px] sm:min-h-[56px]"
                    : "min-h-[90px] sm:min-h-[120px] md:min-h-[140px]"
                } flex flex-col items-center justify-start p-1 sm:p-2 text-left bg-dash-surface hover:bg-dash-hover transition-colors ${
                  cell.dateKey != null && selectedDateKey === cell.dateKey
                    ? isCompact
                      ? "ring-2 ring-dash-ink ring-inset"
                      : "ring-2 ring-orange-500 ring-inset"
                    : ""
                } ${!cell.dateKey ? "opacity-50 pointer-events-none" : ""}`}
              >
                {cell.day != null && (
                  <>
                    <span
                      className={`text-sm font-medium ${
                        cell.dateKey === todayDateKey
                          ? isCompact
                            ? "font-semibold text-[#b55e22] dark:text-[#ffa366]"
                            : "text-orange-500 dark:text-orange-400"
                          : "text-dash-ink"
                      }`}
                    >
                      {cell.day}
                    </span>
                    {cell.dateKey && (
                      <div className="flex flex-wrap gap-0.5 justify-center mt-1">
                        {dotsFor(cell.dateKey).map((dot) => (
                          <span
                            key={dot.key}
                            style={dot.color ? { backgroundColor: dot.color } : undefined}
                            className={`w-2.5 h-2.5 rounded-full ${dot.className ?? ""}`}
                            title={dot.title}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </button>
            ))}
          </div>
        </div>

        {selectedDateKey ? (
          <div className={`w-full shrink-0 flex flex-col border border-dash-line bg-dash-surface-2 overflow-hidden ${
            isCompact ? "rounded-xl lg:w-[300px] xl:w-[320px] max-h-[420px]" : "rounded-lg lg:w-[380px] xl:w-[420px]"
          }`}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-dash-line bg-dash-surface-2">
              <h3 className="text-sm font-semibold text-dash-ink capitalize">
                {new Date(selectedDateKey + "T12:00:00").toLocaleDateString("es-MX", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              {isCompact ? null : (
                <button
                  type="button"
                  onClick={() => setSelectedDateKey(null)}
                  className="p-1.5 rounded-lg text-dash-muted hover:text-dash-ink dark:hover:text-[#ffffff] hover:bg-[#e5e5e5] dark:hover:bg-[#333] transition-colors"
                  aria-label="Cerrar"
                >
                  Cerrar
                </button>
              )}
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {selectedEvents.length === 0 ? (
                <p className="text-sm text-dash-muted">
                  Sin eventos este día.
                </p>
              ) : (
                <ul className="space-y-2">
                  {selectedEvents.map((e) => (
                    <EventListItem
                      key={e.id}
                      event={e}
                      hideSeller={isCompact}
                      onOpen={handleOpen}
                    />
                  ))}
                </ul>
              )}
              {isCompact && upcomingEvents.filter((e) => e.dateKey !== selectedDateKey).length > 0 ? (
                <div>
                  <p className={cn(META_CLASS, "mb-2")}>
                    Próximos
                  </p>
                  <ul className="space-y-2">
                    {upcomingEvents
                      .filter((e) => e.dateKey !== selectedDateKey)
                      .map((e) => (
                      <EventListItem
                        key={`up-${e.id}`}
                        event={e}
                        hideSeller
                        onOpen={handleOpen}
                      />
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        ) : upcomingEvents.length > 0 || isCompact ? (
          <div className={`w-full shrink-0 flex flex-col border border-dash-line bg-dash-surface-2 overflow-hidden ${
            isCompact ? "rounded-xl lg:w-[300px] xl:w-[320px] max-h-[420px]" : "rounded-lg lg:w-[380px] xl:w-[420px]"
          }`}>
            <div className="px-4 py-3 border-b border-dash-line bg-dash-surface-2">
              <h3 className="text-sm font-semibold text-dash-ink">
                Próximos
              </h3>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
              {upcomingEvents.length === 0 ? (
                <p className="text-sm text-dash-muted">
                  No hay actividades, propuestas ni seguimientos próximos.
                </p>
              ) : (
                <ul className="space-y-2">
                  {upcomingEvents.map((e) => (
                    <EventListItem
                      key={`up-${e.id}`}
                      event={e}
                      hideSeller={isCompact}
                      onOpen={handleOpen}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {detailModals}
    </section>
  );
}
