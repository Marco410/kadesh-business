"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Note01Icon, PinIcon } from "@hugeicons/core-free-icons";
import { ToneIcon } from "kadesh/components/app-shell";
import { FOCUS_RING_CLASS } from "kadesh/components/profile/sales/clientesStyles";
import { sileo } from "sileo";
import { cn } from "kadesh/utils/cn";
import { formatDate } from "kadesh/utils/format-date";
import {
  AdminButton,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingRows,
  AdminSectionCard,
  adminTextareaClass,
  formatPersonName,
  surfaceClass,
} from "../../../ui";
import { HAIRLINE_LIST_CLASS, LABEL_CLASS } from "../../clientsStyles";
import {
  ADMIN_COMPANY_NOTES_QUERY,
  CREATE_COMPANY_NOTE_MUTATION,
  DELETE_COMPANY_NOTE_MUTATION,
  UPDATE_COMPANY_NOTE_MUTATION,
  type AdminCompanyNote,
  type AdminCompanyNotesResponse,
} from "../../ops-queries";
import { adminErrorText } from "kadesh/components/admin/errors";
import { useConfirm } from "kadesh/components/shared";

const MAX_LENGTH = 4000;

/**
 * Notas internas de Kadesh sobre la empresa (llamadas, acuerdos, por qué se le extendió la
 * prueba…). El cliente nunca las ve. Las fijadas van arriba.
 */
export default function CompanyNotes({ companyId }: { companyId: string }) {
  const [confirm, confirmDialog] = useConfirm();
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const { data, loading, error, refetch } = useQuery<AdminCompanyNotesResponse>(
    ADMIN_COMPANY_NOTES_QUERY,
    { variables: { companyId }, fetchPolicy: "cache-and-network" },
  );
  const [createNote, { loading: saving }] = useMutation(CREATE_COMPANY_NOTE_MUTATION);
  const [updateNote] = useMutation(UPDATE_COMPANY_NOTE_MUTATION);
  const [deleteNote] = useMutation(DELETE_COMPANY_NOTE_MUTATION);

  const notes = useMemo(() => {
    const list = [...(data?.saasCompanyNotes ?? [])];
    // Fijadas primero; dentro de cada grupo, la más reciente arriba (ya viene así del back).
    return list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [data?.saasCompanyNotes]);

  const save = async () => {
    const text = body.trim();
    if (!text) return;
    try {
      await createNote({
        variables: { data: { company: { connect: { id: companyId } }, body: text, pinned } },
      });
      setBody("");
      setPinned(false);
      await refetch();
      sileo.success({ title: "Nota guardada" });
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo guardar la nota") });
    }
  };

  const togglePin = async (note: AdminCompanyNote) => {
    try {
      await updateNote({ variables: { id: note.id, data: { pinned: !note.pinned } } });
      await refetch();
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo actualizar la nota") });
    }
  };

  const remove = async (note: AdminCompanyNote) => {
    const confirmed = await confirm({ title: "Borrar nota", message: "¿Borrar esta nota? No se puede deshacer.", confirmText: "Borrar" });
    if (!confirmed) return;
    try {
      await deleteNote({ variables: { id: note.id } });
      await refetch();
      sileo.success({ title: "Nota borrada" });
    } catch (err) {
      sileo.error({ title: adminErrorText(err, "No se pudo borrar la nota") });
    }
  };

  return (
    <>
    <div className="flex flex-col gap-4">
      <AdminSectionCard
        title="Nueva nota"
        description="Solo la ve el equipo de Kadesh. Queda registrado quién la escribió."
        icon={Note01Icon}
        tone="amber"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          className="flex flex-col gap-3"
        >
          <label htmlFor="company-note-body" className="sr-only">
            Texto de la nota
          </label>
          <textarea
            id="company-note-body"
            value={body}
            maxLength={MAX_LENGTH}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            placeholder="Ej.: Llamamos el lunes, quieren probar WhatsApp antes de pagar. Les extendimos 7 días."
            className={adminTextareaClass}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex min-h-11 items-center gap-2 text-sm text-dash-muted cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="h-4 w-4 accent-dash-ink"
              />
              Fijar arriba
            </label>
            <AdminButton type="submit" variant="dark" disabled={saving || !body.trim()}>
              Guardar nota
            </AdminButton>
          </div>
        </form>
      </AdminSectionCard>

      {error ? (
        <AdminErrorState message={adminErrorText(error, "No se pudo cargar esta sección. Intenta de nuevo.")} />
      ) : loading && notes.length === 0 ? (
        <AdminLoadingRows rows={3} />
      ) : notes.length === 0 ? (
        <AdminEmptyState
          title="Sin notas todavía"
          description="Anota aquí lo que el equipo de Kadesh tiene que saber de este cliente."
        />
      ) : (
        <section aria-label="Notas" className={cn(surfaceClass, "px-5 py-2 md:px-6")}>
          <ul className={HAIRLINE_LIST_CLASS}>
            {notes.map((note) => (
              <li key={note.id} className="flex items-start gap-3 py-4">
                <ToneIcon
                  icon={note.pinned ? PinIcon : Note01Icon}
                  tone={note.pinned ? "amber" : "gray"}
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-dash-ink">
                    {note.body}
                  </p>
                  <p className="mt-1.5 text-xs text-dash-faint">
                    {note.author ? formatPersonName(note.author.name, note.author.lastName) : "Kadesh"}
                    {note.createdAt ? ` · ${formatDate(note.createdAt)}` : ""}
                    {note.pinned ? (
                      <span className="font-semibold text-tint-amber-fg"> · Fijada</span>
                    ) : null}
                  </p>
                </div>
                <div className="-mr-2 -mt-1.5 flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => togglePin(note)}
                    aria-label={note.pinned ? "Desfijar nota" : "Fijar nota"}
                    aria-pressed={Boolean(note.pinned)}
                    className={cn(
                      "inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-dash-hover",
                      FOCUS_RING_CLASS,
                      note.pinned ? "text-tint-amber-fg" : "text-dash-faint hover:text-dash-ink",
                    )}
                  >
                    <HugeiconsIcon icon={PinIcon} size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(note)}
                    aria-label="Borrar nota"
                    className={cn(
                      "inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-dash-faint transition-colors hover:bg-tint-red hover:text-tint-red-fg",
                      FOCUS_RING_CLASS,
                    )}
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
      {confirmDialog}
    </>
  );
}
