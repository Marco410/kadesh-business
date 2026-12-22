"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  HelpCircleIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { DashAvatar } from "kadesh/components/app-shell";
import {
  ROLES_BY_NAMES_QUERY,
  type RolesByNamesResponse,
  type RolesByNamesVariables,
} from "kadesh/components/profile/sales/queries";
import {
  CREATE_COMPANY_MANAGED_USER_MUTATION,
  UPDATE_COMPANY_MANAGED_USER_MUTATION,
  type CompanyUserManageRow,
  type CreateCompanyManagedUserResponse,
  type CreateCompanyManagedUserVariables,
  type UpdateCompanyManagedUserResponse,
  type UpdateCompanyManagedUserVariables,
} from "kadesh/components/profile/usuarios/queries";
import {
  ASSIGNABLE_COMPANY_ROLES,
  ASSIGNABLE_ROLE_LABELS,
  normalizePermissions,
  PERMISSION_MODULES,
  type AssignableCompanyRole,
  type PermissionKey,
} from "kadesh/components/profile/usuarios/permissions";
import { Role } from "kadesh/constants/constans";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import { cn } from "kadesh/utils/cn";
import { sileo } from "sileo";
import { friendlyErrorText } from "kadesh/utils/errorText";
import {
  ACCENT_PILL_CLASS,
  ACCENT_PILL_DOT_CLASS,
  CHECKBOX_CLASS,
  COUNT_CHIP_CLASS,
  FORM_FOOTER_CLASS,
  FORM_LABEL_CLASS,
  FORM_SECTION_CLASS,
  FORM_SECTION_HINT_CLASS,
  FORM_SECTION_TITLE_CLASS,
  GHOST_PILL_CLASS,
  GROUP_TITLE_CLASS,
  INPUT_CLASS,
  META_CLASS,
  MODULE_CARD_CLASS,
  PAGE_TITLE_CLASS,
  REQUIRED_MARK_CLASS,
  ROUND_GHOST_BUTTON_CLASS,
  SMALL_GHOST_PILL_CLASS,
  permissionChipClass,
  roleCardClass,
  roleDotClass,
  roleHelpButtonClass,
} from "kadesh/components/profile/usuarios/usuariosStyles";

const inputClassName = INPUT_CLASS;

const ROLE_HINTS: Record<AssignableCompanyRole, string> = {
  gerencia: "Administra usuarios y permisos de la empresa.",
  vendedor: "Aparece en asignaciones de clientes y el CRM.",
  user_company: "Acceso de empresa (espacios y bolsa compartida).",
};

/** Texto del botón ? en cada tarjeta de rol (tap, no solo hover). */
const ROLE_HELP: Record<AssignableCompanyRole, string> = {
  gerencia:
    "Puede abrir Usuarios, dar de alta personas y asignar roles y permisos. No administra al dueño de la empresa ni a admins de plataforma. Combínalo con Vendedor si también vende.",
  vendedor:
    "Sale en la lista para asignar clientes y trabaja el CRM (pipeline, actividades, propuestas). Sin este rol no aparece como opción al asignar un cliente. No implica ver toda la bolsa: eso lo marcan los permisos (o Usuario de empresa en legado).",
  user_company:
    "Pertenece a la empresa para espacios de trabajo y, si no hay permisos finos, ver la bolsa compartida de clientes. No vende por sí solo ni administra usuarios: úsalo solo o junto con Gerencia / Vendedor según el trabajo de la persona.",
};

const ALL_PERMISSION_KEYS = PERMISSION_MODULES.flatMap((m) =>
  m.permissions.map((p) => p.key),
);

export type UserEditorFormProps = {
  companyId: string;
  editingUser: CompanyUserManageRow | null;
  onDone: () => void;
  onCancel: () => void;
  listRefetch: () => void | Promise<unknown>;
};

function rolesFromUser(user: CompanyUserManageRow | null): AssignableCompanyRole[] {
  if (!user) return ["user_company"];
  return ASSIGNABLE_COMPANY_ROLES.filter((role) =>
    user.roles.some((r) => r.name === role),
  );
}

export default function UserEditorForm({
  companyId,
  editingUser,
  onDone,
  onCancel,
  listRefetch,
}: UserEditorFormProps) {
  const isEditMode = Boolean(editingUser);

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<AssignableCompanyRole[]>([
    "user_company",
  ]);
  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionKey[]
  >([]);
  const [openRoleHelp, setOpenRoleHelp] =
    useState<AssignableCompanyRole | null>(null);

  useApplyOnKeyChange(editingUser?.id ?? "new", () => {
    if (!editingUser) {
      setName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setPhone("");
      setBirthday("");
      setSelectedRoles(["user_company"]);
      setSelectedPermissions([]);
      setOpenRoleHelp(null);
      return;
    }
    setOpenRoleHelp(null);
    setName(editingUser.name ?? "");
    setLastName(editingUser.lastName ?? "");
    setEmail(editingUser.email ?? "");
    setPassword("");
    setConfirmPassword("");
    setPhone(editingUser.phone ?? "");
    setBirthday(editingUser.birthday ? editingUser.birthday.slice(0, 10) : "");
    const fromUser = rolesFromUser(editingUser);
    setSelectedRoles(fromUser.length > 0 ? fromUser : ["user_company"]);
    setSelectedPermissions(normalizePermissions(editingUser.permissions) ?? []);
  });

  const roleNamesToFetch = useMemo(
    () => [Role.USER, ...ASSIGNABLE_COMPANY_ROLES],
    [],
  );

  const { data: rolesData } = useQuery<
    RolesByNamesResponse,
    RolesByNamesVariables
  >(ROLES_BY_NAMES_QUERY, {
    variables: { where: { name: { in: [...roleNamesToFetch] } } },
  });

  const roleIdByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const role of rolesData?.roles ?? []) {
      map.set(role.name, role.id);
    }
    return map;
  }, [rolesData?.roles]);

  const [createUser, { loading: creating }] = useMutation<
    CreateCompanyManagedUserResponse,
    CreateCompanyManagedUserVariables
  >(CREATE_COMPANY_MANAGED_USER_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Usuario creado" });
      void listRefetch();
      onDone();
    },
    onError: (err) => {
      // Solo para detectar el correo repetido; a la persona se le muestra `friendlyErrorText`.
      const msg = err.message ?? "";
      const isEmailTaken =
        msg.includes("Unique constraint failed") &&
        (msg.includes("email") || msg.includes("username"));
      sileo.error({
        title: isEmailTaken ? "Correo ya registrado" : "No se pudo crear",
        description: isEmailTaken
          ? "Usa otro correo o inicia sesión con esa cuenta."
          : friendlyErrorText(err, "Intenta de nuevo."),
      });
    },
  });

  const [updateUser, { loading: updating }] = useMutation<
    UpdateCompanyManagedUserResponse,
    UpdateCompanyManagedUserVariables
  >(UPDATE_COMPANY_MANAGED_USER_MUTATION, {
    onCompleted: () => {
      sileo.success({ title: "Cambios guardados" });
      void listRefetch();
      onDone();
    },
    onError: (err) => {
      sileo.error({
        title: "No se pudieron guardar los cambios",
        description: friendlyErrorText(err, "Intenta de nuevo."),
      });
    },
  });

  const submitting = creating || updating;
  const selectedCount = selectedPermissions.length;
  const allPermsSelected =
    ALL_PERMISSION_KEYS.length > 0 &&
    ALL_PERMISSION_KEYS.every((k) => selectedPermissions.includes(k));

  const toggleRole = (role: AssignableCompanyRole) => {
    setSelectedRoles((prev) => {
      if (prev.includes(role)) {
        const next = prev.filter((r) => r !== role);
        return next.length > 0 ? next : prev;
      }
      return [...prev, role];
    });
  };

  const togglePermission = (key: PermissionKey) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const toggleModuleAll = (keys: PermissionKey[], checked: boolean) => {
    setSelectedPermissions((prev) => {
      if (checked) {
        const set = new Set(prev);
        for (const key of keys) set.add(key);
        return [...set];
      }
      return prev.filter((key) => !keys.includes(key));
    });
  };

  const resolveRoleConnectIds = (): string[] | null => {
    const userRoleId = roleIdByName.get(Role.USER);
    if (!userRoleId) return null;
    const ids = [userRoleId];
    for (const role of selectedRoles) {
      const id = roleIdByName.get(role);
      if (!id) return null;
      ids.push(id);
    }
    return ids;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    if (selectedRoles.length === 0) {
      sileo.warning({
        title: "Rol requerido",
        description: "Elige al menos un rol de empresa.",
      });
      return;
    }

    const roleIds = resolveRoleConnectIds();
    if (!roleIds) {
      sileo.error({
        title: "Roles no disponibles",
        description:
          "No se encontraron todos los roles en el sistema. Verifica que Gerencia exista en la plataforma.",
      });
      return;
    }

    try {
      if (isEditMode && editingUser) {
        const data: UpdateCompanyManagedUserVariables["data"] = {
          name: nameTrim,
          lastName: lastNameTrim || null,
          email: emailTrim || null,
          phone: phone.trim() || null,
          birthday: birthday.trim() ? birthday.trim().slice(0, 10) : null,
          permissions: selectedPermissions,
          roles: { set: roleIds.map((id) => ({ id })) },
        };
        if (password) data.password = password;
        await updateUser({
          variables: { where: { id: editingUser.id }, data },
        });
      } else {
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
              permissions: selectedPermissions,
              roles: { connect: roleIds.map((id) => ({ id })) },
              company: { connect: { id: companyId } },
            },
          },
        });
      }
    } catch {
      // onError
    }
  };

  const editingName = editingUser
    ? [editingUser.name, editingUser.lastName].filter(Boolean).join(" ") || "Sin nombre"
    : "";
  const required = <span className={REQUIRED_MARK_CLASS}>*</span>;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto min-w-0 max-w-3xl space-y-4"
      data-tour="usuarios-form"
    >
      <div className="flex min-w-0 items-center gap-3 pb-1">
        <button
          type="button"
          onClick={onCancel}
          className={ROUND_GHOST_BUTTON_CLASS}
          aria-label="Volver a la lista"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <p className={META_CLASS}>Usuarios</p>
          <h3 className={cn(PAGE_TITLE_CLASS, "mt-1.5 text-[clamp(1.6rem,3vw,2.1rem)]")}>
            {isEditMode ? "Editar usuario" : "Nuevo usuario"}
          </h3>
        </div>
        {editingUser ? (
          <DashAvatar
            name={editingName}
            tone="person"
            toneKey={editingUser.id}
            size="md"
            className="hidden sm:inline-flex"
          />
        ) : null}
      </div>

      <section className={FORM_SECTION_CLASS}>
        <h4 className={FORM_SECTION_TITLE_CLASS}>1. Datos personales</h4>
        <p className={FORM_SECTION_HINT_CLASS}>
          Con estos datos inicia sesión en el panel.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={FORM_LABEL_CLASS}>Nombre {required}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClassName}
              required
              autoComplete="given-name"
            />
          </div>
          <div>
            <label className={FORM_LABEL_CLASS}>Apellido {required}</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={inputClassName}
              required
              autoComplete="family-name"
            />
          </div>
          <div className="sm:col-span-2">
            <label className={FORM_LABEL_CLASS}>Correo {required}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClassName}
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label className={FORM_LABEL_CLASS}>
              Contraseña {!isEditMode && required}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClassName}
              placeholder={
                isEditMode
                  ? "Dejar en blanco para no cambiar"
                  : "Mínimo 8 caracteres"
              }
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className={FORM_LABEL_CLASS}>
              Confirmar contraseña {!isEditMode && required}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClassName}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className={FORM_LABEL_CLASS}>Teléfono {required}</label>
            <input
              type="tel"
              value={phone}
              maxLength={10}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClassName}
              required
              inputMode="numeric"
            />
          </div>
          <div>
            <label className={FORM_LABEL_CLASS}>
              Fecha de nacimiento {required}
            </label>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className={inputClassName}
              required
            />
          </div>
        </div>
      </section>

      <fieldset className={FORM_SECTION_CLASS}>
        <legend className="sr-only">2. Roles</legend>
        <h4 className={FORM_SECTION_TITLE_CLASS} aria-hidden="true">
          2. Roles
        </h4>
        <p className={FORM_SECTION_HINT_CLASS}>
          Puedes combinar roles. Elige al menos uno.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:items-stretch">
          {ASSIGNABLE_COMPANY_ROLES.map((role) => {
            const checked = selectedRoles.includes(role);
            const helpOpen = openRoleHelp === role;
            return (
              <div key={role} className={roleCardClass(checked, helpOpen)}>
                <div className="flex items-center gap-2">
                  <label className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRole(role)}
                      className={CHECKBOX_CLASS}
                    />
                    <span aria-hidden="true" className={roleDotClass(role)} />
                    <span className="min-w-0 text-sm font-semibold leading-tight text-dash-ink">
                      {ASSIGNABLE_ROLE_LABELS[role]}
                    </span>
                  </label>
                  <button
                    type="button"
                    aria-label={`Qué hace el rol ${ASSIGNABLE_ROLE_LABELS[role]}`}
                    aria-expanded={helpOpen}
                    aria-controls="role-help-panel"
                    onClick={() =>
                      setOpenRoleHelp((cur) => (cur === role ? null : role))
                    }
                    className={roleHelpButtonClass(helpOpen)}
                  >
                    <HugeiconsIcon icon={HelpCircleIcon} size={18} />
                  </button>
                </div>
                <p className="mt-1 flex-1 pl-[26px] text-xs leading-snug text-dash-muted">
                  {ROLE_HINTS[role]}
                </p>
              </div>
            );
          })}
        </div>
        {openRoleHelp && (
          <div
            id="role-help-panel"
            role="region"
            aria-live="polite"
            className="mt-3 rounded-2xl border border-dash-line bg-dash-surface-2 px-3.5 py-3 sm:px-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className={cn(GROUP_TITLE_CLASS, "flex items-center gap-2")}>
                <span aria-hidden="true" className={roleDotClass(openRoleHelp)} />
                {ASSIGNABLE_ROLE_LABELS[openRoleHelp]}
              </p>
              <button
                type="button"
                onClick={() => setOpenRoleHelp(null)}
                className={SMALL_GHOST_PILL_CLASS}
              >
                Cerrar
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-dash-soft">
              {ROLE_HELP[openRoleHelp]}
            </p>
          </div>
        )}
      </fieldset>

      <fieldset data-tour="usuarios-permissions" className={FORM_SECTION_CLASS}>
        <legend className="sr-only">Permisos por módulo</legend>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h4 className={FORM_SECTION_TITLE_CLASS}>3. Permisos por módulo</h4>
            <p className={FORM_SECTION_HINT_CLASS}>
              El plan de la suscripción sigue limitando módulos.{" "}
              <span className="font-k-mono font-medium tabular-nums text-dash-ink">
                {selectedCount} seleccionados
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSelectedPermissions(
                allPermsSelected ? [] : [...ALL_PERMISSION_KEYS],
              )
            }
            className={cn(SMALL_GHOST_PILL_CLASS, "self-start")}
          >
            {allPermsSelected ? "Quitar todos" : "Marcar todos"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 items-start gap-2.5 lg:grid-cols-2">
          {PERMISSION_MODULES.map((mod) => {
            const keys = mod.permissions.map((p) => p.key);
            const checkedCount = keys.filter((k) =>
              selectedPermissions.includes(k),
            ).length;
            const allChecked = checkedCount === keys.length && keys.length > 0;
            const someChecked = checkedCount > 0 && !allChecked;

            return (
              <div key={mod.id} className={MODULE_CARD_CLASS}>
                <div className="flex items-center gap-3">
                  <label className="inline-flex min-h-10 min-w-0 cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      ref={(el) => {
                        if (el) el.indeterminate = someChecked;
                      }}
                      onChange={(e) =>
                        toggleModuleAll(keys, e.target.checked)
                      }
                      className={CHECKBOX_CLASS}
                      aria-label={`Todo el módulo ${mod.label}`}
                    />
                    <span className={cn(META_CLASS, "truncate text-dash-ink")}>
                      {mod.label}
                    </span>
                  </label>
                  <span className={cn(COUNT_CHIP_CLASS, "ml-auto")}>
                    {checkedCount}/{keys.length}
                  </span>
                </div>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {mod.permissions.map((perm) => {
                    const on = selectedPermissions.includes(perm.key);
                    return (
                      <li key={perm.key} className="min-w-0 max-w-full">
                        <label
                          title={perm.description}
                          className={permissionChipClass(on)}
                        >
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => togglePermission(perm.key)}
                            className="sr-only"
                          />
                          {on ? (
                            <HugeiconsIcon
                              icon={Tick02Icon}
                              size={13}
                              strokeWidth={2.2}
                              aria-hidden
                            />
                          ) : (
                            <span
                              className="size-1.5 rounded-full bg-dash-line-strong"
                              aria-hidden
                            />
                          )}
                          {perm.label}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className={FORM_FOOTER_CLASS}>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className={cn(GHOST_PILL_CLASS, "h-11 px-5 text-sm")}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className={cn(ACCENT_PILL_CLASS, "h-11 justify-between pr-1 pl-[18px] text-[0.95rem]")}
        >
          {submitting
            ? "Guardando…"
            : isEditMode
              ? "Guardar cambios"
              : "Crear usuario"}
          <span aria-hidden="true" className={ACCENT_PILL_DOT_CLASS}>
            <HugeiconsIcon icon={Tick02Icon} size={17} strokeWidth={2} />
          </span>
        </button>
      </div>
    </form>
  );
}
