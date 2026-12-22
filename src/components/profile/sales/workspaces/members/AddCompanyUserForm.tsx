"use client";

import { useState } from "react";
import {
  useQuery,
  useMutation,
  type InternalRefetchQueriesInclude,
} from "@apollo/client";
import {
  ROLES_BY_NAMES_QUERY,
  CREATE_SALES_PERSON_MUTATION,
  UPDATE_VENDEDOR_MUTATION,
  type RolesByNamesResponse,
  type RolesByNamesVariables,
  type CreateSalesPersonVariables,
  type CreateSalesPersonResponse,
  type UpdateVendedorVariables,
  type UpdateVendedorResponse,
} from "kadesh/components/profile/sales/queries";
import {
  USER_BASIC_PROFILE_QUERY,
  type UserBasicProfileResponse,
  type UserBasicProfileVariables,
} from "kadesh/components/profile/sales/workspaces/queries";
import { Role } from "kadesh/constants/constans";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { sileo } from "sileo";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  META_CLASS,
  MODAL_PRIMARY_CLASS,
  MODAL_SECONDARY_CLASS,
  REQUIRED_MARK_CLASS,
  WS_INPUT_CLASS,
  WS_LABEL_CLASS,
} from "kadesh/components/profile/sales/workspaces/workspaceStyles";

const fieldClass = WS_INPUT_CLASS;

const labelClass = WS_LABEL_CLASS;

export interface AddCompanyUserFormProps {
  companyId: string | null;
  onUserCreated?: (userId: string) => void;
  editingId: string | null;
  onEditingIdChange: (id: string | null) => void;
  compact?: boolean;
  listRefetchQueries?: InternalRefetchQueriesInclude;
}

export default function AddCompanyUserForm({
  companyId,
  onUserCreated,
  editingId,
  onEditingIdChange,
  compact,
  listRefetchQueries,
}: AddCompanyUserFormProps) {
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");

  const { data: profileData } = useQuery<
    UserBasicProfileResponse,
    UserBasicProfileVariables
  >(USER_BASIC_PROFILE_QUERY, {
    variables: { where: { id: editingId ?? "" } },
    skip: !editingId,
    fetchPolicy: "network-only",
  });

  useApplyOnKeyChange(
    [
      editingId,
      profileData?.user?.name,
      profileData?.user?.lastName,
      profileData?.user?.email,
      profileData?.user?.phone,
      profileData?.user?.birthday,
    ].join("\0"),
    () => {
      if (!editingId) return;
      const u = profileData?.user;
      if (!u) return;
      setName(u.name ?? "");
      setLastName(u.lastName ?? "");
      setEmail(u.email ?? "");
      setPhone(u.phone ?? "");
      setBirthday(u.birthday ? u.birthday.slice(0, 10) : "");
      setPassword("");
      setConfirmPassword("");
    },
  );

  useApplyOnKeyChange(editingId, () => {
    if (editingId) return;
    setName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setPhone("");
    setBirthday("");
  });

  const { data: rolesData } = useQuery<
    RolesByNamesResponse,
    RolesByNamesVariables
  >(ROLES_BY_NAMES_QUERY, {
    variables: {
      where: { name: { in: [Role.USER, Role.USER_COMPANY] } },
    },
  });

  const [createUser, { loading: creating }] = useMutation<
    CreateSalesPersonResponse,
    CreateSalesPersonVariables
  >(CREATE_SALES_PERSON_MUTATION, {
    refetchQueries: listRefetchQueries,
    awaitRefetchQueries: Boolean(listRefetchQueries?.length),
    onCompleted: (data) => {
      const id = data.createUser?.id;
      sileo.success({ title: "Usuario agregado" });
      if (id) onUserCreated?.(id);
      onEditingIdChange(null);
      setName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setPhone("");
      setBirthday("");
    },
    onError: (err) => {
      // Solo para detectar el correo repetido; a la persona se le muestra `friendlyErrorText`.
      const msg = err.message ?? "";
      const isEmailTaken =
        msg.includes("Unique constraint failed") &&
        (msg.includes("email") || msg.includes("username"));
      sileo.error({
        title: isEmailTaken
          ? "Correo ya registrado"
          : "No se pudo agregar el usuario",
        description: isEmailTaken
          ? "Usa otro correo o inicia sesión con esa cuenta."
          : friendlyErrorText(err, "Intenta de nuevo."),
      });
    },
  });

  const [updateUser, { loading: updating }] = useMutation<
    UpdateVendedorResponse,
    UpdateVendedorVariables
  >(UPDATE_VENDEDOR_MUTATION, {
    refetchQueries: listRefetchQueries,
    awaitRefetchQueries: Boolean(listRefetchQueries?.length),
    onCompleted: () => {
      sileo.success({ title: "Cambios guardados" });
      onEditingIdChange(null);
      setPassword("");
      setConfirmPassword("");
    },
    onError: (err) => {
      sileo.error({
        title: "No se pudieron guardar los cambios",
        description: friendlyErrorText(err, "Intenta de nuevo."),
      });
    },
  });

  const isEditMode = Boolean(editingId);
  const submitting = creating || updating;
  const passwordMismatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      sileo.error({
        title: "Sin empresa",
        description: "No hay empresa asignada.",
      });
      return;
    }
    const nameTrim = name.trim();
    const lastNameTrim = lastName.trim();
    const emailTrim = email.trim();
    if (
      !nameTrim ||
      !lastNameTrim ||
      !emailTrim ||
      !phone.trim() ||
      !birthday.trim()
    ) {
      sileo.warning({
        title: "Campos requeridos",
        description:
          "Nombre, apellido, teléfono, fecha de nacimiento y correo son obligatorios.",
      });
      return;
    }
    if (password.length > 0 && password !== confirmPassword) {
      sileo.warning({
        title: "Contraseñas no coinciden",
        description: "La contraseña y la confirmación deben ser iguales.",
      });
      return;
    }
    if (!isEditMode && (!password || password !== confirmPassword)) {
      sileo.warning({
        title: "Contraseña",
        description: "Define una contraseña y confírmala para el nuevo usuario.",
      });
      return;
    }

    try {
      if (isEditMode && editingId) {
        const updateData: UpdateVendedorVariables["data"] = {
          name: nameTrim,
          lastName: lastNameTrim || null,
          email: emailTrim || null,
          phone: phone.trim() || null,
          birthday: birthday.trim() ? birthday.trim().slice(0, 10) : null,
        };
        if (password) updateData.password = password;
        await updateUser({
          variables: { where: { id: editingId }, data: updateData },
        });
      } else {
        const roleIds = rolesData?.roles?.map((r) => ({ id: r.id })) ?? [];
        if (roleIds.length < 2) {
          sileo.error({
            title: "Roles no disponibles",
            description: "No se encontraron los roles usuario y user_company.",
          });
          return;
        }
        await createUser({
          variables: {
            data: {
              name: nameTrim,
              lastName: lastNameTrim || undefined,
              email: emailTrim,
              password: password || undefined,
              phone: phone.trim() || undefined,
              birthday: birthday.trim()
                ? birthday.trim().slice(0, 10)
                : undefined,
              product: "saas",
              roles: { connect: roleIds },
              company: { connect: { id: companyId } },
            },
          },
        });
      }
    } catch {
      // onError
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`overflow-hidden rounded-[20px] border border-dash-line bg-dash-surface ${compact ? "" : ""}`}
    >
      <div className="border-b border-dash-line px-4 py-3.5 sm:px-5">
        <p className={META_CLASS}>
          {isEditMode ? "Editando" : "Nueva alta"}
        </p>
        <h3 className="mt-1 font-k-display text-lg font-bold tracking-[-0.015em] text-dash-ink">
          {isEditMode ? "Editar usuario" : "Usuario de empresa"}
        </h3>
        <p className="mt-1 text-xs text-dash-muted">
          {isEditMode
            ? "La contraseña solo cambia si escribes una nueva."
            : "Rol al crear: acceso de empresa (user_company). El correo es su inicio de sesión."}
        </p>
      </div>

      <div className="space-y-5 px-4 py-4 sm:px-5">
        <section className="space-y-3">
          <h4 className={META_CLASS}>
            Identidad
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="company-user-name" className={labelClass}>
                Nombre <span className={REQUIRED_MARK_CLASS}>*</span>
              </label>
              <input
                id="company-user-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldClass}
                placeholder="Nombre"
                autoComplete="given-name"
                required
              />
            </div>
            <div>
              <label htmlFor="company-user-lastname" className={labelClass}>
                Apellido paterno <span className={REQUIRED_MARK_CLASS}>*</span>
              </label>
              <input
                id="company-user-lastname"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={fieldClass}
                placeholder="Apellido"
                autoComplete="family-name"
                required
              />
            </div>
            <div>
              <label htmlFor="company-user-phone" className={labelClass}>
                Teléfono <span className={REQUIRED_MARK_CLASS}>*</span>
              </label>
              <input
                id="company-user-phone"
                type="tel"
                value={phone}
                maxLength={10}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                className={fieldClass}
                placeholder="5512345678"
                inputMode="numeric"
                autoComplete="tel"
                required
              />
            </div>
            <div>
              <label htmlFor="company-user-birthday" className={labelClass}>
                Fecha de nacimiento <span className={REQUIRED_MARK_CLASS}>*</span>
              </label>
              <input
                id="company-user-birthday"
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className={fieldClass}
                required
              />
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h4 className={META_CLASS}>
            Acceso al panel
          </h4>
          <div>
            <label htmlFor="company-user-email" className={labelClass}>
              Correo electrónico <span className={REQUIRED_MARK_CLASS}>*</span>
            </label>
            <input
              id="company-user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
              placeholder="usuario@empresa.com"
              autoComplete="email"
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="company-user-password" className={labelClass}>
                Contraseña{" "}
                {!isEditMode && <span className={REQUIRED_MARK_CLASS}>*</span>}
              </label>
              <input
                id="company-user-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
                placeholder={
                  isEditMode
                    ? "Dejar en blanco para no cambiar"
                    : "Mínimo 8 caracteres"
                }
                autoComplete="new-password"
              />
            </div>
            <div>
              <label
                htmlFor="company-user-confirm-password"
                className={labelClass}
              >
                Confirmar{" "}
                {(!isEditMode || password.length > 0) && (
                  <span className={REQUIRED_MARK_CLASS}>*</span>
                )}
              </label>
              <input
                id="company-user-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={fieldClass}
                placeholder="Repite la contraseña"
                autoComplete="new-password"
              />
            </div>
          </div>
          {passwordMismatch && (
            <p className="text-xs text-red-600 dark:text-red-400">
              Las contraseñas no coinciden.
            </p>
          )}
        </section>

        {!companyId && (
          <p className="rounded-xl bg-tint-amber px-3 py-2.5 text-sm text-tint-amber-fg">
            Sin empresa asignada. No podrás guardar.
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-dash-line pt-4 sm:flex-row sm:justify-end">
          {editingId && (
            <button
              type="button"
              onClick={() => onEditingIdChange(null)}
              disabled={submitting}
              className={`${MODAL_SECONDARY_CLASS} min-h-11`}
            >
              Cancelar edición
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || !companyId || passwordMismatch}
            className={`${MODAL_PRIMARY_CLASS} min-h-11`}
          >
            {submitting
              ? "Guardando…"
              : editingId
                ? "Guardar cambios"
                : "Crear usuario"}
          </button>
        </div>
      </div>
    </form>
  );
}
