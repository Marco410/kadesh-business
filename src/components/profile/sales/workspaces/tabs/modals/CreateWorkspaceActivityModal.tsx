"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQuery } from "@apollo/client";
import { sileo } from "sileo";
import {
  ClientLeadAutocomplete,
  Autocomplete,
  RequiredFieldMark,
  type AutocompleteOption,
} from "kadesh/components/shared";
import {
  CREATE_TECH_SALES_ACTIVITY_MUTATION,
  TECH_SALES_ACTIVITIES_QUERY,
  type CreateTechSalesActivityMutation,
  type CreateTechSalesActivityVariables,
  type TechSalesActivitiesVariables,
} from "kadesh/components/profile/sales/queries";
import {
  SAAS_WORKSPACE_DETAIL_QUERY,
  type SaasWorkspaceDetailResponse,
  type SaasWorkspaceDetailVariables,
} from "kadesh/components/profile/sales/workspaces/queries";
import { mergeWorkspaceFilter } from "kadesh/components/profile/sales/workspaces/merge-workspace-where";
import { workspaceConnectPayload } from "kadesh/components/profile/sales/workspaces/workspace-connect";
import { Role, SALES_ACTIVITY_TYPE, TASK_PRIORITY } from "kadesh/constants/constans";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { useUser } from "kadesh/utils/UserContext";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  WS_BACKDROP_CLASS,
  WS_INPUT_CLASS,
  WS_LABEL_CLASS,
  WS_MODAL_DESCRIPTION_CLASS,
  WS_MODAL_FOOTER_CLASS,
  WS_MODAL_FORM_CLASS,
  WS_MODAL_HEADER_CLASS,
  WS_MODAL_PANEL_CLASS,
  WS_MODAL_POSITION_CLASS,
  WS_MODAL_TITLE_CLASS,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

const ACTIVITY_TYPE_OPTIONS = Object.values(SALES_ACTIVITY_TYPE);
const TASK_PRIORITY_OPTIONS = Object.values(TASK_PRIORITY);

function formatDateTimeLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d}T${h}:${min}`;
}

function dateTimeLocalToISO(value: string): string {
  if (!value) return new Date().toISOString();
  return new Date(value).toISOString();
}

function formatDateForInput(value: string): string {
  if (!value) return "";
  const d = new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function memberDisplayName(m: {
  name: string;
  lastName: string | null;
  email: string | null;
}): string {
  const full = [m.name, m.lastName ?? ""].filter(Boolean).join(" ").trim();
  return m.email ? `${full}` : full;
}

const inputClassName = WS_INPUT_CLASS;

export interface CreateWorkspaceActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  userId: string;
  defaultStatusCrmId?: string | null;
}

export default function CreateWorkspaceActivityModal({
  isOpen,
  onClose,
  workspaceId,
  userId,
  defaultStatusCrmId,
}: CreateWorkspaceActivityModalProps) {
  const { user } = useUser();
  const isUserCompany =
    user?.roles?.some((r) => r.name === Role.USER_COMPANY) ?? false;

  const [leadId, setLeadId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<string>(SALES_ACTIVITY_TYPE.LLAMADA);
  const [activityDate, setActivityDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<string>(TASK_PRIORITY.MEDIA);
  const [responsibleUserId, setResponsibleUserId] = useState("");
  const [result, setResult] = useState("");
  const [comments, setComments] = useState("");

  const { data: wsDetail, loading: wsMembersLoading } = useQuery<
    SaasWorkspaceDetailResponse,
    SaasWorkspaceDetailVariables
  >(SAAS_WORKSPACE_DETAIL_QUERY, {
    variables: { where: { id: workspaceId } },
    skip: !isOpen || !workspaceId || isUserCompany,
    fetchPolicy: "cache-and-network",
  });

  const memberOptions = useMemo<AutocompleteOption[]>(() => {
    const members = wsDetail?.saasWorkspace?.members ?? [];
    return members.map((m) => ({
      id: m.id,
      label: memberDisplayName(m),
    }));
  }, [wsDetail?.saasWorkspace?.members]);

  useApplyOnKeyChange([isOpen, userId].join("\0"), () => {
    if (!isOpen) return;
    setLeadId("");
    setTitle("");
    setType(SALES_ACTIVITY_TYPE.LLAMADA);
    setActivityDate(formatDateTimeLocal(new Date()));
    setDueDate(formatDateForInput(new Date().toISOString()));
    setPriority(TASK_PRIORITY.MEDIA);
    setResponsibleUserId(userId);
    setResult("");
    setComments("");
  });

  const boardWhere: TechSalesActivitiesVariables["where"] = mergeWorkspaceFilter(
    {},
    workspaceId
  );

  const [createActivity, { loading }] = useMutation<
    CreateTechSalesActivityMutation,
    CreateTechSalesActivityVariables
  >(CREATE_TECH_SALES_ACTIVITY_MUTATION, {
    refetchQueries: [{ query: TECH_SALES_ACTIVITIES_QUERY, variables: { where: boardWhere } }],
    awaitRefetchQueries: true,
    onCompleted: () => {
      sileo.success({ title: "Actividad registrada" });
      onClose();
    },
    onError: (err) => sileo.error({ title: friendlyErrorText(err, "No se pudo registrar la actividad") }),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadId.trim()) {
      sileo.warning({ title: "Selecciona un lead" });
      return;
    }
    if (!title.trim()) {
      sileo.warning({ title: "Escribe el título de la actividad" });
      return;
    }
    if (!isUserCompany && !responsibleUserId.trim()) {
      sileo.warning({ title: "Selecciona un responsable" });
      return;
    }
    const assignedSellerId = isUserCompany ? userId : responsibleUserId.trim();
    const statusCrmConnect =
      defaultStatusCrmId != null && defaultStatusCrmId !== ""
        ? { statusCrm: { connect: { id: defaultStatusCrmId } } }
        : {};

    const due = dueDate.trim();
    createActivity({
      variables: {
        data: {
          title: title.trim(),
          dueDate: due || null,
          priority: priority || TASK_PRIORITY.MEDIA,
          type,
          activityDate: dateTimeLocalToISO(activityDate),
          result: result.trim() || null,
          comments: comments.trim() || null,
          businessLead: { connect: { id: leadId.trim() } },
          assignedSeller: { connect: { id: assignedSellerId } },
          createdBy: { connect: { id: userId } },
          ...workspaceConnectPayload(workspaceId),
          ...statusCrmConnect,
        },
      },
    });
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div data-body-scroll-lock
        key="cwa-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={`${WS_BACKDROP_CLASS} z-[120]`}
        onClick={onClose}
      />
      <motion.div
        key="cwa-dialog"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={`${WS_MODAL_POSITION_CLASS} z-[125]`}
      >
        <div
          className={`${WS_MODAL_PANEL_CLASS} sm:max-w-lg`}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-ws-activity-title"
        >
          <div className={WS_MODAL_HEADER_CLASS}>
            <h2
              id="create-ws-activity-title"
              className={WS_MODAL_TITLE_CLASS}
            >
              Registrar actividad
            </h2>
            <p className={WS_MODAL_DESCRIPTION_CLASS}>
              Se registrará dentro del workspace actual.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={WS_MODAL_FORM_CLASS}>
            <ClientLeadAutocomplete
              id="ws-activity-lead"
              label="Cliente"
              userId={userId}
              enabled={isOpen}
              selectedLeadId={leadId || null}
              onSelectedLeadIdChange={(id) => setLeadId(id ?? "")}
              placeholder="Buscar cliente por nombre"
              required
            />

            <div>
              <label
                htmlFor="ws-activity-title"
                className={WS_LABEL_CLASS}
              >
                Título de la actividad <RequiredFieldMark />
              </label>
              <input
                id="ws-activity-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClassName}
                placeholder="Ej. Llamada de seguimiento"
                required
                minLength={1}
              />
            </div>

            {isUserCompany ? (
              <div></div>
            ) : (
              <Autocomplete
                id="ws-activity-responsible"
                label="Responsable"
                value={responsibleUserId}
                options={memberOptions}
                onSelect={(option) => setResponsibleUserId(option?.id ?? "")}
                placeholder="Buscar miembro del workspace"
                required
                loading={wsMembersLoading}
              />
            )}

            <div>
              <label className={WS_LABEL_CLASS}>
                Tipo <RequiredFieldMark />
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={inputClassName}
                required
              >
                {ACTIVITY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Fecha y hora <RequiredFieldMark />
              </label>
              <input
                type="datetime-local"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className={inputClassName}
                required
              />
            </div>

            <div>
              <label
                htmlFor="ws-activity-due"
                className={WS_LABEL_CLASS}
              >
                Fecha límite <RequiredFieldMark />
              </label>
              <input
                id="ws-activity-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputClassName}
                required
              />
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Prioridad <RequiredFieldMark />
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={inputClassName}
                required
              >
                {TASK_PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Resultado <RequiredFieldMark />
              </label>
              <input
                value={result}
                onChange={(e) => setResult(e.target.value)}
                className={inputClassName}
                placeholder="Ej. Cliente interesado"
                required
                minLength={1}
              />
            </div>

            <div>
              <label className={WS_LABEL_CLASS}>
                Comentarios <RequiredFieldMark />
              </label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className={inputClassName}
                rows={3}
                placeholder="Notas adicionales…"
                required
                minLength={1}
              />
            </div>

            <div className={WS_MODAL_FOOTER_CLASS}>
              <button
                type="button"
                onClick={onClose}
                className={MODAL_SECONDARY_CLASS}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className={MODAL_PRIMARY_CLASS}
              >
                {loading ? "Guardando…" : "Registrar"}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
