"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { useStableQuery } from "kadesh/providers/useStableQuery";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowUpRight01Icon,
  Delete02Icon,
  FileIcon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { TONE_TILE_CLASS, ToneIcon } from "kadesh/components/app-shell";
import { formatDate } from "kadesh/utils/format-date";
import { USER_COMPANY_CATEGORIES_QUERY } from "kadesh/components/profile/sales/queries";
import type {
  UserCompanyCategoriesResponse,
  UserCompanyCategoriesVariables,
} from "kadesh/components/profile/sales/queries";
import {
  TECH_FILES_QUERY,
  CREATE_TECH_FILE_MUTATION,
  DELETE_TECH_FILE_MUTATION,
  TECH_FILE_CATEGORIES,
  type TechFilesQueryVariables,
  type TechFilesQueryResponse,
  type TechFileItem,
  type CreateTechFileVariables,
  type CreateTechFileResponse,
  type DeleteTechFileVariables,
  type DeleteTechFileResponse,
} from "kadesh/components/profile/sales/archivos/queries";
import { useUser } from "kadesh/utils/UserContext";
import { Role } from "kadesh/constants/constans";
import { can } from "kadesh/components/profile/usuarios/can";
import { PERMISSION_KEYS } from "kadesh/components/profile/usuarios/permissions";
import { sileo } from "sileo";
import { friendlyErrorText } from "kadesh/utils/errorText";
import { cn } from "kadesh/utils/cn";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  CARD_HEADING_CLASS,
  CATEGORY_CHIP_CLASS,
  FILE_KIND,
  FILE_NAME_CLASS,
  FILE_NAME_WRAP_CLASS,
  FILE_TILE_CLASS,
  FORM_LABEL_CLASS,
  INPUT_CLASS,
  META_CLASS,
  PADDED_CARD_CLASS,
  PAGE_TITLE_CLASS,
  REQUIRED_MARK_CLASS,
  ROW_DANGER_BUTTON_CLASS,
  ROW_ICON_BUTTON_CLASS,
  ROW_META_CLASS,
  SECTION_TONE,
  SELECT_CLASS,
  TABLE_WRAP_CLASS,
  TD_CLASS,
  TH_CLASS,
  dropzoneClass,
  fileKindOf,
  type FileKind,
} from "kadesh/components/profile/sales/archivos/archivosStyles";

/** Mono meta under the title, from the list already loaded (no extra request). */
function headerMeta(kinds: FileKind[]): string {
  const total = kinds.length;
  const count = (kind: FileKind) => kinds.filter((k) => k === kind).length;
  const parts: Array<[number, string, string]> = [
    [count("pdf"), "PDF", "PDF"],
    [count("doc"), "documento", "documentos"],
    [count("sheet"), "hoja", "hojas"],
    [count("image"), "imagen", "imágenes"],
  ];
  return [
    `${total} ${total === 1 ? "archivo" : "archivos"}`,
    ...parts.filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`),
  ].join(" · ");
}

interface ArchivosSectionProps {
  userId: string;
}

export default function ArchivosSection({ userId }: ArchivosSectionProps) {
  const { user } = useUser();
  const isAdminCompany = user?.roles?.some((r) => r.name === Role.ADMIN_COMPANY) ?? false;
  const canUpload = can(user, PERMISSION_KEYS.ARCHIVOS_SUBIR, () => isAdminCompany);
  const canDelete = can(user, PERMISSION_KEYS.ARCHIVOS_ELIMINAR, () => isAdminCompany);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(TECH_FILE_CATEGORIES[0].value);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: userData } = useStableQuery<
    UserCompanyCategoriesResponse,
    UserCompanyCategoriesVariables
  >(USER_COMPANY_CATEGORIES_QUERY, {
    variables: { where: { id: userId } },
    skip: !userId,
  });

  const companyId = userData?.user?.company?.id ?? null;

  const { data: filesData, loading: loadingFiles, refetch: refetchFiles } = useQuery<
    TechFilesQueryResponse,
    TechFilesQueryVariables
  >(TECH_FILES_QUERY, {
    variables: {
      where: { company: { id: { equals: companyId ?? "" } } },
    },
    skip: !companyId,
  });

  const [createTechFile] = useMutation<CreateTechFileResponse, CreateTechFileVariables>(
    CREATE_TECH_FILE_MUTATION,
    {
      refetchQueries: [
        {
          query: TECH_FILES_QUERY,
          variables: {
            where: { company: { id: { equals: companyId ?? "" } } },
          },
        },
      ],
    }
  );

  const [deleteTechFile] = useMutation<DeleteTechFileResponse, DeleteTechFileVariables>(
    DELETE_TECH_FILE_MUTATION,
    {
      refetchQueries: [
        {
          query: TECH_FILES_QUERY,
          variables: {
            where: { company: { id: { equals: companyId ?? "" } } },
          },
        },
      ],
    }
  );

  const files: TechFileItem[] = filesData?.techFiles ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      sileo.warning({ title: "Necesitas tener una empresa asociada para subir archivos." });
      return;
    }
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    if (!trimmedTitle) {
      sileo.warning({ title: "El nombre del archivo es obligatorio." });
      return;
    }
    if (!trimmedDescription) {
      sileo.warning({ title: "La descripción es obligatoria." });
      return;
    }
    if (!selectedFile) {
      sileo.warning({ title: "Selecciona un archivo para subir." });
      return;
    }
    setUploading(true);
    try {
      await createTechFile({
        variables: {
          data: {
            title: trimmedTitle,
            description: trimmedDescription,
            category: category || TECH_FILE_CATEGORIES[0].value,
            file: { upload: selectedFile },
            company: { connect: { id: companyId } },
          },
        },
      });
      sileo.success({ title: "Archivo subido correctamente" });
      setTitle("");
      setDescription("");
      setCategory(TECH_FILE_CATEGORIES[0].value);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      refetchFiles();
    } catch (err) {
      sileo.error({
        title: "No se pudo subir el archivo",
        description: friendlyErrorText(err, "Intenta de nuevo más tarde."),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!id) return;
    setDeletingId(id);
    try {
      await deleteTechFile({ variables: { where: { id } } });
      sileo.success({ title: "Archivo eliminado" });
      refetchFiles();
    } catch (err) {
      sileo.error({
        title: "No se pudo eliminar el archivo",
        description: friendlyErrorText(err, "Intenta de nuevo."),
      });
    } finally {
      setDeletingId(null);
    }
  };

  if (!companyId) {
    return (
      <div className={PADDED_CARD_CLASS}>
        <div className="flex items-start gap-4">
          <ToneIcon icon={FileIcon} tone={SECTION_TONE} size="page" />
          <div className="min-w-0">
            <h3 className={CARD_HEADING_CLASS}>Sin empresa asociada</h3>
            <p className="mt-1 text-sm leading-relaxed text-dash-muted">
              Asocia una empresa a tu cuenta para poder subir y gestionar archivos (PDF, DOC, etc.).
            </p>
          </div>
        </div>
      </div>
    );
  }

  const rows = files.map((file) => {
    const kind = fileKindOf(file.file?.url);
    return {
      file,
      kind,
      categoryLabel:
        TECH_FILE_CATEGORIES.find((opt) => opt.value === file.category)?.label ?? file.category,
    };
  });
  type RowView = (typeof rows)[number];
  const showMeta = !loadingFiles && files.length > 0;

  const fileTile = (view: RowView) => {
    const meta = FILE_KIND[view.kind];
    return (
      <span aria-hidden="true" className={cn(FILE_TILE_CLASS, TONE_TILE_CLASS[meta.tone])}>
        <HugeiconsIcon icon={meta.icon} size={17} strokeWidth={1.8} />
      </span>
    );
  };

  const rowActions = (view: RowView) => (
    <span className="flex shrink-0 items-center gap-2">
      {view.file.file?.url && (
        <a
          href={view.file.file.url}
          target="_blank"
          rel="noopener noreferrer"
          className={ROW_ICON_BUTTON_CLASS}
          aria-label={`Ver ${view.file.title}`}
          title="Ver"
        >
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={17} strokeWidth={1.8} />
        </a>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={() => handleDelete(view.file.id)}
          disabled={deletingId === view.file.id}
          className={ROW_DANGER_BUTTON_CLASS}
          aria-label="Eliminar archivo"
          title="Eliminar"
        >
          {deletingId === view.file.id ? (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
          ) : (
            <HugeiconsIcon icon={Delete02Icon} size={17} strokeWidth={1.8} />
          )}
        </button>
      )}
    </span>
  );

  return (
    <div className="min-w-0 space-y-6">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Color layer: section tone and icon = the sidebar's (Archivos = amber). */}
          <ToneIcon icon={FileIcon} tone={SECTION_TONE} size="page" />
          <h2 className={PAGE_TITLE_CLASS}>Archivos</h2>
        </div>
        {showMeta ? (
          <p className={cn(META_CLASS, "mt-2.5 text-[0.7rem]")}>{headerMeta(rows.map((r) => r.kind))}</p>
        ) : null}
      </div>

      <div className="min-w-0 space-y-6">
        {canUpload && (
          <section className={PADDED_CARD_CLASS}>
            <h3 className={CARD_HEADING_CLASS}>Subir archivo</h3>
            <p className="mt-1 text-sm text-dash-muted">
              PDF, DOC, DOCX, XLS, XLSX o imágenes. Completa los datos y selecciona el archivo.
            </p>
            <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-x-6">
              <div className="min-w-0 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="archivo-title" className={FORM_LABEL_CLASS}>
                      Nombre del archivo <span className={REQUIRED_MARK_CLASS}>*</span>
                    </label>
                    <input
                      id="archivo-title"
                      type="text"
                      placeholder={`Ej. Proceso de cierre ${new Date().getFullYear()}`}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      disabled={uploading}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="archivo-category" className={FORM_LABEL_CLASS}>
                      Categoría
                    </label>
                    <select
                      id="archivo-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={uploading}
                      className={SELECT_CLASS}
                    >
                      {TECH_FILE_CATEGORIES.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="archivo-description" className={FORM_LABEL_CLASS}>
                    Descripción <span className={REQUIRED_MARK_CLASS}>*</span>
                  </label>
                  <textarea
                    id="archivo-description"
                    rows={2}
                    placeholder="Breve descripción del contenido"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={uploading}
                    required
                    className={cn(INPUT_CLASS, "resize-none")}
                  />
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-4">
                <div>
                  <span className={FORM_LABEL_CLASS}>
                    Archivo <span className={REQUIRED_MARK_CLASS}>*</span>
                  </span>
                  <label className={dropzoneClass(Boolean(selectedFile), uploading)}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,image/*"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                    {selectedFile ? (
                      <>
                        {(() => {
                          const meta = FILE_KIND[fileKindOf(selectedFile.name)];
                          return (
                            <span aria-hidden="true" className={cn(FILE_TILE_CLASS, "mb-2", TONE_TILE_CLASS[meta.tone])}>
                              <HugeiconsIcon icon={meta.icon} size={17} strokeWidth={1.8} />
                            </span>
                          );
                        })()}
                        <span className="max-w-full truncate px-2 font-k-display text-sm font-semibold text-dash-ink">
                          {selectedFile.name}
                        </span>
                        <span className="mt-1 text-xs text-dash-muted">Haz clic para cambiar</span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true" className="mb-2 inline-grid size-10 place-items-center rounded-full border border-dash-line-strong bg-dash-surface-2 text-dash-soft">
                          <HugeiconsIcon icon={Upload01Icon} size={19} strokeWidth={1.8} />
                        </span>
                        <span className="text-sm font-semibold text-dash-ink">Elige un archivo</span>
                        <span className="mt-1 font-k-mono text-[0.7rem] text-dash-muted">PDF, DOC, XLS o imágenes</span>
                      </>
                    )}
                  </label>
                </div>

                {/* The screen's one primary action: strong orange split pill. */}
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className={cn(ACCENT_PILL_CLASS, "h-11 w-full justify-between pr-1 pl-[18px] text-[0.95rem] sm:w-auto sm:self-end")}
                >
                  {uploading ? "Subiendo..." : "Subir archivo"}
                  <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
                    {uploading ? (
                      <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent motion-reduce:animate-none" />
                    ) : (
                      <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
                    )}
                  </span>
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="min-w-0">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h3 className={CARD_HEADING_CLASS}>Tus archivos</h3>
            {!loadingFiles && files.length > 0 && (
              <span className={ROW_META_CLASS}>
                {files.length} {files.length === 1 ? "archivo" : "archivos"}
              </span>
            )}
          </div>

          {loadingFiles ? (
            <div className={cn(TABLE_WRAP_CLASS, "divide-y divide-dash-line")} aria-label="Cargando archivos...">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-3.5 py-3.5">
                  <span className="dash-shimmer size-8 shrink-0 rounded-[10px]" />
                  <span className="min-w-0 flex-1 space-y-2">
                    <span className="dash-shimmer block h-3 w-40 max-w-full rounded-full" />
                    <span className="dash-shimmer block h-2.5 w-24 rounded-full" />
                  </span>
                </div>
              ))}
            </div>
          ) : files.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-dash-line-strong bg-dash-surface px-6 py-12 text-center">
              <ToneIcon icon={FileIcon} tone={SECTION_TONE} size="page" className="mx-auto mb-4" />
              <p className="font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">Aún no hay archivos</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-dash-muted">
                {canUpload ? "Sube el primero usando el formulario de arriba." : "Los archivos que suba tu empresa aparecerán aquí."}
              </p>
            </div>
          ) : (
            <div className={TABLE_WRAP_CLASS}>
              {/* <md: one compact row per file. */}
              <ul className="divide-y divide-dash-line md:hidden">
                {rows.map((view) => (
                  <li key={view.file.id} className="flex items-start gap-3 px-3.5 py-3.5">
                    {fileTile(view)}
                    <div className="min-w-0 flex-1">
                      <p className={FILE_NAME_WRAP_CLASS}>{view.file.title}</p>
                      <p className={cn(ROW_META_CLASS, "mt-1")}>
                        {FILE_KIND[view.kind].label} · {formatDate(view.file.createdAt)}
                      </p>
                      <div className="mt-2">
                        <span className={CATEGORY_CHIP_CLASS}>{view.categoryLabel}</span>
                      </div>
                      {view.file.description && (
                        <p title={view.file.description} className="mt-2 line-clamp-2 text-xs text-dash-muted">
                          {view.file.description}
                        </p>
                      )}
                    </div>
                    {rowActions(view)}
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[620px] border-collapse text-sm">
                  <thead>
                    <tr>
                      <th className={TH_CLASS}>Archivo</th>
                      <th className={TH_CLASS}>Categoría</th>
                      <th className={TH_CLASS}>Subido</th>
                      <th className={cn(TH_CLASS, "w-28")}>
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((view) => (
                      <tr
                        key={view.file.id}
                        className="text-dash-soft transition-colors hover:bg-dash-hover [&:last-child>td]:border-b-0"
                      >
                        <td className={cn(TD_CLASS, "max-w-[26rem]")}>
                          <span className="flex min-w-0 items-center gap-3">
                            {fileTile(view)}
                            <span className="min-w-0">
                              <span className={cn(FILE_NAME_CLASS, "block")} title={view.file.title}>
                                {view.file.title}
                              </span>
                              <span className="mt-0.5 flex min-w-0 items-baseline gap-1.5">
                                <span className={cn(ROW_META_CLASS, "shrink-0")}>{FILE_KIND[view.kind].label}</span>
                                {view.file.description && (
                                  <span title={view.file.description} className="truncate text-xs text-dash-muted">
                                    · {view.file.description}
                                  </span>
                                )}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className={TD_CLASS}>
                          <span className={CATEGORY_CHIP_CLASS}>{view.categoryLabel}</span>
                        </td>
                        <td className={cn(TD_CLASS, ROW_META_CLASS, "whitespace-nowrap")}>
                          {formatDate(view.file.createdAt)}
                        </td>
                        <td className={TD_CLASS}>
                          <span className="flex justify-end">{rowActions(view)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
