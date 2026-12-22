"use client";

import { useState } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useQuery, useMutation } from "@apollo/client";
import {
  SAAS_PROJECT_QUERY,
  UPDATE_SAAS_PROJECT_MUTATION,
  type SaasProjectQueryResponse,
  type SaasProjectQueryVariables,
  type UpdateSaasProjectVariables,
  type UpdateSaasProjectMutation,
} from "kadesh/components/profile/sales/proyecto/queries";
import { PROJECT_STATUS_OPTIONS } from "kadesh/constants/constans";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Building03Icon,
  Edit01Icon,
  FileIcon,
  FolderIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { getCategoryLabel } from "../helpers/category";
import { sileo } from "sileo";
import { useUser } from "kadesh/utils/UserContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { DashAvatar, ToneIcon, type AppTone } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
} from "../clientesStyles";
import {
  ACCENT_LINK_CLASS,
  CARD_CLASS,
  CARD_TITLE_CLASS,
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  REQUIRED_MARK_CLASS,
} from "../detail_lead/detailLeadStyles";
import { Field } from "../detail_lead/LeadDetailCard";
import {
  quotationFadeUp,
  quotationMotionTransition,
  quotationStagger,
} from "../quotations/motion";
import { ProjectStatusPill } from "./ProjectStatusPill";

/** Card of the detail: surface, 20px radius, mono title with a 22px tone tile (color layer). */
function SectionCard({
  title,
  icon,
  tone,
  action,
  className,
  children,
}: {
  title: string;
  icon: IconSvgElement;
  tone: AppTone;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("@container", CARD_CLASS, className)}>
      <div className="flex min-h-[54px] flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-5">
        <h2 className={cn(CARD_TITLE_CLASS, "flex items-center gap-2")}>
          <ToneIcon icon={icon} tone={tone} size="card" />
          {title}
        </h2>
        {action}
      </div>
      <div className="px-4 pt-2 pb-4 sm:px-5">{children}</div>
    </section>
  );
}

function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value);
}

/** Convierte fecha (ISO o YYYY-MM-DD) a YYYY-MM-DD para input type="date". */
function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 10);
}

const inputClassName = `${INPUT_CLASS} min-h-11 sm:min-h-10`;
const labelClassName = FORM_LABEL_CLASS;
/** Small ghost pill for a card action ("Editar", "Ver ficha del lead"). */
const cardActionClass = cn(GHOST_PILL_CLASS, "h-9 px-3.5 text-[0.8rem]");

/** Centered message for the invalid, error and not-found states. */
function DetailMessage({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center">
      <ToneIcon icon={FolderIcon} tone="violet" size="page" />
      <p className="mt-4 text-sm leading-relaxed text-dash-muted">{children}</p>
      {action}
    </main>
  );
}

export default function ProjectDetailSection() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const canEditProject = can(user, PERMISSION_KEYS.PROYECTOS_EDITAR, () => true);
  const id = typeof params?.id === "string" ? params.id : "";

  const reduce = useReducedMotion();
  const fadeUp = quotationFadeUp(reduce);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [status, setStatus] = useState("");
  const [description, setDescription] = useState("");
  const [urlData, setUrlData] = useState("");
  const [startDate, setStartDate] = useState("");
  const [estimatedEndDate, setEstimatedEndDate] = useState("");

  const { data, loading, error, refetch } = useQuery<
    SaasProjectQueryResponse,
    SaasProjectQueryVariables
  >(SAAS_PROJECT_QUERY, {
    variables: { where: { id } },
    skip: !id,
  });

  const project = data?.saasProject ?? null;

  useApplyOnKeyChange(
    [
      project?.id,
      project?.name,
      project?.serviceType,
      project?.status,
      project?.description,
      project?.urlData,
      project?.startDate,
      project?.estimatedEndDate,
    ].join("\0"),
    () => {
      if (!project) return;
      setName(project.name ?? "");
      setServiceType(project.serviceType ?? "");
      setStatus(project.status ?? "");
      setDescription(project.description ?? "");
      setUrlData(project.urlData ?? "");
      setStartDate(toDateInputValue(project.startDate));
      setEstimatedEndDate(toDateInputValue(project.estimatedEndDate));
    },
  );

  const [updateProject, { loading: saving }] = useMutation<
    UpdateSaasProjectMutation,
    UpdateSaasProjectVariables
  >(UPDATE_SAAS_PROJECT_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Proyecto actualizado." });
      setIsEditing(false);
      refetch();
    },
    onError: (err) => {
      sileo.error({ title: friendlyErrorText(err, "Error al guardar.") });
    },
  });

  function handleStartEdit() {
    if (!canEditProject) return;
    if (project) {
      setName(project.name ?? "");
      setServiceType(project.serviceType ?? "");
      setStatus(project.status ?? "");
      setDescription(project.description ?? "");
      setUrlData(project.urlData ?? "");
      setStartDate(toDateInputValue(project.startDate));
      setEstimatedEndDate(toDateInputValue(project.estimatedEndDate));
      setIsEditing(true);
    }
  }

  function handleCancelEdit() {
    if (project) {
      setName(project.name ?? "");
      setServiceType(project.serviceType ?? "");
      setStatus(project.status ?? "");
      setDescription(project.description ?? "");
      setUrlData(project.urlData ?? "");
      setStartDate(toDateInputValue(project.startDate));
      setEstimatedEndDate(toDateInputValue(project.estimatedEndDate));
    }
    setIsEditing(false);
  }

  function handleSave() {
    if (!canEditProject || !id) return;
    updateProject({
      variables: {
        where: { id },
        data: {
          name: name.trim() || null,
          serviceType: serviceType.trim() || null,
          status: status || null,
          description: description.trim() || null,
          urlData: urlData.trim() || null,
          startDate: startDate || null,
          estimatedEndDate: estimatedEndDate || null,
        },
      },
    });
  }

  if (!id) {
    return <DetailMessage>ID de proyecto no válido.</DetailMessage>;
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-5 pb-8" aria-busy="true">
        <span className="sr-only">Cargando proyecto</span>
        <div className="dash-shimmer h-4 w-48 rounded-full" />
        <div className="flex items-center gap-3">
          <div className="dash-shimmer size-12 rounded-[15px]" />
          <div className="dash-shimmer h-10 w-64 max-w-[60vw] rounded-xl" />
        </div>
        <div className="h-24 rounded-[20px] border border-dash-line bg-dash-surface" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-72 rounded-[20px] border border-dash-line bg-dash-surface" />
          <div className="h-72 rounded-[20px] border border-dash-line bg-dash-surface" />
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <DetailMessage
        action={
          <button
            type="button"
            onClick={() => router.back()}
            className={cn(GHOST_PILL_CLASS, "mt-5 h-10 px-4 text-sm")}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            Volver
          </button>
        }
      >
        {friendlyErrorText(error, "No se encontró el proyecto.")}
      </DetailMessage>
    );
  }

  const headerStatus = isEditing ? status : project.status;
  const headerMeta = [
    isEditing ? serviceType : project.serviceType,
    (isEditing ? startDate : project.startDate)
      ? formatDateShort(
          isEditing
            ? startDate
              ? `${startDate}T12:00:00`
              : ""
            : (project.startDate ?? ""),
          false,
        )
      : null,
  ].filter(Boolean);
  const responsibleName = project.responsible?.name ?? null;

  // Key dates strip (and the source proposal amount when there is one): mono labels,
  // Inter Tight numerals, like the Cotizaciones totals strip.
  const strip: { label: string; value: string; tone?: AppTone }[] = [
    {
      label: "Inicio",
      value: project.startDate ? formatDateShort(project.startDate, false) : "—",
    },
    {
      label: "Fin estimado",
      value: project.estimatedEndDate
        ? formatDateShort(project.estimatedEndDate, false)
        : "—",
    },
    ...(project.proposal
      ? [
          {
            label: "Monto",
            value: formatCurrency(project.proposal.amount),
            tone: "amber" as const,
          },
        ]
      : []),
  ];

  return (
    <motion.main
      className="mx-auto w-full max-w-5xl space-y-5 pb-8"
      variants={quotationStagger(reduce)}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={fadeUp} transition={quotationMotionTransition(reduce)}>
        <Link
          href={
            project.businessLead?.id
              ? Routes.panelLead(project.businessLead.id)
              : "/panel"
          }
          className={`inline-flex min-h-11 max-w-full items-center gap-1 rounded-sm text-sm text-dash-muted transition-colors hover:text-dash-ink sm:min-h-0 ${FOCUS_RING_CLASS}`}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} aria-hidden="true" className="shrink-0" />
          <span className="truncate">
            {project.businessLead?.businessName
              ? `Volver al lead: ${project.businessLead.businessName}`
              : "Volver al panel"}
          </span>
        </Link>
      </motion.div>

      <motion.header
        variants={fadeUp}
        transition={quotationMotionTransition(reduce)}
        className="min-w-0"
      >
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Proyectos = violet). */}
          <ToneIcon icon={FolderIcon} tone="violet" size="page" />
          <h1 className="min-w-0 font-k-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.05] font-extrabold tracking-[-0.028em] break-words text-dash-ink">
            {isEditing ? name || "Proyecto" : project.name}
          </h1>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          {headerStatus || isEditing ? (
            <ProjectStatusPill status={headerStatus} />
          ) : null}
          {headerMeta.length ? (
            <p className={cn(META_CLASS, "text-[0.7rem]")}>{headerMeta.join(" · ")}</p>
          ) : null}
        </div>
        {responsibleName ? (
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-dash-soft">
            <DashAvatar
              name={responsibleName}
              tone="person"
              toneKey={project.responsible?.id}
              size="sm"
            />
            <span>
              <span className="text-dash-muted">Responsable · </span>
              {responsibleName}
            </span>
          </p>
        ) : null}
      </motion.header>

      <motion.dl
        variants={fadeUp}
        transition={quotationMotionTransition(reduce)}
        className={cn(
          "overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface sm:grid",
          strip.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {/* Phones: one row per value (label left, value right). From sm: stacked cells. */}
        {strip.map((cell, index) => (
          <div
            key={cell.label}
            className={cn(
              "flex min-w-0 items-baseline justify-between gap-3 px-4 py-3 sm:block sm:px-[18px] sm:py-4",
              index < strip.length - 1 && "border-b border-dash-line sm:border-r sm:border-b-0",
              cell.tone === "amber" && "bg-tint-amber",
            )}
          >
            <dt
              className={cn(
                "font-k-mono text-[0.64rem] font-medium uppercase tracking-[0.07em]",
                cell.tone === "amber" ? "text-tint-amber-fg" : "text-dash-muted",
              )}
            >
              {cell.label}
            </dt>
            <dd className="truncate font-k-display text-[1.15rem] leading-none font-bold tracking-[-0.03em] tabular-nums text-dash-ink sm:mt-2 sm:text-[1.4rem]">
              {cell.value}
            </dd>
          </div>
        ))}
      </motion.dl>

      <motion.div
        variants={fadeUp}
        transition={quotationMotionTransition(reduce)}
        className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2"
      >
        <SectionCard
          title="Información general"
          icon={FolderIcon}
          tone="violet"
          action={
            !isEditing && canEditProject ? (
              <button type="button" onClick={handleStartEdit} className={cardActionClass}>
                <HugeiconsIcon icon={Edit01Icon} size={15} />
                Editar
              </button>
            ) : null
          }
        >
          {isEditing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSave();
              }}
              className="space-y-4 pt-2"
            >
              <div>
                <label htmlFor="project-edit-name" className={labelClassName}>
                  Nombre <span className={REQUIRED_MARK_CLASS}>*</span>
                </label>
                <input
                  id="project-edit-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClassName}
                  placeholder="Nombre del proyecto"
                />
              </div>
              <div>
                <label
                  htmlFor="project-edit-serviceType"
                  className={labelClassName}
                >
                  Tipo de servicio
                </label>
                <input
                  id="project-edit-serviceType"
                  type="text"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className={inputClassName}
                  placeholder="Ej. Desarrollo web, Remodelación"
                />
              </div>
              <div>
                <label htmlFor="project-edit-status" className={labelClassName}>
                  Estado
                </label>
                <select
                  id="project-edit-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClassName}
                >
                  {PROJECT_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="project-edit-description"
                  className={labelClassName}
                >
                  Descripción
                </label>
                <textarea
                  id="project-edit-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="Descripción o alcance"
                />
              </div>
              <div>
                <label
                  htmlFor="project-edit-urlData"
                  className={labelClassName}
                >
                  Enlace a carpeta en la nube
                </label>
                <input
                  id="project-edit-urlData"
                  type="url"
                  value={urlData}
                  onChange={(e) => setUrlData(e.target.value)}
                  className={inputClassName}
                  placeholder="https://drive.google.com/... o link a Dropbox, OneDrive, etc."
                />
              </div>
              <div className="grid grid-cols-1 gap-4 @[26rem]:grid-cols-2">
                <div>
                  <label
                    htmlFor="project-edit-startDate"
                    className={labelClassName}
                  >
                    Fecha de inicio
                  </label>
                  <input
                    id="project-edit-startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label
                    htmlFor="project-edit-estimatedEndDate"
                    className={labelClassName}
                  >
                    Fecha estimada de fin
                  </label>
                  <input
                    id="project-edit-estimatedEndDate"
                    type="date"
                    value={estimatedEndDate}
                    onChange={(e) => setEstimatedEndDate(e.target.value)}
                    className={inputClassName}
                  />
                </div>
              </div>
              {/* The one strong-orange action of this screen is «Guardar» (split pill, ink circle). */}
              <div className="flex flex-col-reverse gap-3 border-t border-dash-line pt-4 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className={cn(GHOST_PILL_CLASS, "h-11 px-4 text-sm")}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || !name.trim()}
                  className={cn(ACCENT_PILL_CLASS, "h-11 justify-between pr-1 pl-[18px] text-[0.95rem]")}
                >
                  {saving ? "Guardando…" : "Guardar"}
                  <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
                    <HugeiconsIcon icon={Tick02Icon} size={17} strokeWidth={2} />
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <dl>
              <Field label="Nombre" value={project.name} />
              <Field label="Tipo de servicio" value={project.serviceType} />
              <Field label="Estado">
                {project.status ? <ProjectStatusPill status={project.status} size="sm" /> : "—"}
              </Field>
              <Field label="Descripción" value={project.description} />
              {project.urlData ? (
                <Field label="Carpeta en la nube">
                  <a
                    href={project.urlData}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(ACCENT_LINK_CLASS, "font-medium break-all")}
                  >
                    Abrir carpeta →
                  </a>
                </Field>
              ) : (
                <Field label="Carpeta en la nube" value={null} />
              )}
              {/* Inicio and Fin estimado live in the strip above; Responsable in the header. */}
            </dl>
          )}
        </SectionCard>

        <div className="grid min-w-0 grid-cols-1 gap-4">
          {project.businessLead && (
            <SectionCard
              title="Cliente / Lead"
              icon={Building03Icon}
              tone="blue"
              action={
                project.businessLead.id ? (
                  <Link
                    href={Routes.panelLead(project.businessLead.id)}
                    className={cardActionClass}
                  >
                    Ver ficha del lead
                    <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                  </Link>
                ) : null
              }
            >
              <dl>
                <Field
                  label="Negocio"
                  value={project.businessLead.businessName}
                />
                <Field
                  label="Categoría"
                  value={getCategoryLabel(project.businessLead.category)}
                />
                <Field label="Ciudad" value={project.businessLead.city} />
                <Field label="País" value={project.businessLead.country} />
              </dl>
            </SectionCard>
          )}

          {project.proposal && (
            <SectionCard title="Propuesta origen" icon={FileIcon} tone="amber">
              <dl>
                {/* Monto lives in the strip above (amber cell). */}
                <Field label="Estado" value={project.proposal.status} />
                <Field label="Producto" value={project.proposal.product} />
                <Field
                  label="Fecha envío"
                  value={
                    project.proposal.sentDate
                      ? formatDateShort(project.proposal.sentDate, false)
                      : null
                  }
                />
                <Field label="Vendedor">
                  {project.proposal.assignedSeller?.name ? (
                    <span className="inline-flex items-center gap-2">
                      <DashAvatar
                        name={project.proposal.assignedSeller.name}
                        tone="person"
                        toneKey={project.proposal.assignedSeller.id}
                        size="sm"
                      />
                      {project.proposal.assignedSeller.name}
                    </span>
                  ) : (
                    "—"
                  )}
                </Field>
                {project.proposal.fileOrUrl && (
                  <Field label="Archivo / enlace">
                    <a
                      href={project.proposal.fileOrUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(ACCENT_LINK_CLASS, "font-medium break-all")}
                    >
                      {project.proposal.fileOrUrl}
                    </a>
                  </Field>
                )}
                {project.proposal.notes && (
                  <Field label="Notas" value={project.proposal.notes} />
                )}
              </dl>
            </SectionCard>
          )}
        </div>
      </motion.div>

      <motion.p
        variants={fadeUp}
        transition={quotationMotionTransition(reduce)}
        className="font-k-mono text-[0.7rem] text-dash-faint"
      >
        Creado:{" "}
        {project.createdAt ? formatDateShort(project.createdAt, true) : "—"}
        {project.updatedAt && (
          <> · Actualizado: {formatDateShort(project.updatedAt, true)}</>
        )}
      </motion.p>
    </motion.main>
  );
}
