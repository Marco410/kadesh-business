"use client";

import { useState, type ReactNode } from "react";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import {
  TECH_BUSINESS_LEAD_QUERY,
  UPDATE_TECH_BUSINESS_LEAD_MUTATION,
  UPDATE_TECH_STATUS_BUSINESS_LEAD_MUTATION,
  CREATE_TECH_STATUS_BUSINESS_LEAD_MUTATION,
  USER_COMPANY_CATEGORIES_QUERY,
  type TechBusinessLeadResponse,
  type TechBusinessLeadVariables,
  type UpdateTechBusinessLeadVariables,
  type UpdateTechBusinessLeadMutation,
  type UpdateTechStatusBusinessLeadVariables,
  type UpdateTechStatusBusinessLeadMutation,
  type CreateTechStatusBusinessLeadVariables,
  type CreateTechStatusBusinessLeadMutation,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import { PLAN_FEATURE_KEYS } from "kadesh/constants/constans";
import { Routes } from "kadesh/core/routes";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  FloppyDiskIcon,
  FolderIcon,
  Mail01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import LeadCrmActions from "./LeadCrmActions";
import LeadDetailCalendar from "./LeadDetailCalendar";
import LeadPipelineNotesFields from "./LeadPipelineNotesFields";
import LeadProjectsModal from "./LeadProjectsModal";
import {
  Field,
  SectionCard,
  WorkStatCell,
  asExternalHref,
  leadInputClassName,
} from "./LeadDetailCard";
import {
  ACCENT_LINK_CLASS,
  CARD_CLASS,
  CARD_TITLE_CLASS,
  CONTACT_PILL_CLASS,
  INK_LINK_CLASS,
  SPINNER_CLASS,
  WHATSAPP_TEXT_CLASS,
} from "./detailLeadStyles";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  GHOST_PILL_CLASS,
  META_CLASS,
  leadSourceToneClass,
} from "../clientesStyles";
import { PipelineStatusDot } from "../PipelineStatusDot";
import { ToneIcon } from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { LeadGoogleInfoCard, LeadInegiInfoCard } from "./LeadSourceInfoCards";
import { GoogleMapsMark, InegiMark } from "../obtener-clientes/SourceMarks";
import { getCategoryLabel } from "../helpers/category";
import { CopyPhoneButton } from "../CopyPhoneButton";
import { sileo } from "sileo";
import { useUser } from "kadesh/utils/UserContext";
import { formatDateShort } from "kadesh/utils/format-date";
import { hasPlanFeature } from "../helpers/plan-features";
import { useSubscription } from "../SubscriptionContext";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { companyLeadStatus } from "kadesh/components/profile/sales/helpers/company-lead-status";

function whatsappDigitsFromPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function SaveLeadButton({
  saving,
  handleSaveLead,
}: {
  saving: boolean;
  handleSaveLead: () => void;
}) {
  return (
    <button
      type="button"
      onClick={handleSaveLead}
      disabled={saving}
      className={cn(ACCENT_PILL_CLASS, "h-11 pr-1 pl-[18px] text-[0.95rem]")}
    >
      {saving ? "Guardando..." : "Guardar cambios"}
      <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
        <HugeiconsIcon icon={FloppyDiskIcon} size={17} strokeWidth={2} />
      </span>
    </button>
  );
}

function SocialRow({
  id,
  label,
  value,
  onChange,
  placeholder,
  readOnly = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  readOnly?: boolean;
}) {
  const href = asExternalHref(value);
  return (
    <div className="flex items-center gap-3 border-b border-dash-line py-2 last:border-0">
      <label htmlFor={id} className="w-20 shrink-0 text-sm text-dash-muted">
        {label}
      </label>
      <input
        id={id}
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={leadInputClassName}
        readOnly={readOnly}
        disabled={readOnly}
      />
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`shrink-0 text-xs font-medium ${ACCENT_LINK_CLASS}`}
        >
          Abrir
        </a>
      ) : null}
    </div>
  );
}

/** One point of the "Fechas" timeline: small dot (ink = this lead's dates, muted = record dates). */
function TimelineItem({
  tone,
  children,
}: {
  tone: "ink" | "muted";
  children: ReactNode;
}) {
  return (
    <li className="relative pb-3 last:pb-0">
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[0.45rem] -left-4 size-[7px] rounded-full ring-[3px] ring-dash-surface",
          tone === "ink" ? "bg-dash-ink" : "bg-dash-line-strong",
        )}
      />
      {children}
    </li>
  );
}


export default function DetailLeadSection() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { subscription } = useSubscription();
  const id = typeof params?.id === "string" ? params.id : "";

  const { data: userCompanyData, loading: companyLoading } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: user?.id ?? "" } },
    skip: !user?.id,
  });

  const companyId = userCompanyData?.user?.company?.id ?? null;
  const canEditLead = can(user, PERMISSION_KEYS.CLIENTES_EDITAR, () => true);

  // Estatus compartido de la empresa (uno por lead): todo el equipo ve y edita el mismo.
  // Nunca null: `status(where:)` es non-null en el schema y un null explícito truena la query.
  const statusWhere =
    companyId != null ? { saasCompany: { id: { equals: companyId } } } : {};

  const salesPersonWhere2 =
    companyId != null ? { company: { id: { equals: companyId } } } : {};

  const queryVariables: TechBusinessLeadVariables = {
    where: { id },
    statusWhere,
    salesPersonWhere2,
  };

  // Espera a la empresa para no pedir el lead sin filtro y volver a pedirlo al llegar.
  const { data, loading, error, refetch: refetchLead } = useQuery<
    TechBusinessLeadResponse,
    TechBusinessLeadVariables
  >(TECH_BUSINESS_LEAD_QUERY, {
    variables: queryVariables,
    skip: !id || companyLoading,
  });

  const [updateLead, { loading: savingLead }] = useMutation<
    UpdateTechBusinessLeadMutation,
    UpdateTechBusinessLeadVariables
  >(UPDATE_TECH_BUSINESS_LEAD_MUTATION, {
    refetchQueries: [{ query: TECH_BUSINESS_LEAD_QUERY, variables: queryVariables }],
  });

  const [updateStatus, { loading: savingStatus }] = useMutation<
    UpdateTechStatusBusinessLeadMutation,
    UpdateTechStatusBusinessLeadVariables
  >(UPDATE_TECH_STATUS_BUSINESS_LEAD_MUTATION, {
    refetchQueries: [{ query: TECH_BUSINESS_LEAD_QUERY, variables: queryVariables }],
  });

  const [createStatus, { loading: creatingStatus }] = useMutation<
    CreateTechStatusBusinessLeadMutation,
    CreateTechStatusBusinessLeadVariables
  >(CREATE_TECH_STATUS_BUSINESS_LEAD_MUTATION, {
    refetchQueries: [{ query: TECH_BUSINESS_LEAD_QUERY, variables: queryVariables }],
  });

  const lead = data?.techBusinessLead ?? null;
  const projectsList = lead?.projects ?? [];
  const projectsCount = projectsList.length;
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false);
  const status = companyLeadStatus(lead?.status);
  const [pipelineStatus, setPipelineStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [facebook, setFacebook] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [xTwitter, setXTwitter] = useState("");
  const [productOffered, setProductOffered] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [hasWebsite, setHasWebsite] = useState<boolean | null>(null);
  const [firstContactDate, setFirstContactDate] = useState("");

  useApplyOnKeyChange(
    [
      lead?.id,
      status?.pipelineStatus,
      status?.notes,
      status?.productOffered,
      status?.firstContactDate,
      lead?.facebook,
      lead?.instagram,
      lead?.tiktok,
      lead?.xTwitter,
      lead?.hasWebsite,
      lead?.websiteUrl,
    ].join("\0"),
    () => {
      if (lead) {
        setPipelineStatus(status?.pipelineStatus ?? "");
        setNotes(status?.notes ?? "");
        setFacebook(lead.facebook ?? "");
        setInstagram(lead.instagram ?? "");
        setTiktok(lead.tiktok ?? "");
        setXTwitter(lead.xTwitter ?? "");
        setProductOffered(status?.productOffered ?? "");
        setHasWebsite(lead.hasWebsite ?? null);
        setFirstContactDate(status?.firstContactDate?.slice(0, 10) ?? "");
        setWebsiteUrl(lead.websiteUrl ?? "");
      }
    },
  );

  if (!id) {
    router.replace(Routes.panel);
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <div className={cn(SPINNER_CLASS, "mx-auto size-10")} />
          <p className="mt-4 text-sm text-dash-muted">
            Cargando cliente...
          </p>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className={cn(CARD_CLASS, "mx-auto mb-12 max-w-3xl p-5")}>
        <p className="text-sm text-dash-ink">
          No se pudo cargar el cliente o no existe.
        </p>
        <button
          type="button"
          onClick={() => router.back()}
          className={cn(GHOST_PILL_CLASS, "mt-4 h-10 px-4 text-sm")}
        >
          Volver a Clientes
        </button>
      </div>
    );
  }

  const leadWhatsappDigits = lead.phone
    ? whatsappDigitsFromPhone(lead.phone)
    : null;
  const isInegi = lead.source === "INEGI";
  const isGoogleMaps = lead.source === "Google Maps";
  const email = lead.email || lead.sourceEstablishment?.email || null;
  const websiteHref = asExternalHref(websiteUrl);

  const saving = savingLead || savingStatus || creatingStatus;
  const notesDirty = notes !== (status?.notes ?? "");

  const persistStatus = async (overrides: {
    pipelineStatus?: string;
    notes?: string;
  } = {}) => {
    const nextPipeline = overrides.pipelineStatus ?? pipelineStatus;
    const nextNotes = overrides.notes ?? notes;
    const statusData: UpdateTechStatusBusinessLeadVariables["data"] = {};
    if (nextPipeline) statusData.pipelineStatus = nextPipeline;
    // notes no admite null en Keystone: omitir o mandar string (incluido "").
    if (overrides.notes !== undefined || nextNotes.trim()) {
      statusData.notes = nextNotes.trim();
    }
    const nextFirstContact = firstContactDate.trim().slice(0, 10);
    if (nextFirstContact) statusData.firstContactDate = nextFirstContact;
    if (productOffered.length > 0) statusData.productOffered = productOffered;

    if (status) {
      await updateStatus({
        variables: { where: { id: status.id }, data: statusData },
      });
      return;
    }

    await createStatus({
      variables: {
        data: {
          businessLead: { connect: { id } },
          ...(companyId ? { saasCompany: { connect: { id: companyId } } } : {}),
          ...statusData,
        },
      },
    });
  };

  const handlePipelineStatusChange = async (value: string) => {
    if (!canEditLead) return;
    if (value === pipelineStatus) return;
    const previous = pipelineStatus;
    setPipelineStatus(value);
    try {
      await persistStatus({ pipelineStatus: value });
      sileo.success({ title: "Estatus actualizado" });
    } catch {
      setPipelineStatus(previous);
      sileo.error({
        title: "No se pudo actualizar el estatus",
        description: "Intenta de nuevo más tarde.",
      });
    }
  };

  const handleSaveNotes = async () => {
    if (!canEditLead) return;
    try {
      await persistStatus({ notes });
      sileo.success({ title: "Notas guardadas" });
    } catch {
      sileo.error({
        title: "No se pudieron guardar las notas",
        description: "Intenta de nuevo más tarde.",
      });
    }
  };

  const handleSaveLead = async () => {
    if (!canEditLead || !id) return;
    try {
      const leadData: UpdateTechBusinessLeadVariables["data"] = {};
      if (facebook.length > 0) leadData.facebook = facebook;
      if (instagram.length > 0) leadData.instagram = instagram;
      if (tiktok.length > 0) leadData.tiktok = tiktok;
      if (xTwitter.length > 0) leadData.xTwitter = xTwitter;
      if (hasWebsite !== undefined && hasWebsite !== null)
        leadData.hasWebsite = hasWebsite;
      if (websiteUrl.length > 0) leadData.websiteUrl = websiteUrl;

      if (Object.keys(leadData).length > 0) {
        await updateLead({
          variables: { where: { id }, data: leadData },
        });
      }

      await persistStatus();
      sileo.success({ title: "Cambios guardados" });
    } catch {
      sileo.error({
        title: "No se pudieron guardar los cambios",
        description: "Intenta de nuevo más tarde.",
      });
    }
  };

  const metaParts = [
    lead.category ? getCategoryLabel(lead.category) : null,
    [lead.city, lead.state].filter(Boolean).join(", ") || null,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto w-full max-w-[1920px] space-y-5 pb-10">
      <header className="space-y-3">
        <button
          type="button"
          onClick={() => router.back()}
          className={`inline-flex items-center gap-1 rounded-sm text-sm text-dash-muted transition-colors hover:text-dash-ink ${FOCUS_RING_CLASS}`}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} aria-hidden="true" />
          Volver a Clientes
        </button>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="min-w-0 max-w-full">
            <div className="flex items-start gap-3 sm:gap-3.5">
              {/* Color layer: a business of the Clientes section, in its blue tone. */}
              <ToneIcon icon={Building03Icon} tone="blue" size="page" />
              <h1 className="min-w-0 font-k-display text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.05] font-extrabold tracking-[-0.028em] break-words text-dash-ink">
                {lead.businessName || "Cliente sin nombre"}
              </h1>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              {pipelineStatus ? (
                <PipelineStatusDot status={pipelineStatus} variant="pill" />
              ) : null}
              <p className={cn(META_CLASS, "flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.7rem]")}>
                {metaParts.map((part) => (
                  <span key={part} className="after:ml-1.5 after:content-['·']">
                    {part}
                  </span>
                ))}
                {lead.source ? (
                  <span
                    className={cn(
                      "inline-flex h-[22px] items-center gap-1 rounded-full px-2",
                      leadSourceToneClass(lead.source),
                    )}
                  >
                    {isInegi ? <InegiMark size={13} /> : null}
                    {isGoogleMaps ? <GoogleMapsMark size={13} /> : null}
                    {lead.source}
                  </span>
                ) : null}
              </p>
            </div>
            {lead.phone || email ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {lead.phone ? (
                  <span className="inline-flex h-8 items-center gap-0.5 rounded-full border border-dash-line-strong bg-dash-surface pr-0.5 pl-3">
                    <a
                      href={`tel:${lead.phone.replace(/\s/g, "")}`}
                      className={`font-k-mono text-[0.8rem] tabular-nums ${INK_LINK_CLASS}`}
                    >
                      {lead.phone}
                    </a>
                    <CopyPhoneButton phone={lead.phone} />
                  </span>
                ) : null}
                {leadWhatsappDigits ? (
                  <a
                    href={`https://wa.me/${leadWhatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Abrir en WhatsApp"
                    className={CONTACT_PILL_CLASS}
                  >
                    <HugeiconsIcon
                      icon={WhatsappIcon}
                      size={15}
                      className={WHATSAPP_TEXT_CLASS}
                      aria-hidden="true"
                    />
                    WhatsApp
                  </a>
                ) : null}
                {email ? (
                  <a href={`mailto:${email}`} title={email} className={CONTACT_PILL_CLASS}>
                    <HugeiconsIcon
                      icon={Mail01Icon}
                      size={15}
                      className="text-dash-muted"
                      aria-hidden="true"
                    />
                    Email
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
          {canEditLead ? (
            <SaveLeadButton saving={saving} handleSaveLead={handleSaveLead} />
          ) : null}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SectionCard
          title="Información de la empresa"
          icon={Building03Icon}
          tone="blue"
          className={isInegi || isGoogleMaps ? "lg:col-span-5" : "lg:col-span-6"}
        >
          <dl>
            <Field label="Empresa" value={lead.businessName} />
            <Field label="Categoría">{getCategoryLabel(lead.category)}</Field>
            <Field label="Teléfono">
              {lead.phone ? (
                <span className="inline-flex items-center gap-1">
                  <a
                    href={`tel:${lead.phone.replace(/\s/g, "")}`}
                    className={`font-k-mono text-[0.82rem] tabular-nums ${INK_LINK_CLASS}`}
                  >
                    {lead.phone}
                  </a>
                  <CopyPhoneButton phone={lead.phone} />
                </span>
              ) : (
                "—"
              )}
            </Field>
            {email ? (
              <Field label="Email">
                <a
                  href={`mailto:${email}`}
                  className={`font-k-mono text-[0.82rem] break-all ${INK_LINK_CLASS}`}
                >
                  {email}
                </a>
              </Field>
            ) : (
              <Field label="Email" value={null} />
            )}
            <Field label="Dirección" value={lead.address} />
            <Field label="Ciudad" value={lead.city} />
            <Field label="Estado" value={lead.state} />
            {lead.country ? <Field label="País" value={lead.country} /> : null}
            <Field label="Oportunidad" value={status?.opportunityLevel} />
            <Field label="Sitio web">
              <span className="inline-flex items-center gap-2">
                <span>{hasWebsite ? "Sí" : "No"}</span>
                {websiteHref ? (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-xs font-medium ${ACCENT_LINK_CLASS}`}
                  >
                    Abrir
                  </a>
                ) : null}
              </span>
            </Field>
            <div className="grid grid-cols-1 items-center gap-x-4 gap-y-1.5 py-2.5 text-sm @[18rem]:grid-cols-[7.5rem_1fr]">
              <label htmlFor="lead-website-url" className="text-dash-muted">
                URL
              </label>
              <input
                id="lead-website-url"
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://..."
                className={leadInputClassName}
                readOnly={!canEditLead}
                disabled={!canEditLead}
              />
            </div>
          </dl>
        </SectionCard>

        {isInegi ? <LeadInegiInfoCard lead={lead} className="lg:col-span-4" /> : null}
        {isGoogleMaps ? <LeadGoogleInfoCard lead={lead} className="lg:col-span-3" /> : null}

        <SectionCard
          title="Presencia y fechas"
          icon={Calendar03Icon}
          tone="violet"
          className={isInegi ? "lg:col-span-3" : isGoogleMaps ? "lg:col-span-4" : "lg:col-span-6"}
        >
          <div className="grid grid-cols-1 gap-5 pb-3">
            <div>
              <p className="mb-1 text-sm font-medium text-dash-soft">Redes</p>
              <SocialRow
                id="lead-facebook"
                label="Facebook"
                value={facebook}
                onChange={setFacebook}
                placeholder="facebook.com/..."
                readOnly={!canEditLead}
              />
              <SocialRow
                id="lead-instagram"
                label="Instagram"
                value={instagram}
                onChange={setInstagram}
                placeholder="instagram.com/..."
                readOnly={!canEditLead}
              />
              <SocialRow
                id="lead-tiktok"
                label="TikTok"
                value={tiktok}
                onChange={setTiktok}
                placeholder="tiktok.com/..."
                readOnly={!canEditLead}
              />
              <SocialRow
                id="lead-xtwitter"
                label="X"
                value={xTwitter}
                onChange={setXTwitter}
                placeholder="x.com/..."
                readOnly={!canEditLead}
              />
            </div>
            <div>
              <p className="mb-2.5 text-sm font-medium text-dash-soft">Fechas</p>
              <ol className="relative ml-1 pl-4 before:absolute before:top-2 before:bottom-2 before:left-[3px] before:w-px before:bg-dash-line">
                <TimelineItem tone="ink">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                    <label htmlFor="lead-first-contact" className="text-sm text-dash-muted">
                      Primer contacto
                    </label>
                    <input
                      id="lead-first-contact"
                      type="date"
                      value={firstContactDate}
                      onChange={(e) => setFirstContactDate(e.target.value)}
                      className={`${leadInputClassName} max-w-[11rem]`}
                      readOnly={!canEditLead}
                      disabled={!canEditLead}
                    />
                  </div>
                </TimelineItem>
                <TimelineItem tone="ink">
                  <p className="text-sm text-dash-muted">Próximo seguimiento</p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(status?.nextFollowUpDate)}
                  </p>
                </TimelineItem>
                <TimelineItem tone="muted">
                  <p className="text-sm text-dash-muted">Alta</p>
                  <p className="text-sm text-dash-ink">
                    {formatDateShort(lead.createdAt, false)}
                  </p>
                </TimelineItem>
                <TimelineItem tone="muted">
                  <p className="text-sm text-dash-muted">Actualizado</p>
                  <p className="text-sm text-dash-ink">{formatDateShort(lead.updatedAt)}</p>
                </TimelineItem>
              </ol>
            </div>
          </div>
        </SectionCard>
      </div>

      <section className={cn(CARD_CLASS, "p-4 sm:p-5")}>
        <h2 className={cn(CARD_TITLE_CLASS, "flex items-center gap-2")}>
          <ToneIcon icon={Briefcase01Icon} tone="amber" size="card" />
          Pipeline y trabajo
        </h2>
        <LeadPipelineNotesFields
          pipelineStatus={pipelineStatus}
          onPipelineStatusChange={(value) => {
            void handlePipelineStatusChange(value);
          }}
          notes={notes}
          onNotesChange={setNotes}
          className="mt-3 min-w-0 p-0"
          saving={savingStatus || creatingStatus}
          notesDirty={notesDirty}
          onSaveNotes={() => {
            void handleSaveNotes();
          }}
          readOnly={!canEditLead}
        />
        {/* One divided strip (like StatsSection): 2 columns on phones, 5 across from md. */}
        <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-dash-line bg-dash-line md:grid-cols-5">
          <WorkStatCell
            label="Proyectos"
            count={projectsCount}
            icon={FolderIcon}
            tone="violet"
            cta="Añadir"
            ariaLabel="Añadir o ver proyectos de este cliente"
            onAction={() => setIsProjectsModalOpen(true)}
          />
          <LeadCrmActions
            leadId={id}
            userId={user?.id ?? ""}
            leadName={lead.businessName ?? undefined}
          />
        </div>
      </section>

      <LeadProjectsModal
        isOpen={isProjectsModalOpen}
        onClose={() => setIsProjectsModalOpen(false)}
        projects={projectsList}
        leadBusinessName={lead?.businessName}
        leadId={id}
        userId={user?.id ?? ""}
        onProjectCreated={() => {
          void refetchLead();
        }}
      />

      {hasPlanFeature(subscription?.planFeatures, PLAN_FEATURE_KEYS.CALENDAR_CRM) ? (
        <LeadDetailCalendar
          leadId={id}
          userId={user?.id ?? ""}
          businessName={lead.businessName ?? ""}
          sellerName={[user?.name, user?.lastName].filter(Boolean).join(" ") || "—"}
        />
      ) : null}
    </div>
  );
}
