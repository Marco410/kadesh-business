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
            className="fixed inset-0 z-[80] bg-black/50"
            onClick={() => !sending && onClose()}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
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
      className="pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-dash-line bg-dash-surface shadow-2xl sm:max-w-3xl sm:rounded-3xl"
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
            className="-ml-1 mt-0.5 grid size-9 shrink-0 place-items-center rounded-full text-dash-muted hover:bg-dash-hover hover:text-dash-ink disabled:opacity-50"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 id="start-template-title" className="text-lg font-bold text-dash-ink">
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
          className="-mr-1 grid size-9 shrink-0 place-items-center rounded-full text-dash-muted hover:bg-dash-hover hover:text-dash-ink disabled:opacity-50"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={18} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loadingList ? (
          <p className="p-5 text-sm text-dash-muted">Cargando tus plantillas…</p>
        ) : failed ? (
          <p className="m-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300">
            {payload?.message || "No se pudieron leer las plantillas de Meta"}
          </p>
        ) : templates.length === 0 ? (
          <p className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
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
              <p className="mb-2 text-xs font-medium text-dash-muted">Así le va a llegar</p>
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
          className="h-10 rounded-lg px-4 text-sm font-semibold text-dash-muted hover:bg-dash-hover disabled:opacity-60"
        >
          Cancelar
        </button>
        {currentView === "fill" && selected ? (
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={!canSend}
            className="h-10 rounded-full px-5 text-sm font-semibold text-white shadow-dash-accent dash-grad-accent hover:shadow-dash-accent-lift disabled:cursor-not-allowed disabled:opacity-60"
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
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dash-faint"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Buscar plantilla"
            className="h-10 w-full rounded-full bg-dash-surface-2 pl-9 pr-4 text-sm text-dash-ink placeholder:text-dash-faint focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-[#121212]"
          />
        </label>
      ) : null}

      {templates.length === 0 ? (
        <p className="py-6 text-center text-sm text-dash-muted">Ninguna plantilla coincide.</p>
      ) : (
        <ul className="divide-y divide-dash-line overflow-hidden rounded-2xl border border-dash-line">
          {templates.map((template) => {
            const isLast = template.name === lastTemplate;
            const isSelected = template.name === selectedName;
            return (
              <li key={`${template.name}-${template.language}`}>
                <button
                  type="button"
                  onClick={() => onChoose(template)}
                  title={template.name}
                  className={`flex w-full items-start gap-3 px-3 py-3 text-left transition-colors hover:bg-dash-hover sm:px-4 ${
                    isSelected ? "bg-orange-50 dark:bg-orange-950/25" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl ${
                      template.headerImageUrl
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "bg-dash-surface-2 text-dash-muted dark:bg-[#262626]"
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
                      <span className="text-sm font-semibold text-dash-ink">
                        {prettyTemplateName(template.name)}
                      </span>
                      {isLast ? (
                        <span className="rounded-full bg-orange-100 px-2 text-[11px] font-semibold leading-5 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200">
                          Última usada
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-dash-muted">
                      {template.bodyText}
                    </span>
                    <span className="mt-1 block text-[11px] text-dash-faint">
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
  const chip =
    "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors disabled:opacity-50";

  return (
    <div
      className={`rounded-2xl border p-3 transition-colors ${
        active ? "border-orange-400/70 bg-orange-50/40 dark:bg-orange-950/10" : "border-dash-line"
      }`}
    >
      <label htmlFor={inputId} className="block">
        <span className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-dash-ink">Dato {number}</span>
          {source ? (
            <span className="rounded-full bg-sky-100 px-2 text-[11px] font-medium leading-5 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">
              Se llena con: {source.label}
            </span>
          ) : null}
        </span>
        {around ? (
          <span className="mt-1 block text-xs leading-relaxed text-dash-muted">
            {around.before}
            <mark className="mx-0.5 rounded bg-orange-200/70 px-1 font-semibold text-orange-900 dark:bg-orange-500/25 dark:text-orange-100">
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
        className="mt-2 h-10 w-full rounded-lg border border-dash-line bg-dash-surface px-3 text-sm text-dash-ink placeholder:text-dash-faint focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-60"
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
                    ? "border-sky-400 bg-sky-100 text-sky-900 dark:border-sky-500/60 dark:bg-sky-500/20 dark:text-sky-100"
                    : "border-dash-line text-dash-ink hover:bg-dash-hover"
                }`}
              >
                {s.label}
                {resolved ? (
                  <span className="max-w-[9rem] truncate font-normal text-dash-faint">· {resolved}</span>
                ) : null}
              </button>
            );
          })}
          {shortcuts.map((text) => (
            <span
              key={text}
              className={`${chip} border-dashed border-dash-line pr-1 text-dash-ink`}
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
                className="grid size-6 place-items-center rounded-full text-dash-faint hover:bg-dash-hover hover:text-dash-ink"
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
              className={`${chip} border-transparent text-orange-700 hover:bg-orange-50 dark:text-orange-300 dark:hover:bg-orange-950/30`}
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
    <div className="rounded-2xl bg-dash-surface-2 p-3 [background-image:radial-gradient(var(--dash-line-strong)_1px,transparent_1px)] [background-size:22px_22px] dark:bg-[#141414]">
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
                        ? "bg-orange-300/70 dark:bg-orange-500/40"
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
