"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  BookmarkAdd01Icon,
  Cancel01Icon,
  Image01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { useUser } from "kadesh/utils/UserContext";
import { normalizeSearchText } from "kadesh/utils/normalizeSearchText";
import WhatsAppText from "./WhatsAppText";
import {
  COMPANY_WHATSAPP_TEMPLATES_QUERY,
  type CompanyWhatsappTemplatesResponse,
  type CompanyWhatsappTemplatesVariables,
  type WhatsappTemplateOption,
} from "./queries";
import {
  CATEGORY_LABELS,
  FILL_SOURCES,
  prettyTemplateName,
  resolveFill,
  splitBody,
  variableContext,
  type FillContext,
  type VariableFill,
} from "./templateFill";
import { useTemplateFillMemory } from "./useTemplateFillMemory";
import {
  FOCUS_RING_CLASS,
  INPUT_CLASS,
  META_CLASS,
  MODAL_BACKDROP_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  MODAL_TITLE_CLASS,
  ROUND_ICON_BUTTON_CLASS,
  SEARCH_INPUT_CLASS,
  noticeClass,
  toneChipClass,
} from "./whatsappStyles";

export interface WhatsAppStartTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Mismos argumentos del chat: con eso el backend resuelve la empresa y el destinatario. */
  targetVariables: CompanyWhatsappTemplatesVariables;
  sending: boolean;
  /** Resolves `true` when the message went out (the picker then remembers how it was filled). */
  onSend: (input: {
    templateName: string;
    templateLanguage: string;
    templateParams: string[];
  }) => Promise<boolean>;
}

/**
 * Elegir qué plantilla mandar al iniciar una conversación, y con qué datos.
 *
 * Dos pasos: elegir la plantilla (lista compacta con buscador) y llenarla (campos con atajos y
 * una vista previa como la ve el cliente, con imagen y botones). Abre directo en la última
 * plantilla enviada, llenada como la última vez: el uso diario es mandar la misma a muchos
 * clientes. Ver README.md, «Mensaje de inicio».
 */
export default function WhatsAppStartTemplateModal({
  isOpen,
  onClose,
  targetVariables,
  sending,
  onSend,
}: WhatsAppStartTemplateModalProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            data-body-scroll-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`${MODAL_BACKDROP_CLASS} z-[80]`}
            onClick={() => !sending && onClose()}
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4"
          >
            {/* Mounted only while open: the chosen template and edits reset on close. */}
            <TemplatePicker
              targetVariables={targetVariables}
              sending={sending}
              onClose={onClose}
              onSend={onSend}
            />
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function fitFills(fills: VariableFill[] | null, count: number): VariableFill[] {
  return Array.from({ length: count }, (_, i) => fills?.[i] ?? { text: "" });
}

function TemplatePicker({
  targetVariables,
  sending,
  onClose,
  onSend,
}: Omit<WhatsAppStartTemplateModalProps, "isOpen">) {
  const { user } = useUser();
  const memory = useTemplateFillMemory(user?.id ?? null);

  const [view, setView] = useState<"pick" | "fill" | null>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  /** Edits per template: switching templates does not carry values across. */
  const [edits, setEdits] = useState<Record<string, VariableFill[]>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [search, setSearch] = useState("");

  const { data, loading, error } = useQuery<
    CompanyWhatsappTemplatesResponse,
    CompanyWhatsappTemplatesVariables
  >(COMPANY_WHATSAPP_TEMPLATES_QUERY, {
    variables: targetVariables,
    fetchPolicy: "cache-and-network",
  });

  const payload = data?.companyWhatsappTemplates;
  const recipientName = payload?.recipientName ?? "";

  // Last one sent goes first: most days it is the same template for many clients.
  const templates = useMemo(() => {
    const list = payload?.templates ?? [];
    const last = list.find((t) => t.name === memory.lastTemplate);
    return last ? [last, ...list.filter((t) => t !== last)] : list;
  }, [payload, memory.lastTemplate]);

  const fallbackName = templates.some((t) => t.name === memory.lastTemplate)
    ? memory.lastTemplate
    : null;
  const selected = templates.find((t) => t.name === (selectedName ?? fallbackName)) ?? null;
  const currentView = view ?? (selected ? "fill" : "pick");

  const ctx: FillContext = {
    clientName: recipientName,
    myName: [user?.name, user?.lastName].filter(Boolean).join(" ").trim(),
    companyName: payload?.companyName ?? "",
  };

  const fills = selected
    ? fitFills(edits[selected.name] ?? memory.fillsFor(selected.name), selected.variableCount)
    : [];
  const values = fills.map((fill) => resolveFill(fill, ctx));

  const setFill = (index: number, fill: VariableFill) => {
    if (!selected) return;
    setEdits((prev) => ({
      ...prev,
      [selected.name]: fills.map((f, i) => (i === index ? fill : f)),
    }));
  };

  const chooseTemplate = (template: WhatsappTemplateOption) => {
    setSelectedName(template.name);
    setActiveIndex(0);
    setView("fill");
  };

  const canSend = Boolean(selected) && values.every((v) => v.trim()) && !sending;

  const handleSend = async () => {
    if (!selected || !canSend) return;
    const sent = await onSend({
      templateName: selected.name,
      templateLanguage: selected.language,
      templateParams: values.map((v) => v.trim()),
    });
    if (sent) memory.rememberSend(selected.name, fills);
  };

  const query = normalizeSearchText(search.trim());
  const visible = query
    ? templates.filter((t) =>
        normalizeSearchText(`${t.name} ${prettyTemplateName(t.name)} ${t.bodyText}`).includes(query),
      )
    : templates;

  const loadingList = loading && templates.length === 0;
  const failed = Boolean(error) || payload?.success === false;

  return (
    <div
      className="pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[24px] border border-b-0 border-dash-line bg-dash-surface shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)] sm:max-w-3xl sm:rounded-[24px] sm:border-b"
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-template-title"
    >
      <header className="flex items-start gap-3 border-b border-dash-line px-4 py-4 sm:px-5">
        {currentView === "fill" && templates.length > 1 ? (
          <button
            type="button"
            onClick={() => setView("pick")}
            disabled={sending}
            aria-label="Elegir otra plantilla"
            className={`${ROUND_ICON_BUTTON_CLASS} -ml-1.5 -mt-0.5`}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 id="start-template-title" className={MODAL_TITLE_CLASS}>
            {currentView === "fill" && selected
              ? prettyTemplateName(selected.name)
              : "Elige el mensaje de inicio"}
          </h3>
          <p className="mt-0.5 text-sm text-dash-muted">
            {currentView === "fill"
              ? `Para ${recipientName || "este contacto"}. Llena los datos con los atajos o escríbelos.`
              : `Para escribir primero${recipientName ? ` a ${recipientName}` : ""}, Meta solo permite plantillas aprobadas.`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={sending}
          aria-label="Cerrar"
          className={`${ROUND_ICON_BUTTON_CLASS} -mr-1.5 -mt-0.5`}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loadingList ? (
          <p className="p-5 text-sm text-dash-muted">Cargando tus plantillas…</p>
        ) : failed ? (
          <p className={`${noticeClass("red", "block")} m-5`}>
            {payload?.message || "No se pudieron leer las plantillas de Meta"}
          </p>
        ) : templates.length === 0 ? (
          <p className={`${noticeClass("amber", "block")} m-5`}>
            No tienes ninguna plantilla aprobada. Créala en WhatsApp Manager y aparecerá aquí en
            cuanto Meta la apruebe.
          </p>
        ) : currentView === "pick" || !selected ? (
          <TemplateList
            templates={visible}
            total={templates.length}
            lastTemplate={memory.lastTemplate}
            selectedName={selected?.name ?? null}
            search={search}
            onSearch={setSearch}
            onChoose={chooseTemplate}
          />
        ) : (
          <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
            <div className="min-w-0 space-y-4">
              {selected.variableCount === 0 ? (
                <p className="text-sm text-dash-muted">
                  Esta plantilla no pide datos: se manda tal cual.
                </p>
              ) : (
                fills.map((fill, index) => (
                  <VariableField
                    key={`${selected.name}-${index}`}
                    index={index}
                    template={selected}
                    fill={fill}
                    value={values[index]}
                    active={activeIndex === index}
                    ctx={ctx}
                    shortcuts={memory.shortcuts}
                    disabled={sending}
                    onFocus={() => setActiveIndex(index)}
                    onChange={(next) => setFill(index, next)}
                    onSaveShortcut={memory.addShortcut}
                    onRemoveShortcut={memory.removeShortcut}
                  />
                ))
              )}
            </div>
            <div className="min-w-0 md:sticky md:top-0 md:self-start">
              <p className={`${META_CLASS} mb-2`}>Así le va a llegar</p>
              <TemplatePreview template={selected} values={values} activeIndex={activeIndex} />
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-dash-line px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
        <button
          type="button"
          onClick={onClose}
          disabled={sending}
          className={MODAL_SECONDARY_CLASS}
        >
          Cancelar
        </button>
        {currentView === "fill" && selected ? (
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={!canSend}
            className={MODAL_PRIMARY_CLASS}
          >
            {sending ? "Enviando…" : "Enviar mensaje"}
          </button>
        ) : null}
      </footer>
    </div>
  );
}

function TemplateList({
  templates,
  total,
  lastTemplate,
  selectedName,
  search,
  onSearch,
  onChoose,
}: {
  templates: WhatsappTemplateOption[];
  total: number;
  lastTemplate: string | null;
  selectedName: string | null;
  search: string;
  onSearch: (value: string) => void;
  onChoose: (template: WhatsappTemplateOption) => void;
}) {
  return (
    <div className="p-4 sm:p-5">
      {total > 4 ? (
        <label className="relative mb-3 block">
          <span className="sr-only">Buscar plantilla</span>
          <HugeiconsIcon
            icon={Search01Icon}
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dash-faint"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Buscar plantilla"
            className={SEARCH_INPUT_CLASS}
          />
        </label>
      ) : null}

      {templates.length === 0 ? (
        <p className="py-6 text-center text-sm text-dash-muted">Ninguna plantilla coincide.</p>
      ) : (
        <ul className="divide-y divide-dash-line overflow-hidden rounded-[20px] border border-dash-line">
          {templates.map((template) => {
            const isLast = template.name === lastTemplate;
            const isSelected = template.name === selectedName;
            return (
              <li key={`${template.name}-${template.language}`}>
                <button
                  type="button"
                  onClick={() => onChoose(template)}
                  title={template.name}
                  className={`relative flex w-full items-start gap-3 px-3 py-3 text-left transition-colors sm:px-4 ${FOCUS_RING_CLASS} ${
                    isSelected ? "bg-dash-surface-2" : "hover:bg-dash-hover"
                  }`}
                >
                  {isSelected ? (
                    <span aria-hidden="true" className="absolute top-3 bottom-3 left-0 w-[3px] rounded-full bg-dash-ink" />
                  ) : null}
                  <span
                    className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ${
                      template.headerImageUrl
                        ? "bg-tint-green text-tint-green-fg"
                        : "bg-tint-gray text-tint-gray-fg"
                    }`}
                    aria-hidden
                  >
                    {template.headerImageUrl ? (
                      <HugeiconsIcon icon={Image01Icon} size={18} />
                    ) : (
                      <span className="text-sm font-bold">Aa</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-k-display text-[0.95rem] font-semibold tracking-[-0.01em] text-dash-ink">
                        {prettyTemplateName(template.name)}
                      </span>
                      {isLast ? <span className={toneChipClass("gray")}>Última usada</span> : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-dash-muted">
                      {template.bodyText}
                    </span>
                    <span className="mt-1 block font-k-mono text-[0.66rem] uppercase tracking-[0.05em] text-dash-muted">
                      {[
                        CATEGORY_LABELS[template.category] ?? template.category,
                        template.variableCount === 0
                          ? "Sin datos"
                          : `${template.variableCount} ${template.variableCount === 1 ? "dato" : "datos"}`,
                        template.headerImageUrl ? "Con imagen" : null,
                        template.buttonTexts.length > 0
                          ? `${template.buttonTexts.length} ${template.buttonTexts.length === 1 ? "botón" : "botones"}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function VariableField({
  index,
  template,
  fill,
  value,
  active,
  ctx,
  shortcuts,
  disabled,
  onFocus,
  onChange,
  onSaveShortcut,
  onRemoveShortcut,
}: {
  index: number;
  template: WhatsappTemplateOption;
  fill: VariableFill;
  value: string;
  active: boolean;
  ctx: FillContext;
  shortcuts: string[];
  disabled: boolean;
  onFocus: () => void;
  onChange: (fill: VariableFill) => void;
  onSaveShortcut: (text: string) => void;
  onRemoveShortcut: (text: string) => void;
}) {
  const number = index + 1;
  const around = variableContext(template.bodyText, number);
  const example = template.variableExamples[index]?.trim();
  const source = "source" in fill ? FILL_SOURCES.find((s) => s.id === fill.source) : null;
  const canSave = !source && value.trim() !== "" && !shortcuts.includes(value.trim());
  const inputId = `template-var-${number}`;

  // Chips keep the input focused (mousedown default prevented) so the active field stays put.
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();
  const chip = `inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50 ${FOCUS_RING_CLASS}`;

  return (
    <div
      className={`rounded-2xl border p-3 transition-colors ${
        active ? "border-dash-ink bg-dash-surface" : "border-dash-line bg-dash-surface"
      }`}
    >
      <label htmlFor={inputId} className="block">
        <span className="flex items-center justify-between gap-2">
          <span className={META_CLASS}>Dato {number}</span>
          {source ? <span className={toneChipClass("blue")}>Se llena con: {source.label}</span> : null}
        </span>
        {around ? (
          <span className="mt-1 block text-xs leading-relaxed text-dash-muted">
            {around.before}
            <mark className="mx-0.5 rounded bg-tint-amber px-1 font-semibold text-tint-amber-fg">
              {value.trim() || `{{${number}}}`}
            </mark>
            {around.after}
          </span>
        ) : null}
      </label>
      <input
        id={inputId}
        type="text"
        value={value}
        onFocus={onFocus}
        onChange={(e) => onChange({ text: e.target.value })}
        disabled={disabled}
        placeholder={example ? `Ej.: ${example}` : "Escribe o elige un atajo"}
        autoFocus={active && !value}
        className={`${INPUT_CLASS} mt-2`}
      />

      {active ? (
        <div className="mt-2 flex flex-wrap gap-1.5" aria-label={`Atajos para el dato ${number}`}>
          {FILL_SOURCES.map((s) => {
            const resolved = resolveFill({ source: s.id }, ctx);
            const on = source?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onMouseDown={keepFocus}
                onClick={() => onChange({ source: s.id })}
                disabled={disabled || !resolved}
                title={resolved || "Sin dato"}
                className={`${chip} ${
                  on
                    ? "border-dash-ink bg-dash-ink text-dash-on-ink"
                    : "border-dash-line-strong bg-dash-surface text-dash-ink hover:border-dash-ink"
                }`}
              >
                {s.label}
                {resolved ? (
                  <span className={`max-w-[9rem] truncate font-normal ${on ? "text-dash-on-ink/70" : "text-dash-faint"}`}>
                    · {resolved}
                  </span>
                ) : null}
              </button>
            );
          })}
          {shortcuts.map((text) => (
            <span
              key={text}
              className={`${chip} border-dashed border-dash-line-strong pr-1 text-dash-ink`}
            >
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => onChange({ text })}
                disabled={disabled}
                className="max-w-[12rem] truncate"
                title={text}
              >
                {text}
              </button>
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => onRemoveShortcut(text)}
                aria-label={`Quitar el atajo «${text}»`}
                className={`grid size-6 place-items-center rounded-full text-dash-faint hover:bg-dash-hover hover:text-dash-ink ${FOCUS_RING_CLASS}`}
              >
                <HugeiconsIcon icon={Cancel01Icon} size={12} />
              </button>
            </span>
          ))}
          {canSave ? (
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => onSaveShortcut(value)}
              disabled={disabled}
              className={`${chip} border-transparent text-dash-ink underline-offset-2 hover:underline`}
            >
              <HugeiconsIcon icon={BookmarkAdd01Icon} size={14} />
              Guardar como atajo
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** The message as WhatsApp draws it: image, body with the filled values marked, footer, buttons. */
function TemplatePreview({
  template,
  values,
  activeIndex,
}: {
  template: WhatsappTemplateOption;
  values: string[];
  activeIndex: number;
}) {
  return (
    // The bubble keeps WhatsApp's own colors: it previews what the client sees on the phone
    // (content, like the email preview in Contenido), only the frame around it is brand v2.
    <div className="rounded-[20px] border border-dash-line bg-dash-surface-2 p-3">
      <div className="ml-auto max-w-[19rem]">
        <div className="overflow-hidden rounded-2xl rounded-tr-md bg-[#d9fdd3] p-1 text-[13.5px] leading-snug text-[#111b21] shadow-sm dark:bg-[#144d37] dark:text-[#e9edef]">
          {template.headerImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote template image (CDN or Meta sample)
            <img
              src={template.headerImageUrl}
              alt="Imagen del encabezado"
              className="aspect-[1.91/1] w-full rounded-xl object-cover"
              loading="lazy"
            />
          ) : null}
          <div className="px-2 pb-1 pt-1.5">
            {template.headerText ? (
              <p className="mb-1 font-semibold">{template.headerText}</p>
            ) : null}
            <p className="whitespace-pre-wrap break-words">
              {splitBody(template.bodyText).map((part, i) =>
                "text" in part ? (
                  <WhatsAppText key={i} text={part.text} />
                ) : (
                  <mark
                    key={i}
                    className={`rounded px-0.5 text-inherit ${
                      part.variable - 1 === activeIndex
                        ? "bg-sky-300/60 dark:bg-sky-400/35"
                        : values[part.variable - 1]?.trim()
                          ? "bg-black/[0.07] dark:bg-white/10"
                          : "bg-amber-200/80 dark:bg-amber-500/30"
                    }`}
                  >
                    {values[part.variable - 1]?.trim() || `{{${part.variable}}}`}
                  </mark>
                ),
              )}
            </p>
            {template.footerText ? (
              <p className="mt-1.5 text-xs text-black/50 dark:text-white/50">{template.footerText}</p>
            ) : null}
          </div>
        </div>
        {template.buttonTexts.length > 0 ? (
          <div className="mt-1 space-y-1">
            {template.buttonTexts.map((text) => (
              <div
                key={text}
                className="rounded-xl bg-[#d9fdd3] px-3 py-2 text-center text-[13px] font-medium text-sky-700 shadow-sm dark:bg-[#144d37] dark:text-sky-300"
              >
                {text}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
