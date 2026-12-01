"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useApolloClient, useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Attachment01Icon,
  FileAttachmentIcon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import DeliveryTicks from "./DeliveryTicks";
import WhatsAppText from "./WhatsAppText";
import { dayKey, formatChatTime, formatDaySeparator } from "./chatFormat";
import { skipPollWhenHidden, useOnPageVisible } from "kadesh/utils/pageVisibility";
import {
  BUSINESS_LEAD_WHATSAPP_STATUS_QUERY,
  SEND_WHATSAPP_MEDIA_MESSAGE_MUTATION,
  SEND_WHATSAPP_MESSAGE_MUTATION,
  START_WHATSAPP_CONVERSATION_MUTATION,
  WHATSAPP_MESSAGES_PAGE_SIZE,
  WHATSAPP_MESSAGES_QUERY,
  WHATSAPP_NEWEST_FIRST,
  WHATSAPP_OLDEST_FIRST,
  whatsappConversationWhere,
  type BusinessLeadWhatsappStatusResponse,
  type BusinessLeadWhatsappStatusVariables,
  type SendWhatsAppMediaMessageResponse,
  type SendWhatsAppMediaMessageVariables,
  type SendWhatsAppMessageResponse,
  type SendWhatsAppMessageVariables,
  type StartWhatsAppConversationResponse,
  type StartWhatsAppConversationVariables,
  type WhatsAppMessageItem,
  type WhatsAppMessagesResponse,
  type WhatsAppMessagesVariables,
} from "./queries";
import WhatsAppStartTemplateModal from "./WhatsAppStartTemplateModal";
import { friendlyErrorText } from "kadesh/utils/errorText";

/** Mensajes nuevos: solo con la pestaña visible; al volver a ella se piden de inmediato. Eran 5 s. */
const POLL_INTERVAL_MS = 10_000;
const NEAR_EDGE_PX = 120;
/**
 * Ventana de 24 h y plantilla: red de seguridad cada minuto (eran 15 s). No hace falta más seguido
 * porque el estado se vuelve a pedir en cuanto llega un mensaje de la otra persona.
 */
const STATUS_POLL_MS = 60_000;
const MEDIA_ACCEPT = "image/*,.pdf,.doc,.docx,.xls,.xlsx";

/** Con quién es la conversación: un cliente del CRM, alguien del equipo, o un número que aún
 * no es cliente (`id` = últimos 10 dígitos; solo lo ven los admins). */
export type WhatsAppChatTarget = { kind: "lead" | "team" | "phone"; id: string };

export interface WhatsAppChatPanelProps {
  target: WhatsAppChatTarget;
  /** false pausa el polling (p. ej. modal cerrado o tab no visible). */
  active?: boolean;
  className?: string;
}

function templateStatusMessage(templateStatus: string | null): string {
  if (templateStatus === "rejected") {
    return "La plantilla para iniciar conversaciones fue rechazada por Meta. Contacta a soporte de Kadesh.";
  }
  if (templateStatus === "pending") {
    return "Tu plantilla para iniciar conversaciones está pendiente de aprobación de Meta. Vuelve en un rato.";
  }
  if (templateStatus === "approved") {
    return "";
  }
  return "Conecta WhatsApp en \"Configuración\" para poder escribirle primero.";
}

/**
 * Lista de mensajes + composer para un lead. Usado tanto dentro del modal (LeadCrmActions)
 * como embebido en el tab "Chats" del panel de WhatsApp Business.
 *
 * Si el lead nunca ha escrito (o hace más de 24h que no lo hace), WhatsApp no deja mandar texto
 * libre — solo una plantilla aprobada por Meta puede iniciar la conversación (regla de la
 * plataforma). En ese caso se muestra "Iniciar conversación" en vez del composer.
 */
/** Junta lotes de mensajes sin repetir ninguno (por id), en orden cronológico. */
/** Last messages whose ticks the poll keeps re-reading (see `syncNewer`). */
const TICK_WINDOW = 20;

/** Adds unknown messages and refreshes the status of known ones (ticks, «no enviado»). */
function mergeMessages(
  current: WhatsAppMessageItem[],
  incoming: WhatsAppMessageItem[],
  position: "start" | "end",
): WhatsAppMessageItem[] {
  const byId = new Map(incoming.map((m) => [m.id, m]));
  let changed = false;
  const updated = current.map((m) => {
    const next = byId.get(m.id);
    if (!next || (next.status === m.status && next.errorMessage === m.errorMessage)) return m;
    changed = true;
    return { ...m, status: next.status, errorMessage: next.errorMessage };
  });
  const known = new Set(current.map((m) => m.id));
  const fresh = incoming.filter((m) => !known.has(m.id));
  if (fresh.length === 0) return changed ? updated : current;
  return position === "start" ? [...fresh, ...updated] : [...updated, ...fresh];
}

export default function WhatsAppChatPanel({
  target,
  active = true,
  className = "",
}: WhatsAppChatPanelProps) {
  const { kind, id: targetId } = target;
  const leadId = kind === "lead" ? targetId : null;
  const teamMemberId = kind === "team" ? targetId : null;
  const phone = kind === "phone" ? targetId : null;
  const targetVariables = { businessLeadId: leadId, teamMemberId, phone };
  const client = useApolloClient();

  const [draft, setDraft] = useState("");
  const [justStarted, setJustStarted] = useState(false);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const [awayFromBottom, setAwayFromBottom] = useState(false);
  const [unseenCount, setUnseenCount] = useState(0);

  // Los mensajes se traen de a páginas: al abrir, solo los ÚLTIMOS; los anteriores se piden al
  // subir con el scroll. Antes se traían los 200 más viejos y se bajaba con animación hasta el
  // final, así que se veía el arranque de la conversación y no lo reciente.
  const [messages, setMessages] = useState<WhatsAppMessageItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const olderInFlight = useRef(false);
  // Qué hacer con el scroll cuando cambie la lista (se decide justo antes de cambiarla).
  const scrollIntent = useRef<"bottom" | "bottom-smooth" | "keep-position" | null>(null);
  const heightBeforePrepend = useRef(0);

  const fetchMessages = useCallback(
    async (variables: Omit<WhatsAppMessagesVariables, "where">) => {
      const result = await client.query<WhatsAppMessagesResponse, WhatsAppMessagesVariables>({
        query: WHATSAPP_MESSAGES_QUERY,
        variables: { where: whatsappConversationWhere({ kind, id: targetId }), ...variables },
        fetchPolicy: "network-only",
      });
      return [...result.data.techWhatsAppMessages];
    },
    [client, kind, targetId],
  );

  // Primera página: los últimos mensajes, ya posicionados abajo (sin animación).
  useEffect(() => {
    if (!active || !targetId) return;
    let cancelled = false;
    void (async () => {
      try {
        const page = await fetchMessages({
          orderBy: WHATSAPP_NEWEST_FIRST,
          take: WHATSAPP_MESSAGES_PAGE_SIZE,
        });
        if (cancelled) return;
        scrollIntent.current = "bottom";
        setMessages(page.reverse());
        setHasMore(page.length === WHATSAPP_MESSAGES_PAGE_SIZE);
      } catch {
        // sin red: se queda vacío y el polling lo reintenta al siguiente ciclo
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, targetId, fetchMessages]);

  const newestId = messages[messages.length - 1]?.id ?? null;
  // Oldest recent message of ours still waiting for a tick (sent/delivered): the poll starts
  // there instead of after the newest one, so the same single request also brings its new
  // status. Bounded to the last TICK_WINDOW messages.
  const tickCursorId =
    messages
      .slice(-TICK_WINDOW)
      .find(
        (m) =>
          m.direction === "outbound" &&
          m.source !== "imported" &&
          (m.status === "sent" || m.status === "delivered"),
      )?.id ?? null;

  const isNearBottom = () => {
    const el = scrollRef.current;
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_EDGE_PX;
  };

  /** Trae lo que llegó después del último mensaje que tenemos. `forceScroll` = lo mandé yo. */
  const syncNewer = useCallback(
    async (forceScroll: boolean) => {
      try {
        const fresh = newestId
          ? await fetchMessages({
              orderBy: WHATSAPP_OLDEST_FIRST,
              take: 100,
              // From the message waiting for a tick (included), or after the newest one.
              skip: tickCursorId ? 0 : 1,
              cursor: { id: tickCursorId ?? newestId },
            })
          : await fetchMessages({
              orderBy: WHATSAPP_NEWEST_FIRST,
              take: WHATSAPP_MESSAGES_PAGE_SIZE,
            }).then((page) => page.reverse());
        if (fresh.length === 0) return;
        // From a tick cursor the page also brings messages we have: new = after `newestId`.
        const newestIndex = tickCursorId ? fresh.findIndex((m) => m.id === newestId) : -1;
        const hasNew = newestIndex < fresh.length - 1;
        // Solo baja solo si ya estabas abajo (o si lo mandaste tú): si subiste a leer el
        // historial, un mensaje nuevo no te jala de regreso. Un cambio de palomitas no mueve nada.
        if (hasNew) {
          const follow = forceScroll || isNearBottom();
          scrollIntent.current = follow ? "bottom-smooth" : null;
          // Reading history: count what arrived for the «go to latest» button instead of jumping.
          if (!follow) setUnseenCount((n) => n + (fresh.length - (newestIndex + 1)));
        }
        setMessages((prev) => mergeMessages(prev, fresh, "end"));
      } catch {
        // el siguiente ciclo lo reintenta
      }
    },
    [fetchMessages, newestId, tickCursorId],
  );

  useEffect(() => {
    if (!active || !targetId || !loaded) return;
    const timer = setInterval(() => {
      if (!document.hidden) void syncNewer(false);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [active, targetId, loaded, syncNewer]);
  useOnPageVisible(() => void syncNewer(false), {
    enabled: Boolean(active && targetId && loaded),
  });

  /** Trae la página anterior a la más vieja que tenemos, sin mover lo que estás leyendo. */
  const loadOlder = async () => {
    const oldestId = messages[0]?.id;
    if (!oldestId || olderInFlight.current || !hasMore) return;
    olderInFlight.current = true;
    setLoadingOlder(true);
    try {
      const page = await fetchMessages({
        orderBy: WHATSAPP_NEWEST_FIRST,
        take: WHATSAPP_MESSAGES_PAGE_SIZE,
        skip: 1,
        cursor: { id: oldestId },
      });
      heightBeforePrepend.current = scrollRef.current?.scrollHeight ?? 0;
      scrollIntent.current = "keep-position";
      setMessages((prev) => mergeMessages(prev, page.reverse(), "start"));
      setHasMore(page.length === WHATSAPP_MESSAGES_PAGE_SIZE);
    } catch {
      // se puede volver a intentar subiendo otra vez
    } finally {
      olderInFlight.current = false;
      setLoadingOlder(false);
    }
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop < NEAR_EDGE_PX) void loadOlder();
    const away = !isNearBottom();
    setAwayFromBottom(away);
    if (!away) setUnseenCount(0);
  };

  const jumpToLatest = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    setUnseenCount(0);
  };

  /** The composer grows with the text up to ~6 lines, then scrolls (like the phone). */
  const fitComposer = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  useLayoutEffect(() => {
    const el = scrollRef.current;
    const intent = scrollIntent.current;
    scrollIntent.current = null;
    if (!el || !intent) return;
    if (intent === "bottom") {
      el.scrollTop = el.scrollHeight;
    } else if (intent === "bottom-smooth") {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else {
      el.scrollTop += el.scrollHeight - heightBeforePrepend.current;
    }
  }, [messages]);

  const {
    data: statusData,
    loading: statusLoading,
    refetch: refetchStatus,
  } = useQuery<BusinessLeadWhatsappStatusResponse, BusinessLeadWhatsappStatusVariables>(
    BUSINESS_LEAD_WHATSAPP_STATUS_QUERY,
    {
      variables: targetVariables,
      skip: !active || !targetId,
      fetchPolicy: "cache-and-network",
      pollInterval: active ? STATUS_POLL_MS : 0,
      skipPollAttempt: skipPollWhenHidden,
    },
  );

  // Un mensaje entrante abre la ventana de 24 h: se pide el estado en ese momento, sin esperar
  // al sondeo. El primer valor (los mensajes que ya estaban al abrir) no cuenta.
  const lastInboundId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].direction === "inbound") return messages[i].id;
    }
    return null;
  }, [messages]);
  const seenInboundId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!loaded) return;
    const previous = seenInboundId.current;
    seenInboundId.current = lastInboundId;
    if (previous === undefined || previous === lastInboundId || !lastInboundId) return;
    void refetchStatus();
  }, [loaded, lastInboundId, refetchStatus]);
  const status = statusData?.businessLeadWhatsappStatus;
  const canReplyFreely = status?.canReplyFreely ?? false;
  const templateStatus = status?.templateStatus ?? "none";

  const [sendMessage, { loading: sending }] = useMutation<
    SendWhatsAppMessageResponse,
    SendWhatsAppMessageVariables
  >(SEND_WHATSAPP_MESSAGE_MUTATION);

  const [sendMedia, { loading: sendingMedia }] = useMutation<
    SendWhatsAppMediaMessageResponse,
    SendWhatsAppMediaMessageVariables
  >(SEND_WHATSAPP_MEDIA_MESSAGE_MUTATION);

  const [startConversation, { loading: starting }] = useMutation<
    StartWhatsAppConversationResponse,
    StartWhatsAppConversationVariables
  >(START_WHATSAPP_CONVERSATION_MUTATION, {
    refetchQueries: [
      { query: BUSINESS_LEAD_WHATSAPP_STATUS_QUERY, variables: targetVariables },
    ],
  });

  const busy = sending || sendingMedia;

  const handleSend = async () => {
    const body = draft.trim();
    if (!body || busy) return;
    try {
      const result = await sendMessage({ variables: { ...targetVariables, body } });
      const payload = result.data?.sendWhatsAppMessage;
      if (!payload?.success) {
        sileo.error({ title: payload?.message || "No se pudo enviar el mensaje" });
        // aun si falló se guarda como "no enviado": se muestra en el chat
        await syncNewer(true);
        return;
      }
      setDraft("");
      if (composerRef.current) composerRef.current.style.height = "";
      await syncNewer(true);
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo enviar el mensaje"),
      });
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file || busy) return;
    try {
      const result = await sendMedia({
        variables: { ...targetVariables, media: file, caption: draft.trim() || null },
      });
      const payload = result.data?.sendWhatsAppMediaMessage;
      if (!payload?.success) {
        sileo.error({ title: payload?.message || "No se pudo enviar el archivo" });
        await syncNewer(true);
        return;
      }
      setDraft("");
      if (composerRef.current) composerRef.current.style.height = "";
      await syncNewer(true);
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo enviar el archivo"),
      });
    }
  };

  const handleStartConversation = async (template: {
    templateName: string;
    templateLanguage: string;
    templateParams: string[];
  }) => {
    try {
      const result = await startConversation({
        variables: { ...targetVariables, ...template },
      });
      const payload = result.data?.startWhatsAppConversation;
      if (!payload?.success) {
        sileo.error({ title: payload?.message || "No se pudo iniciar la conversación" });
        return false;
      }
      setTemplatePickerOpen(false);
      sileo.success({ title: payload.message || "Conversación iniciada" });
      syncLeadPipeline(payload);
      // El mensaje ya se mandó, pero canReplyFreely sigue en false (mandar una plantilla no
      // abre la ventana libre, solo la respuesta del lead la abre) — sin este flag el botón se
      // ve exactamente igual de clicable y nada avisa que ya se mandó, así que un doble clic
      // (o el lag de hasta 5s del polling de mensajes) puede mandar el saludo dos veces.
      setJustStarted(true);
      setTimeout(() => setJustStarted(false), 8000);
      await Promise.all([refetchStatus(), syncNewer(true)]);
      return true;
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo iniciar la conversación"),
      });
      return false;
    }
  };

  /**
   * The backend moved the lead to «03 - Contactado»: patch the status already in the Apollo
   * cache so the lead detail (and its pipeline select) shows it without fetching the lead again.
   * Only if that row was never loaded (a lead with no status yet) the open lead query refetches.
   */
  const syncLeadPipeline = ({
    statusId,
    pipelineStatus,
    firstContactDate,
  }: {
    statusId: string | null;
    pipelineStatus: string | null;
    firstContactDate: string | null;
  }) => {
    if (!statusId || !pipelineStatus) return;
    const cacheId = client.cache.identify({ __typename: "TechStatusBusinessLead", id: statusId });
    const patched = cacheId
      ? client.cache.modify({
          id: cacheId,
          fields: {
            pipelineStatus: () => pipelineStatus,
            firstContactDate: (current) => firstContactDate ?? current,
          },
        })
      : false;
    if (!patched) void client.refetchQueries({ include: ["TechBusinessLead"] });
  };

  const lastMessage = messages[messages.length - 1];
  const alreadySentFirstMessage =
    !canReplyFreely && (justStarted || lastMessage?.direction === "outbound");

  return (
    <div className={`flex flex-col ${className}`}>
      <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        // Quiet dotted backdrop so bubbles read as objects on a surface, from the panel's own tokens.
        className="flex-1 overflow-y-auto overscroll-contain min-h-0 px-3 pb-3 pt-1 sm:px-6 bg-dash-surface-2 dark:bg-[#141414] [background-image:radial-gradient(var(--dash-line-strong)_1px,transparent_1px)] [background-size:22px_22px]"
      >
        {hasMore && messages.length > 0 ? (
          <div className="flex justify-center pb-1">
            {loadingOlder ? (
              <span className="size-5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
            ) : (
              <button
                type="button"
                onClick={() => void loadOlder()}
                className="rounded-full bg-dash-surface-2 px-3 py-1 text-xs font-medium text-dash-muted hover:bg-black/10 dark:hover:bg-white/15"
              >
                Ver mensajes anteriores
              </button>
            )}
          </div>
        ) : null}
        {!loaded ? (
          <div className="flex justify-center py-6">
            <span className="animate-spin size-8 border-2 border-orange-500 border-t-transparent rounded-full" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center py-8">
            <p className="rounded-full bg-dash-surface/95 px-4 py-1.5 text-sm text-dash-muted shadow-sm">
              Todavía no hay mensajes en este chat.
            </p>
          </div>
        ) : (
          messages.map((msg: WhatsAppMessageItem, index: number) => {
            const previous = index > 0 ? messages[index - 1] : null;
            const newDay = !previous || dayKey(previous.createdAt) !== dayKey(msg.createdAt);
            // Consecutive messages from the same side within 5 minutes stack like on the phone:
            // tighter spacing and only the first one carries the bubble's tail.
            const continues =
              !newDay &&
              previous?.direction === msg.direction &&
              Date.parse(msg.createdAt) - Date.parse(previous.createdAt) < 5 * 60_000;

            const isImported = msg.source === "imported";
            const isTemplate = msg.messageKind === "template";
            const isOutbound = msg.direction === "outbound";
            const failed = msg.status === "failed";
            const hasImage = msg.mediaType === "image" && Boolean(msg.mediaUrl);

            const separator = newDay ? (
              <div className="flex justify-center py-2" role="separator">
                <span className="rounded-full bg-dash-surface/95 px-3 py-1 text-xs font-medium text-dash-soft shadow-sm backdrop-blur">
                  {formatDaySeparator(msg.createdAt)}
                </span>
              </div>
            ) : null;

            const meta = (
              <span className="ml-auto inline-flex shrink-0 translate-y-1 items-center gap-1 pl-3 text-[11px] leading-none text-dash-faint">
                {isImported ? <span>importado ·</span> : null}
                <span className="tabular-nums">{formatChatTime(msg.createdAt)}</span>
                {isOutbound && !isImported ? <DeliveryTicks status={msg.status} size={15} /> : null}
              </span>
            );

            const media = hasImage ? (
              <a
                href={msg.mediaUrl as string}
                target="_blank"
                rel="noopener noreferrer"
                className="-mx-1.5 -mt-0.5 mb-1.5 block overflow-hidden rounded-xl bg-black/5 dark:bg-white/5"
                title="Ver imagen completa"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- signed or external URL, shown as sent */}
                <img
                  src={msg.mediaUrl as string}
                  alt={msg.mediaFileName || "Imagen"}
                  loading="lazy"
                  // The image arrives after the first scroll: keep the newest message in view.
                  onLoad={() => {
                    const el = scrollRef.current;
                    if (el && !awayFromBottom) el.scrollTop = el.scrollHeight;
                  }}
                  className="block h-auto max-h-[22rem] w-full object-cover"
                />
              </a>
            ) : msg.mediaType === "document" && msg.mediaUrl ? (
              <a
                href={msg.mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-1.5 flex items-center gap-2.5 rounded-xl bg-black/5 px-3 py-2.5 text-sm font-medium hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
              >
                <HugeiconsIcon icon={FileAttachmentIcon} size={18} className="shrink-0" />
                <span className="truncate">{msg.mediaFileName || "Documento"}</span>
              </a>
            ) : null;

            if (msg.direction === "unknown") {
              return (
                <div key={msg.id}>
                  {separator}
                  <div className="flex justify-center py-1">
                    <div className="max-w-[85%] rounded-2xl border border-dashed border-dash-line-strong bg-dash-surface/70 px-3.5 py-2 text-sm">
                      {msg.senderLabel ? (
                        <p className="text-[11px] font-semibold text-dash-muted">{msg.senderLabel}</p>
                      ) : null}
                      {media}
                      <div className="flex flex-wrap items-end">
                        {msg.body ? (
                          <p className="whitespace-pre-wrap break-words text-dash-ink">
                            <WhatsAppText text={msg.body} />
                          </p>
                        ) : null}
                        {meta}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id}>
                {separator}
                <div
                  className={`flex ${isOutbound ? "justify-end" : "justify-start"} ${
                    continues ? "pt-0.5" : "pt-2"
                  }`}
                >
                  <div
                    className={`relative px-2.5 pb-1.5 pt-1.5 text-[14.5px] leading-[1.45] text-dash-ink shadow-[0_1px_1px_rgba(0,0,0,0.08)] ${
                      hasImage ? "w-[min(85%,22rem)]" : "max-w-[85%] md:max-w-[65%]"
                    } ${
                      isOutbound
                        ? `bg-[#d9fdd3] dark:bg-[#144d37] rounded-2xl ${continues ? "" : "rounded-tr-md"}`
                        : `bg-white dark:bg-[#262626] rounded-2xl ${continues ? "" : "rounded-tl-md"}`
                    } ${failed ? "ring-1 ring-red-500/60" : ""}`}
                  >
                    {isTemplate ? (
                      <p className="mb-1 text-[11px] font-medium text-dash-muted">Plantilla · inicio de conversación</p>
                    ) : null}
                    {media}
                    <div className="flex flex-wrap items-end">
                      {msg.body ? (
                        <p className="min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                          <WhatsAppText text={msg.body} />
                        </p>
                      ) : null}
                      {meta}
                    </div>
                    {failed ? (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-300">
                        No enviado{msg.errorMessage ? `: ${msg.errorMessage}` : ""}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      {awayFromBottom && messages.length > 0 ? (
        <button
          type="button"
          onClick={jumpToLatest}
          className="absolute bottom-4 right-4 flex size-11 items-center justify-center rounded-full bg-dash-surface text-dash-soft shadow-[0_4px_14px_rgba(0,0,0,0.16)] transition-colors hover:text-dash-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          aria-label={unseenCount > 0 ? `Ir a lo más reciente (${unseenCount} nuevos)` : "Ir a lo más reciente"}
        >
          <HugeiconsIcon icon={ArrowDown01Icon} size={20} />
          {unseenCount > 0 ? (
            <span className="absolute -top-1.5 -right-1 min-w-5 rounded-full bg-emerald-500 px-1.5 text-center text-[11px] font-semibold leading-5 text-white tabular-nums">
              {unseenCount}
            </span>
          ) : null}
        </button>
      ) : null}
      </div>

      {statusLoading && !statusData ? (
        <div className="flex justify-center border-t border-dash-line bg-dash-surface p-3">
          <span className="size-5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
        </div>
      ) : canReplyFreely ? (
        <div className="flex items-end gap-2 border-t border-dash-line bg-dash-surface px-2 py-2.5 sm:px-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={MEDIA_ACCEPT}
            className="hidden"
            onChange={(e) => {
              void handleFileSelected(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-dash-hover hover:text-dash-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Adjuntar imagen o documento"
            title="Adjuntar imagen o documento"
          >
            <HugeiconsIcon icon={Attachment01Icon} size={20} />
          </button>
          <textarea
            ref={composerRef}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              fitComposer(e.target);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            rows={1}
            placeholder="Escribe un mensaje"
            aria-label="Mensaje"
            disabled={busy}
            className="max-h-40 min-h-11 flex-1 resize-none rounded-3xl border border-transparent bg-dash-surface-2 px-4 py-2.5 text-[14.5px] leading-6 text-dash-ink placeholder:text-dash-faint focus:border-dash-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={busy || !draft.trim()}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full dash-grad-accent text-white shadow-dash-accent transition-shadow hover:shadow-dash-accent-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-dash-surface disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Enviar mensaje"
          >
            {sending ? (
              <span className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <HugeiconsIcon icon={SentIcon} size={18} />
            )}
          </button>
        </div>
      ) : (
        <div className="p-4 border-t border-dash-line bg-dash-surface text-center">
          {templateStatus === "approved" ? (
            <>
              <button
                type="button"
                onClick={() => setTemplatePickerOpen(true)}
                disabled={starting || justStarted}
                className="w-full rounded-full dash-grad-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:shadow-dash-accent-lift disabled:cursor-not-allowed disabled:opacity-60 shadow-dash-accent"
              >
                {starting
                  ? "Enviando..."
                  : alreadySentFirstMessage
                    ? "Mandar otro mensaje de inicio"
                    : "Iniciar conversación"}
              </button>
              <p className="mt-2 text-xs text-dash-faint dark:text-[#888]">
                {alreadySentFirstMessage
                  ? "Ya le mandaste un mensaje de inicio. Podrás escribir libre en cuanto te conteste; si no contesta, puedes mandarle otro."
                  : "WhatsApp exige una plantilla aprobada para iniciar la plática; eliges cuál al dar clic."}
              </p>
            </>
          ) : (
            <p className="text-sm text-dash-muted">
              {templateStatusMessage(templateStatus)}
            </p>
          )}
        </div>
      )}

      <WhatsAppStartTemplateModal
        isOpen={templatePickerOpen}
        onClose={() => setTemplatePickerOpen(false)}
        targetVariables={targetVariables}
        sending={starting}
        onSend={handleStartConversation}
      />
    </div>
  );
}
