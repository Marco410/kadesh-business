"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useApolloClient, useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  Delete02Icon,
  Search01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { sileo } from "sileo";
import { Routes } from "kadesh/core/routes";
import { useUser } from "kadesh/utils/UserContext";
import { normalizeSearchText } from "kadesh/utils/normalizeSearchText";
import ConversationAvatar from "./ConversationAvatar";
import DeliveryTicks from "./DeliveryTicks";
import { formatListTime } from "./chatFormat";
import { useSeenConversations } from "./useSeenConversations";
import { isAdminCompanyUser, isPlatformAdminUser } from "kadesh/utils/user-roles";
import { skipPollWhenHidden, useOnPageVisible } from "kadesh/utils/pageVisibility";
import { PIPELINE_STATUS, PIPELINE_STATUS_COLORS } from "kadesh/constants/constans";
import {
  ASSIGN_WHATSAPP_CONVERSATION_MUTATION,
  COMPANY_WHATSAPP_TEAM_QUERY,
  CREATE_CHAT_LEAD_PIPELINE_MUTATION,
  DELETE_WHATSAPP_CONVERSATION_MUTATION,
  UPDATE_CHAT_LEAD_PIPELINE_MUTATION,
  type ChatLeadPipelineRow,
  type CreateChatLeadPipelineResponse,
  type UpdateChatLeadPipelineResponse,
  WHATSAPP_CONVERSATIONS_QUERY,
  type AssignWhatsAppConversationResponse,
  type AssignWhatsAppConversationVariables,
  type CompanyWhatsappTeamResponse,
  type CompanyWhatsappTeamVariables,
  type DeleteWhatsAppConversationResponse,
  type DeleteWhatsAppConversationVariables,
  type WhatsAppConversationSummary,
  type WhatsAppConversationsResponse,
  type WhatsAppConversationsVariables,
} from "./queries";
import WhatsAppChatPanel, { type WhatsAppChatTarget } from "./WhatsAppChatPanel";
import WhatsAppNewConversationModal from "./WhatsAppNewConversationModal";
import WhatsAppSaveContactModal from "./WhatsAppSaveContactModal";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { useConfirm } from "kadesh/components/shared";

/** Solo con la pestaña visible; al volver a ella se pide de inmediato. Eran 8 s siempre. */
const CONVERSATIONS_POLL_MS = 15_000;

type ConversationRow = WhatsAppConversationSummary & {
  isNew?: boolean;
  /** A message from them arrived after you last opened this chat (in this browser). */
  unread?: boolean;
};

/** Id con el que se abre el chat: el del cliente, el del compañero, o los últimos 10 dígitos. */
function conversationId(c: WhatsAppConversationSummary): string {
  return (c.leadId ?? c.teamMemberId ?? c.phoneKey) as string;
}

/**
 * Inbox filters. All client-side: the resolver already returns every conversation the person can
 * see, so filtering or searching here costs no request.
 */
type InboxFilter = "all" | "unread" | "awaiting" | "clients" | "pet" | "team" | "new" | "unassigned";

const FILTERS: Array<{
  value: InboxFilter;
  label: string;
  matches: (c: ConversationRow) => boolean;
  adminOnly?: boolean;
}> = [
  { value: "all", label: "Todos", matches: () => true },
  { value: "unread", label: "No leídos", matches: (c) => Boolean(c.unread) },
  {
    value: "awaiting",
    label: "Por responder",
    // «No le interesa» needs no answer.
    matches: (c) => !c.isNew && c.lastMessageDirection === "inbound" && !c.petPlaceDeclined,
  },
  { value: "clients", label: "Clientes", matches: (c) => c.kind === "lead" },
  { value: "pet", label: "Kadesh Pet", matches: (c) => Boolean(c.petPlaceId) },
  { value: "team", label: "Equipo", matches: (c) => c.kind === "team" },
  { value: "new", label: "Números nuevos", matches: (c) => c.kind === "phone" && !c.petPlaceId },
  {
    value: "unassigned",
    label: "Sin asignar",
    matches: (c) => c.kind === "lead" && !c.assignedToId,
    adminOnly: true,
  },
];

/**
 * The list shows plain text: WhatsApp format markers (*bold*, _italic_, ~strike~) are dropped,
 * but only at word edges, like `WhatsAppText`. Inside a word they are literal text:
 * «servicios_software_presentacion» keeps its underscores.
 */
function previewText(body: string): string {
  return body
    .replace(/(?<![\p{L}\p{N}])[*_~]+(?=\S)|(?<=\S)[*_~]+(?![\p{L}\p{N}])/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesSearch(c: ConversationRow, query: string): boolean {
  if (!query) return true;
  const digits = query.replace(/\D/g, "");
  if (digits.length >= 3 && (c.phone ?? "").replace(/\D/g, "").includes(digits)) return true;
  return (
    normalizeSearchText(c.name).includes(query) ||
    normalizeSearchText(c.lastMessageBody).includes(query)
  );
}

/** One line of context under the preview: whose chat it is or why it is special. */
function contextLabel(
  c: ConversationRow,
  canAssign: boolean,
): { text: string; tone: "muted" | "accent" | "warn" | "danger" } | null {
  if (c.petPlaceDeclined) return { text: "Kadesh Pet · No le interesa", tone: "danger" };
  if (c.petPlaceId) return { text: "Kadesh Pet · invitación", tone: "accent" };
  if (c.kind === "team") return { text: "Chat interno", tone: "muted" };
  if (c.kind === "phone") return { text: "Número nuevo", tone: "warn" };
  if (c.assignedToName) return { text: c.assignedToName, tone: "muted" };
  if (canAssign) return { text: "Sin asignar", tone: "warn" };
  return null;
}

const PIPELINE_STAGES: string[] = Object.values(PIPELINE_STATUS);

/** «03 - Contactado» → «Contactado». */
function stageLabel(stage: string): string {
  return stage.replace(/^\d+\s*-\s*/, "");
}

/** Same badge colors as the CRM pipeline, so a stage reads the same everywhere. */
function stageTone(stage: string | null | undefined): string {
  return (stage && PIPELINE_STATUS_COLORS[stage]) || "bg-dash-surface-2 text-dash-muted";
}

const LABEL_TONES = {
  muted: "text-dash-muted",
  accent: "text-orange-700 dark:text-orange-300",
  warn: "text-amber-700 dark:text-amber-300",
  danger: "text-red-700 dark:text-red-300",
} as const;

type SelectedConversation = {
  target: WhatsAppChatTarget;
  name: string;
  /** Teléfono conocido al abrir (p. ej. recién agregado); la lista lo trae del back. */
  phone?: string | null;
};

/** Tab "Chats": bandeja estilo WhatsApp — conversaciones a la izquierda (clientes y equipo), el
 * chat abierto a la derecha, y alta rápida para arrancar una conversación nueva. */
export function WhatsAppChatsTab({
  companyId,
  canConfigure = false,
  onOpenConfig,
  onUnreadChange,
}: {
  companyId: string | null;
  /** Shows the way to Configuración when there are no chats yet. */
  canConfigure?: boolean;
  onOpenConfig?: () => void;
  /** Unread conversations, for the «Chats» tab badge. */
  onUnreadChange?: (count: number) => void;
}) {
  const { user } = useUser();
  const apolloCache = useApolloClient().cache;
  const canAssign = isAdminCompanyUser(user) || isPlatformAdminUser(user);

  const [selected, setSelected] = useState<SelectedConversation | null>(null);
  const [manualChats, setManualChats] = useState<SelectedConversation[]>([]);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isSaveContactOpen, setIsSaveContactOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<InboxFilter>("all");
  /** Pipeline stage filter (client chats); empty = any stage. */
  const [stageFilter, setStageFilter] = useState("");

  const conversationsQueryOptions = {
    query: WHATSAPP_CONVERSATIONS_QUERY,
    variables: { companyId: companyId ?? "" },
  };

  const { data, loading, error, refetch: refetchConversations } = useQuery<
    WhatsAppConversationsResponse,
    WhatsAppConversationsVariables
  >(WHATSAPP_CONVERSATIONS_QUERY, {
    variables: { companyId: companyId ?? "" },
    skip: !companyId,
    pollInterval: CONVERSATIONS_POLL_MS,
    skipPollAttempt: skipPollWhenHidden,
    fetchPolicy: "cache-and-network",
  });
  useOnPageVisible(() => void refetchConversations(), { enabled: Boolean(companyId) });

  const { data: teamData } = useQuery<
    CompanyWhatsappTeamResponse,
    CompanyWhatsappTeamVariables
  >(COMPANY_WHATSAPP_TEAM_QUERY, {
    variables: { companyId: companyId ?? "" },
    skip: !companyId || !canAssign,
  });
  const teamMembers = teamData?.companyWhatsappTeam.members ?? [];

  const [assignConversation, { loading: assigning }] = useMutation<
    AssignWhatsAppConversationResponse,
    AssignWhatsAppConversationVariables
  >(ASSIGN_WHATSAPP_CONVERSATION_MUTATION, {
    refetchQueries: [conversationsQueryOptions],
  });

  const seen = useSeenConversations(companyId);

  const allConversations = useMemo<ConversationRow[]>(() => {
    const fetched = data?.whatsappConversations.conversations ?? [];
    const byKey = new Map<string, ConversationRow>();
    const keyOf = (kind: string, id: string) => `${kind}:${id}`;

    for (const c of fetched) {
      const id = conversationId(c);
      if (id) byKey.set(keyOf(c.kind, id), c);
    }
    // Chats abiertos en esta sesión que todavía no tienen ningún mensaje: se muestran igual
    // (para poder escribirles), marcados como "Nuevo", hasta que el back los recoja solo.
    for (const chat of manualChats) {
      const key = keyOf(chat.target.kind, chat.target.id);
      if (byKey.has(key)) continue;
      byKey.set(key, {
        leadId: chat.target.kind === "lead" ? chat.target.id : null,
        teamMemberId: chat.target.kind === "team" ? chat.target.id : null,
        phoneKey: chat.target.kind === "phone" ? chat.target.id : null,
        kind: chat.target.kind,
        name: chat.name,
        phone: chat.phone ?? null,
        assignedToId: null,
        assignedToName: null,
        lastMessageBody: "",
        lastMessageAt: "",
        lastMessageDirection: "unknown",
        lastMessageStatus: null,
        petPlaceId: null,
        petPlaceDeclined: null,
        pipelineStatusId: null,
        pipelineStatus: null,
        isNew: true,
      });
    }

    return Array.from(byKey.values()).sort((a, b) => {
      if (!a.lastMessageAt && !b.lastMessageAt) return 0;
      if (!a.lastMessageAt) return -1;
      if (!b.lastMessageAt) return 1;
      return (
        new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      );
    });
  }, [data, manualChats]);

  const [confirm, confirmDialog] = useConfirm();
  const [deleteConversation, { loading: deleting }] = useMutation<
    DeleteWhatsAppConversationResponse,
    DeleteWhatsAppConversationVariables
  >(DELETE_WHATSAPP_CONVERSATION_MUTATION);

  const conversations = useMemo<ConversationRow[]>(
    () =>
      allConversations.map((c) => ({
        ...c,
        unread:
          !c.isNew &&
          c.lastMessageDirection === "inbound" &&
          seen.isUnread(`${c.kind}:${conversationId(c)}`, c.lastMessageAt),
      })),
    [allConversations, seen],
  );
  const unreadCount = conversations.filter((c) => c.unread).length;

  const searchQuery = normalizeSearchText(search);
  const searched = useMemo(
    () => conversations.filter((c) => matchesSearch(c, searchQuery)),
    [conversations, searchQuery],
  );
  const visibleFilters = FILTERS.filter((f) => !f.adminOnly || canAssign).map((f) => ({
    ...f,
    count: f.value === "all" ? searched.length : searched.filter(f.matches).length,
  }));
  // A filter that ran out of chats (e.g. you answered the last «Sin responder») stays selectable
  // while active so the list does not jump; the others hide when empty.
  const shownFilters = visibleFilters.filter(
    (f) => f.value === "all" || f.count > 0 || f.value === filter,
  );
  const activeFilter = FILTERS.find((f) => f.value === filter) ?? FILTERS[0];
  // Stages with at least one client chat, in pipeline order (plus the active one, so it stays).
  const stageCounts = new Map<string, number>();
  for (const c of searched) {
    if (c.kind === "lead") {
      const stage = c.pipelineStatus || PIPELINE_STATUS.DETECTADO;
      stageCounts.set(stage, (stageCounts.get(stage) ?? 0) + 1);
    }
  }
  const stageOptions = PIPELINE_STAGES.filter((s) => stageCounts.has(s) || s === stageFilter);
  // A lead without a pipeline row counts as «Detectado», the stage the CRM gives it by default.
  const matchesStage = (c: ConversationRow) =>
    !stageFilter ||
    (c.kind === "lead" && (c.pipelineStatus || PIPELINE_STATUS.DETECTADO) === stageFilter);
  const listed = searched.filter((c) => activeFilter.matches(c) && matchesStage(c));
  const isFiltering = Boolean(searchQuery) || filter !== "all" || Boolean(stageFilter);

  const selectedRow = selected
    ? conversations.find(
        (c) =>
          c.kind === selected.target.kind && conversationId(c) === selected.target.id,
      ) ?? null
    : null;

  // El teléfono de la lista (dato vivo del back) gana; el de al abrir cubre chats recién creados.
  const chatPhone = selectedRow?.phone ?? selected?.phone ?? null;

  const fetched = data?.whatsappConversations.conversations;
  const { ensureBaseline, markSeen } = seen;

  // First load: what is already in the inbox counts as seen (no wall of old «no leídos»).
  useEffect(() => {
    if (!fetched) return;
    ensureBaseline(fetched.map((c) => ({ key: `${c.kind}:${conversationId(c)}`, at: c.lastMessageAt })));
  }, [fetched, ensureBaseline]);

  // The open chat is being read: whatever arrives while it is open is seen.
  const selectedKey = selected ? `${selected.target.kind}:${selected.target.id}` : null;
  const selectedLastAt = selectedRow?.lastMessageAt ?? null;
  useEffect(() => {
    if (selectedKey) markSeen(selectedKey, selectedLastAt);
  }, [selectedKey, selectedLastAt, markSeen]);

  // A message in a chat you do not have open: say so (one notice per poll, not one per chat).
  const lastInboundAt = useRef<Map<string, string> | null>(null);
  useEffect(() => {
    if (!fetched) return;
    const previous = lastInboundAt.current;
    const next = new Map<string, string>();
    const arrived: WhatsAppConversationSummary[] = [];
    for (const c of fetched) {
      const key = `${c.kind}:${conversationId(c)}`;
      if (c.lastMessageDirection !== "inbound") continue;
      next.set(key, c.lastMessageAt);
      const before = previous?.get(key);
      if (previous && (!before || c.lastMessageAt > before) && key !== selectedKey) arrived.push(c);
    }
    lastInboundAt.current = next;
    if (arrived.length === 1) {
      sileo.info({
        title: `Mensaje nuevo de ${arrived[0].name}`,
        description: previewText(arrived[0].lastMessageBody).slice(0, 120) || "Archivo adjunto",
      });
    } else if (arrived.length > 1) {
      sileo.info({ title: `${arrived.length} chats con mensajes nuevos` });
    }
    // selectedKey is read, not tracked: switching chats must not re-announce old messages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetched]);

  // «(3) …» in the browser tab while Chats is open, like WhatsApp Web.
  useEffect(() => {
    onUnreadChange?.(unreadCount);
    if (typeof document === "undefined") return;
    const base = document.title.replace(/^\(\d+\)\s/, "");
    document.title = unreadCount > 0 ? `(${unreadCount}) ${base}` : base;
    return () => {
      document.title = document.title.replace(/^\(\d+\)\s/, "");
    };
  }, [unreadCount, onUnreadChange]);

  /**
   * Deletes the open chat (all its messages and files). The list is corrected in the cache with
   * what we know was removed; it is not requested again.
   */
  const handleDelete = async () => {
    if (!selected || deleting) return;
    const { kind, id } = selected.target;
    const ok = await confirm({
      title: "Borrar conversación",
      message: `Se borrarán todos los mensajes y archivos del chat con ${
        selectedRow?.name ?? selected.name
      }. No se puede deshacer y a la otra persona no se le borra nada.`,
      confirmText: "Borrar conversación",
    });
    if (!ok) return;
    try {
      const result = await deleteConversation({
        variables: {
          businessLeadId: kind === "lead" ? id : null,
          teamMemberId: kind === "team" ? id : null,
          phone: kind === "phone" ? id : null,
        },
        update: (cache, { data: response }) => {
          if (!response?.deleteWhatsAppConversation.success) return;
          cache.updateQuery<WhatsAppConversationsResponse, WhatsAppConversationsVariables>(
            { query: WHATSAPP_CONVERSATIONS_QUERY, variables: { companyId: companyId ?? "" } },
            (current) =>
              current && {
                whatsappConversations: {
                  ...current.whatsappConversations,
                  conversations: current.whatsappConversations.conversations.filter(
                    (c) => !(c.kind === kind && conversationId(c) === id),
                  ),
                },
              },
          );
        },
      });
      const payload = result.data?.deleteWhatsAppConversation;
      if (!payload?.success) {
        sileo.error({ title: payload?.message || "No se pudo borrar la conversación" });
        return;
      }
      setManualChats((prev) => prev.filter((c) => !(c.target.kind === kind && c.target.id === id)));
      setSelected(null);
      sileo.success({ title: payload.message });
    } catch (err) {
      sileo.error({ title: friendlyErrorText(err, "No se pudo borrar la conversación") });
    }
  };

  const handleAssign = async (salesPersonId: string | null) => {
    if (!selected || selected.target.kind !== "lead") return;
    try {
      const result = await assignConversation({
        variables: { businessLeadId: selected.target.id, salesPersonId },
      });
      const payload = result.data?.assignWhatsAppConversation;
      if (!payload?.success) {
        sileo.error({ title: payload?.message || "No se pudo asignar el chat" });
        return;
      }
      sileo.success({ title: payload.message });
    } catch (err) {
      sileo.error({
        title: friendlyErrorText(err, "No se pudo asignar el chat"),
      });
    }
  };

  const [updatePipeline, { loading: updatingPipeline }] =
    useMutation<UpdateChatLeadPipelineResponse>(UPDATE_CHAT_LEAD_PIPELINE_MUTATION);
  const [createPipeline, { loading: creatingPipeline }] =
    useMutation<CreateChatLeadPipelineResponse>(CREATE_CHAT_LEAD_PIPELINE_MUTATION);
  const savingPipeline = updatingPipeline || creatingPipeline;

  /** Writes the stage into the inbox list in the cache: no refetch of the conversations. */
  const patchConversationStage = (leadId: string, row: ChatLeadPipelineRow) => {
    apolloCache.updateQuery<WhatsAppConversationsResponse, WhatsAppConversationsVariables>(
      { query: WHATSAPP_CONVERSATIONS_QUERY, variables: { companyId: companyId ?? "" } },
      (current) =>
        current && {
          whatsappConversations: {
            ...current.whatsappConversations,
            conversations: current.whatsappConversations.conversations.map((c) =>
              c.kind === "lead" && c.leadId === leadId
                ? { ...c, pipelineStatusId: row.id, pipelineStatus: row.pipelineStatus }
                : c,
            ),
          },
        },
    );
  };

  /** Moves the open client chat's lead to another stage (same rules as the lead detail). */
  const handlePipelineChange = async (stage: string) => {
    if (!selected || selected.target.kind !== "lead" || !stage || savingPipeline) return;
    if (stage === selectedRow?.pipelineStatus) return;
    const leadId = selected.target.id;
    try {
      let row: ChatLeadPipelineRow | null = null;
      if (selectedRow?.pipelineStatusId) {
        const result = await updatePipeline({
          variables: { id: selectedRow.pipelineStatusId, pipelineStatus: stage },
        });
        row = result.data?.updateTechStatusBusinessLead ?? null;
      } else if (companyId) {
        const result = await createPipeline({
          variables: { leadId, companyId, pipelineStatus: stage },
        });
        row = result.data?.createTechStatusBusinessLead ?? null;
      }
      if (!row) {
        sileo.error({ title: "No se pudo cambiar la etapa" });
        return;
      }
      patchConversationStage(leadId, row);
      sileo.success({ title: `Etapa: ${stageLabel(row.pipelineStatus ?? stage)}` });
    } catch (err) {
      sileo.error({ title: friendlyErrorText(err, "No se pudo cambiar la etapa") });
    }
  };

  return (
    <div className="flex h-[calc(100dvh-15rem)] min-h-[460px] overflow-hidden rounded-3xl border border-dash-line bg-dash-surface shadow-sm">
      <WhatsAppNewConversationModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        companyId={companyId}
        onCreated={(conversation) => {
          setManualChats((prev) => [
            conversation,
            ...prev.filter(
              (c) =>
                !(
                  c.target.kind === conversation.target.kind &&
                  c.target.id === conversation.target.id
                ),
            ),
          ]);
          setSelected(conversation);
          setIsNewModalOpen(false);
        }}
      />

      {selected?.target.kind === "phone" ? (
        <WhatsAppSaveContactModal
          key={selected.target.id}
          isOpen={isSaveContactOpen}
          onClose={() => setIsSaveContactOpen(false)}
          phone={chatPhone ?? `+${selected.target.id}`}
          phoneKey={selected.target.id}
          // Sin nombre de perfil el nombre de la fila es el teléfono: no sirve de sugerencia.
          suggestedName={
            selectedRow && selectedRow.name !== selectedRow.phone ? selectedRow.name : ""
          }
          onSaved={(client) => {
            const saved = { target: { kind: "lead" as const, id: client.id }, name: client.name, phone: chatPhone };
            setManualChats((prev) => [saved, ...prev.filter((c) => c.target.id !== client.id)]);
            setSelected(saved);
            setIsSaveContactOpen(false);
          }}
        />
      ) : null}

      <aside
        className={`w-full shrink-0 flex-col border-r border-dash-line sm:flex sm:w-[22rem] lg:w-96 ${
          selected ? "hidden" : "flex"
        }`}
      >
        <div className="flex flex-col gap-3 border-b border-dash-line px-4 pb-3 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold tracking-tight text-dash-ink">Chats</h3>
            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full dash-grad-accent px-4 text-sm font-semibold text-white shadow-dash-accent transition-shadow hover:shadow-dash-accent-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-dash-surface"
            >
              <HugeiconsIcon icon={Add01Icon} size={16} />
              Nueva
            </button>
          </div>

          <label className="relative block">
            <span className="sr-only">Buscar chats</span>
            <HugeiconsIcon
              icon={Search01Icon}
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dash-faint"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearch("");
              }}
              placeholder="Buscar chats"
              title="Busca por nombre, teléfono o texto del último mensaje"
              className="h-11 w-full rounded-full border border-transparent bg-dash-surface-2 pl-10 pr-10 text-sm text-dash-ink placeholder:text-dash-faint transition-colors focus:border-dash-line-strong focus:bg-dash-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-dash-muted hover:bg-dash-hover hover:text-dash-ink"
                aria-label="Borrar búsqueda"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={14} />
              </button>
            ) : null}
          </label>

          <div
            role="radiogroup"
            aria-label="Filtrar chats"
            // Fade on the right edge: there are more filters to the side.
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)]"
          >
            {shownFilters.map((f) => {
              const active = f.value === filter;
              const chipButton = (
                <button
                  key={f.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFilter(f.value)}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                    active
                      ? "bg-orange-100 text-orange-900 dark:bg-orange-500/20 dark:text-orange-100"
                      : "bg-dash-surface-2 text-dash-soft hover:bg-dash-hover hover:text-dash-ink"
                  }`}
                >
                  {f.label}
                  {f.value !== "all" ? (
                    <span
                      className={`tabular-nums text-[11px] ${
                        active ? "text-orange-800 dark:text-orange-200" : "text-dash-faint"
                      }`}
                    >
                      {f.count}
                    </span>
                  ) : null}
                </button>
              );
              if (f.value !== "all" || (stageOptions.length === 0 && !stageFilter)) return chipButton;
              // Stage filter sits right after «Todos»: it combines with the other chips.
              return (
                <Fragment key={f.value}>
                  {chipButton}
                  <label className="relative shrink-0">
                    <span className="sr-only">Filtrar por etapa del pipeline</span>
                    <select
                      value={stageFilter}
                      onChange={(e) => setStageFilter(e.target.value)}
                      className={`h-9 max-w-[9.5rem] cursor-pointer appearance-none truncate rounded-full border-0 py-0 pl-3.5 pr-8 text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                        stageFilter
                          ? stageTone(stageFilter)
                          : "bg-dash-surface-2 text-dash-soft hover:bg-dash-hover hover:text-dash-ink"
                      }`}
                    >
                      <option value="">Etapa</option>
                      {stageOptions.map((stage) => (
                        <option key={stage} value={stage}>
                          {stageLabel(stage)} ({stageCounts.get(stage) ?? 0})
                        </option>
                      ))}
                    </select>
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-70"
                    />
                  </label>
                </Fragment>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {error ? (
            <p className="p-4 text-sm text-red-700 dark:text-red-400">
              No se pudieron cargar los chats. Se vuelve a intentar en unos segundos.
            </p>
          ) : loading && conversations.length === 0 ? (
            <ul aria-busy="true" className="py-1">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="flex items-center gap-3 px-4 py-3">
                  <span className="size-12 shrink-0 rounded-full dash-shimmer" />
                  <span className="flex flex-1 flex-col gap-2">
                    <span className="h-3.5 w-2/3 rounded dash-shimmer" />
                    <span className="h-3 w-5/6 rounded dash-shimmer" />
                  </span>
                </li>
              ))}
            </ul>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#128C4A] dark:text-[#25D366]">
                <HugeiconsIcon icon={WhatsappIcon} size={22} />
              </span>
              <p className="text-sm font-medium text-dash-ink">Todavía no hay chats</p>
              <p className="max-w-[16rem] text-sm text-dash-muted">
                Cuando un cliente te escriba aparecerá aquí. También puedes empezar uno con «Nueva».
              </p>
              {canConfigure && onOpenConfig ? (
                <button
                  type="button"
                  onClick={onOpenConfig}
                  className="h-10 rounded-full border border-dash-line-strong px-4 text-sm font-semibold text-dash-ink hover:border-orange-400"
                >
                  Revisar la conexión con WhatsApp
                </button>
              ) : null}
            </div>
          ) : listed.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="text-sm font-medium text-dash-ink">Ningún chat coincide</p>
              <p className="max-w-[16rem] text-sm text-dash-muted">
                {searchQuery
                  ? `No hay chats con «${search.trim()}»${filter !== "all" ? ` en «${activeFilter.label}»` : ""}.`
                  : `No hay chats en «${activeFilter.label}».`}
              </p>
              {isFiltering ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                    setStageFilter("");
                  }}
                  className="h-10 rounded-full border border-dash-line-strong px-4 text-sm font-semibold text-dash-ink hover:border-orange-400"
                >
                  Ver todos los chats
                </button>
              ) : null}
            </div>
          ) : (
            <ul className="py-1">
              {listed.map((c) => {
                const id = conversationId(c);
                const isSelected =
                  selected?.target.kind === c.kind && selected?.target.id === id;
                const awaiting =
                  !c.isNew && c.lastMessageDirection === "inbound" && !c.petPlaceDeclined;
                const unread = Boolean(c.unread);
                const label = contextLabel(c, canAssign);
                return (
                  <li key={`${c.kind}:${id}`} className="px-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelected({
                          target: { kind: c.kind, id },
                          name: c.name,
                          phone: c.phone,
                        })
                      }
                      aria-current={isSelected ? "true" : undefined}
                      className={`flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-400 ${
                        isSelected ? "bg-orange-500/10" : "hover:bg-dash-hover"
                      }`}
                    >
                      <ConversationAvatar
                        name={c.name}
                        colorKey={`${c.kind}:${id}`}
                        isTeam={c.kind === "team"}
                      />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className={`truncate text-[15px] text-dash-ink ${
                              unread ? "font-semibold" : "font-medium"
                            }`}
                          >
                            {c.name}
                          </span>
                          <span
                            className={`shrink-0 text-xs tabular-nums ${
                              unread
                                ? "font-semibold text-emerald-700 dark:text-emerald-400"
                                : "text-dash-faint"
                            }`}
                          >
                            {c.isNew ? "Nuevo" : formatListTime(c.lastMessageAt)}
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          {c.lastMessageDirection === "outbound" ? (
                            <DeliveryTicks status={c.lastMessageStatus ?? "sent"} size={15} />
                          ) : null}
                          <span
                            className={`min-w-0 flex-1 truncate text-[13px] ${
                              unread ? "font-medium text-dash-ink" : "text-dash-muted"
                            }`}
                          >
                            {c.isNew
                              ? "Sin mensajes todavía"
                              : previewText(c.lastMessageBody) || "Archivo adjunto"}
                          </span>
                          {unread ? (
                            <span className="flex size-3 shrink-0 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20">
                              <span className="sr-only">No leído</span>
                            </span>
                          ) : awaiting ? (
                            <span
                              className="shrink-0 rounded-full bg-emerald-500/10 px-1.5 text-[10px] font-semibold leading-4 text-emerald-800 dark:text-emerald-300"
                              title="Su último mensaje no tiene respuesta"
                            >
                              Por responder
                            </span>
                          ) : null}
                        </span>
                        {label || c.kind === "lead" ? (
                          <span className="flex min-w-0 items-center gap-1.5">
                            {c.kind === "lead" ? (
                              <span
                                className={`shrink-0 rounded-full px-1.5 text-[10.5px] font-semibold leading-[18px] ${stageTone(c.pipelineStatus || PIPELINE_STATUS.DETECTADO)}`}
                                title={`Etapa: ${c.pipelineStatus || PIPELINE_STATUS.DETECTADO}`}
                              >
                                {stageLabel(c.pipelineStatus || PIPELINE_STATUS.DETECTADO)}
                              </span>
                            ) : null}
                            {label ? (
                              <span className={`truncate text-[11px] font-medium ${LABEL_TONES[label.tone]}`}>
                                {label.text}
                              </span>
                            ) : null}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      <div
        className={`min-w-0 flex-1 flex-col sm:flex ${selected ? "flex" : "hidden"}`}
      >
        {selected ? (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-dash-line px-3 py-2.5 sm:px-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="-ml-1 flex size-10 items-center justify-center rounded-full text-dash-muted hover:bg-dash-hover sm:hidden"
                aria-label="Volver a chats"
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
              </button>
              <ConversationAvatar
                name={selected.name}
                colorKey={`${selected.target.kind}:${selected.target.id}`}
                isTeam={selected.target.kind === "team"}
                size="sm"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                {selected.target.kind === "lead" ? (
                  <Link
                    href={Routes.panelLead(selected.target.id)}
                    title="Ver ficha del cliente"
                    className="truncate text-[15px] font-semibold text-dash-ink underline-offset-2 hover:text-orange-600 hover:underline dark:hover:text-orange-400"
                  >
                    {selectedRow?.name ?? selected.name}
                  </Link>
                ) : (
                  <h3 className="truncate text-[15px] font-semibold text-dash-ink">
                    {selectedRow?.name ?? selected.name}
                  </h3>
                )}
                <span className="flex min-w-0 items-center gap-2 text-xs text-dash-muted">
                  {chatPhone ? <span className="shrink-0 tabular-nums">{chatPhone}</span> : null}
                  {(() => {
                    const label = selectedRow ? contextLabel(selectedRow, canAssign) : null;
                    if (!label || label.tone === "muted") {
                      return selected.target.kind === "team" ? <span>Chat interno</span> : null;
                    }
                    return (
                      <span className={`truncate font-medium ${LABEL_TONES[label.tone]}`}>
                        {label.text}
                      </span>
                    );
                  })()}
                </span>
              </div>
              {selected.target.kind === "lead" && !selectedRow?.isNew ? (
                // Phone: its own row under the name (it would squeeze the name); from sm up, inline.
                <label className="relative order-last flex w-full items-center sm:order-none sm:w-auto sm:shrink-0">
                  <span className="sr-only">Etapa del pipeline</span>
                  <select
                    value={selectedRow?.pipelineStatus || PIPELINE_STATUS.DETECTADO}
                    disabled={savingPipeline || !selectedRow}
                    onChange={(e) => void handlePipelineChange(e.target.value)}
                    title="Etapa del pipeline"
                    className={`h-10 w-full cursor-pointer appearance-none truncate rounded-full sm:w-auto sm:max-w-48 border-0 py-0 pl-3.5 pr-8 text-xs font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-60 ${stageTone(
                      selectedRow?.pipelineStatus || PIPELINE_STATUS.DETECTADO,
                    )}`}
                  >
                    {PIPELINE_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-70"
                  />
                </label>
              ) : null}
              {selected.target.kind === "phone" ? (
                canAssign ? (
                  <button
                    type="button"
                    onClick={() => setIsSaveContactOpen(true)}
                    className="h-10 rounded-full dash-grad-accent px-4 text-sm font-semibold text-white shadow-dash-accent hover:shadow-dash-accent-lift"
                  >
                    Guardar como cliente
                  </button>
                ) : null
              ) : selected.target.kind === "lead" && canAssign ? (
                <label className="flex items-center gap-2 text-xs text-dash-muted">
                  <span className="hidden md:inline">Asignado a</span>
                  <select
                    value={selectedRow?.assignedToId ?? ""}
                    disabled={assigning}
                    onChange={(e) => void handleAssign(e.target.value || null)}
                    className="h-10 max-w-44 cursor-pointer rounded-full border border-dash-line bg-dash-surface px-3 text-xs text-dash-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-60"
                  >
                    <option value="">Nadie (solo admins)</option>
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : selected.target.kind === "lead" && selectedRow?.assignedToName ? (
                <span className="text-xs text-dash-muted">Asignado a {selectedRow.assignedToName}</span>
              ) : null}
              {canConfigure && !selectedRow?.isNew ? (
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleting}
                  title="Borrar conversación"
                  aria-label="Borrar conversación"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-dash-muted transition-colors hover:bg-red-500/10 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-50 dark:hover:text-red-300"
                >
                  {deleting ? (
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <HugeiconsIcon icon={Delete02Icon} size={18} />
                  )}
                </button>
              ) : null}
            </div>
            <WhatsAppChatPanel
              key={`${selected.target.kind}:${selected.target.id}`}
              target={selected.target}
              className="min-h-0 flex-1"
            />
          </>
        ) : (
          <div className="hidden h-full flex-col items-center justify-center gap-3 text-center sm:flex">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#128C4A] dark:text-[#25D366]">
              <HugeiconsIcon icon={WhatsappIcon} size={26} />
            </span>
            <p className="text-sm font-medium text-dash-ink">Elige un chat para verlo aquí</p>
            <p className="max-w-xs text-sm text-dash-muted">
              Usa los filtros de la izquierda para encontrar quién espera respuesta.
            </p>
          </div>
        )}
      </div>
      {confirmDialog}
    </div>
  );
}
