"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import {
  USER_COMPANY_CATEGORIES_QUERY,
  type UserCompanyCategoriesResponse,
  type UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import {
  SAAS_PROJECTS_LIST_QUERY,
  type SaasProjectsListResponse,
  type SaasProjectsListVariables,
} from "kadesh/components/profile/sales/proyecto/queries";
import { Routes } from "kadesh/core/routes";
import { formatDateShort } from "kadesh/utils/format-date";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight01Icon, FolderIcon } from "@hugeicons/core-free-icons";
import {
  DashAvatar,
  TONE_TILE_CLASS,
  ToneIcon,
  initialsOf,
  personTone,
} from "kadesh/components/app-shell";
import { cn } from "kadesh/utils/cn";
import { useUser } from "kadesh/utils/UserContext";
import { Role } from "kadesh/constants/constans";
import { can, canViewCompanyWideLeads } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import CreateProjectModal from "./CreateProjectModal";
import { ProjectStatusPill } from "./ProjectStatusPill";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  FOCUS_RING_CLASS,
  META_CLASS,
} from "../clientesStyles";
import {
  quotationRowClass,
  quotationTableWrapClass,
  quotationTdClass,
  quotationThClass,
} from "../quotations/quotation-table-classes";

type ProjectRow = SaasProjectsListResponse["saasProjects"][number];

function ProjectsSkeleton() {
  return (
    <div className={quotationTableWrapClass} aria-hidden>
      <div className="hidden h-11 border-b border-dash-line bg-dash-surface-2 md:block" />
      <div className="divide-y divide-dash-line">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex h-[76px] flex-col justify-center gap-2 px-3.5 md:h-14 md:px-4">
            <div className="dash-shimmer h-3 w-full max-w-md rounded-full" />
            <div className="dash-shimmer h-2.5 w-32 rounded-full md:hidden" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Phone row: name + client on the left, status on the right, service · start date in mono below. */
function ProjectListItem({ project }: { project: ProjectRow }) {
  const meta = [
    project.serviceType,
    project.startDate ? formatDateShort(project.startDate, false) : null,
  ].filter(Boolean);
  const responsibleName = project.responsible?.name ?? null;
  return (
    <li>
      <Link
        href={Routes.panelProject(project.id)}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 px-3.5 py-3.5 text-left transition-colors hover:bg-dash-hover",
          FOCUS_RING_CLASS,
        )}
      >
        <span className="min-w-0">
          <span className="block truncate font-semibold text-dash-ink">{project.name}</span>
          {project.businessLead?.businessName ? (
            <span className="mt-0.5 block truncate text-[0.84rem] text-dash-soft">
              {project.businessLead.businessName}
            </span>
          ) : null}
        </span>
        {project.status ? (
          <ProjectStatusPill status={project.status} size="sm" className="justify-self-end" />
        ) : (
          <span />
        )}
        <span className="min-w-0 truncate font-k-mono text-[0.72rem] text-dash-muted">
          {meta.length ? meta.join(" · ") : null}
        </span>
        {responsibleName ? (
          <span className="inline-flex items-center justify-self-end">
            <span className="sr-only">Creado por: {responsibleName}</span>
            {/* 22px person tile (DashAvatar's smallest size is 32px, too tall for this row). */}
            <span
              aria-hidden="true"
              className={cn(
                "grid size-[22px] place-items-center rounded-full text-[9px] font-bold tracking-[-0.02em]",
                TONE_TILE_CLASS[personTone(project.responsible?.id ?? responsibleName)],
              )}
            >
              {initialsOf(responsibleName)}
            </span>
          </span>
        ) : null}
      </Link>
    </li>
  );
}

interface ProyectosSectionProps {
  userId: string;
}

export default function ProyectosSection({ userId }: ProyectosSectionProps) {
  const { user } = useUser();
  const isAdminCompany =
    user?.roles?.some((r) => r.name === Role.ADMIN_COMPANY) ?? false;
  const canSeeCompanyProjects = canViewCompanyWideLeads(user);
  const canCreateProject = can(user, PERMISSION_KEYS.PROYECTOS_CREAR, () => true);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !userId,
  });

  const companyId = userData?.user?.company?.id ?? null;

  const whereClause =
    companyId == null
      ? {}
      : canSeeCompanyProjects || isAdminCompany
        ? { company: { id: { equals: companyId } } }
        : {
            company: { id: { equals: companyId } },
            responsible: { id: { equals: userId } },
          };

  const { data: projectsData, loading, refetch: refetchProjects } = useQuery<
    SaasProjectsListResponse,
    SaasProjectsListVariables
  >(SAAS_PROJECTS_LIST_QUERY, {
    variables: { where: whereClause },
    skip: !companyId,
  });

  const projects = projectsData?.saasProjects ?? [];
  const companyName = userData?.user?.company?.name ?? null;
  const router = useRouter();
  const isEmpty = !loading && projects.length === 0;
  const openRow = (id: string) => router.push(Routes.panelProject(id));

  // The one strong-orange action of the screen: in the header with rows, in the empty card without.
  const createButton = canCreateProject ? (
    <button
      type="button"
      onClick={() => setIsCreateProjectOpen(true)}
      className={cn(ACCENT_PILL_CLASS, "h-11 pr-1 pl-[18px] text-[0.95rem]")}
    >
      Crear proyecto
      <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
        <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
      </span>
    </button>
  ) : null;

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Proyectos = violet). */}
          <ToneIcon icon={FolderIcon} tone="violet" size="page" />
          <h2 className="font-k-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-extrabold tracking-[-0.035em] text-dash-ink">
            Proyectos
          </h2>
        </div>
        <p className={cn(META_CLASS, "mt-2.5 text-[0.7rem]")}>
          {companyName ?? "Tu empresa"}
          {companyId && (canSeeCompanyProjects || isAdminCompany)
            ? " · Todos los proyectos de la empresa"
            : ""}
          {companyId && !loading
            ? ` · ${projects.length} ${projects.length === 1 ? "proyecto" : "proyectos"}`
            : ""}
        </p>
      </div>
      {companyId && !loading && !isEmpty ? (
        <div className="flex shrink-0 items-center">{createButton}</div>
      ) : null}
    </div>
  );

  if (!companyId) {
    return (
      <div className="space-y-5">
        {header}
        <div className="rounded-[20px] border border-dash-line bg-dash-surface p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-dash-muted">
            No se pudo cargar la empresa. Los proyectos se listan por empresa.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div role="region" aria-label="Lista de proyectos" className="space-y-5">
      {header}

      {loading ? (
        <div aria-busy="true" aria-live="polite">
          <span className="sr-only">Cargando proyectos...</span>
          <ProjectsSkeleton />
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center rounded-[20px] border border-dash-line bg-dash-surface px-6 py-12 text-center sm:py-16">
          <ToneIcon icon={FolderIcon} tone="violet" size="page" />
          <h4 className="mt-4 font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
            Sin proyectos
          </h4>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-dash-muted">
            {canCreateProject
              ? 'Crea un proyecto desde aquí o desde una propuesta con estado "Comprada".'
              : "Aún no tienes proyectos creados."}
          </p>
          {createButton ? <div className="mt-5">{createButton}</div> : null}
        </div>
      ) : (
        <div className={quotationTableWrapClass}>
          {/* <md: one compact item per project. */}
          <ul className="divide-y divide-dash-line md:hidden">
            {projects.map((p) => (
              <ProjectListItem key={p.id} project={p} />
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className={quotationThClass}>Proyecto</th>
                  <th className={quotationThClass}>Cliente</th>
                  <th className={quotationThClass}>Servicio</th>
                  <th className={quotationThClass}>Inicio</th>
                  <th className={quotationThClass}>Creado por</th>
                  <th className={quotationThClass}>Estado</th>
                  <th className={`${quotationThClass} w-12`}>
                    <span className="sr-only">Abrir</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr
                    key={p.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => openRow(p.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openRow(p.id);
                      }
                    }}
                    className={cn(quotationRowClass, "group")}
                  >
                    <td className={cn(quotationTdClass, "font-semibold text-dash-ink")}>
                      <span className="block max-w-[16rem] truncate lg:max-w-[20rem]">{p.name}</span>
                    </td>
                    <td className={quotationTdClass}>
                      <span className="block max-w-[14rem] truncate">
                        {p.businessLead?.businessName ?? <span className="text-dash-faint">—</span>}
                      </span>
                    </td>
                    <td className={quotationTdClass}>
                      <span className="block max-w-[10rem] truncate">
                        {p.serviceType ?? <span className="text-dash-faint">—</span>}
                      </span>
                    </td>
                    <td
                      className={cn(
                        quotationTdClass,
                        "font-k-mono text-[0.78rem] whitespace-nowrap text-dash-muted",
                      )}
                    >
                      {p.startDate ? formatDateShort(p.startDate, false) : "—"}
                    </td>
                    <td className={quotationTdClass}>
                      {p.responsible?.name ? (
                        <span className="inline-flex max-w-[12rem] items-center gap-2">
                          <DashAvatar
                            name={p.responsible.name}
                            tone="person"
                            toneKey={p.responsible.id}
                          />
                          <span className="truncate">{p.responsible.name}</span>
                        </span>
                      ) : (
                        <span className="text-dash-faint">—</span>
                      )}
                    </td>
                    <td className={quotationTdClass}>
                      {p.status ? (
                        <ProjectStatusPill status={p.status} />
                      ) : (
                        <span className="text-dash-faint">—</span>
                      )}
                    </td>
                    <td className={cn(quotationTdClass, "text-right")}>
                      <span className="inline-grid size-8 place-items-center rounded-full text-dash-muted transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:text-dash-ink">
                        <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CreateProjectModal
        proposalId={null}
        userId={userId}
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
        onSuccess={async () => {
          await refetchProjects();
          setIsCreateProjectOpen(false);
        }}
      />
    </div>
  );
}
