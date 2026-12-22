"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Tabs, Tab } from "@heroui/tabs";
import { HugeiconsIcon } from "@hugeicons/react";
import { EyeIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import AuthShell, {
  AUTH_ERROR_CLASS,
  AUTH_EYE_BUTTON_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_LINK_CLASS,
  AUTH_NOTICE_CLASS,
  AUTH_REQUIRED_CLASS,
  AUTH_SPINNER_CLASS,
  AUTH_SUBMIT_CLASS,
  AUTH_SUCCESS_CLASS,
  AUTH_TITLE_CLASS,
} from "kadesh/components/auth/AuthShell";
import { Accent, BrandScope, PillButton } from "kadesh/components/brand";
import { Routes } from "kadesh/core/routes";
import {
  SESSION_ENDED_PARAM,
  sessionEndedMessage,
  useLogin,
  useRegister,
  useGoogleLogin,
} from "../../../components/auth/hooks";
import { getRegisterPasswordStrength } from "kadesh/utils/register-password-strength";
import { useApplyOnKeyChange } from "kadesh/utils/useApplyOnKeyChange";
import {
  META_REGISTER_SUCCESS_QUERY_KEY,
  preserveRegisterSuccessParam,
} from "kadesh/utils/facebook-pixel";

const REGISTER_TRUST_POINTS = [
  "Sin tarjeta de crédito",
  "70 créditos gratis",
  "Cancela cuando quieras",
] as const;

function LoginPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || null;
  const referralCodeFromUrl = searchParams.get("referral") || null;
  const tabParam = searchParams.get("tab");
  const sessionEndedNotice = sessionEndedMessage(searchParams.get(SESSION_ENDED_PARAM));
  const initialTab = tabParam === "register" ? "register" : "login";

  const [selectedTab, setSelectedTab] = useState(initialTab);

  useApplyOnKeyChange(tabParam, () => {
    if (tabParam === "register") setSelectedTab("register");
    else if (tabParam === "login") setSelectedTab("login");
  });

  const updateUrlForTab = (tab: string) => {
    const params = preserveRegisterSuccessParam(
      new URLSearchParams(searchParams.toString()),
    );
    if (tab === "register") {
      params.set("tab", "register");
    } else {
      params.delete("tab");
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  const [successMessage, setSuccessMessage] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showReferralField, setShowReferralField] = useState(
    Boolean(referralCodeFromUrl),
  );

  useApplyOnKeyChange(referralCodeFromUrl, () => {
    if (referralCodeFromUrl) setShowReferralField(true);
  });

  const {
    email: loginEmail,
    setEmail: setLoginEmail,
    password: loginPassword,
    setPassword: setLoginPassword,
    error: loginError,
    loading: loginLoading,
    handleSubmit: handleLogin,
  } = useLogin({ redirectTo: redirectPath });

  const {
    name: registerName,
    setName: setRegisterName,
    lastName: registerLastName,
    setLastName: setRegisterLastName,
    companyName: registerCompanyName,
    setCompanyName: setRegisterCompanyName,
    email: registerEmail,
    setEmail: setRegisterEmail,
    phone: registerPhone,
    setPhone: setRegisterPhone,
    password: registerPassword,
    setPassword: setRegisterPassword,
    confirmPassword: registerConfirmPassword,
    setConfirmPassword: setRegisterConfirmPassword,
    referralCode: registerReferralCode,
    setReferralCode: setRegisterReferralCode,
    error: registerError,
    loading: registerLoading,
    handleSubmit: handleRegister,
  } = useRegister({
    onSuccess: () => {
      const params = preserveRegisterSuccessParam(
        new URLSearchParams(searchParams.toString()),
      );
      params.set(META_REGISTER_SUCCESS_QUERY_KEY, "1");
      params.delete("tab");
      setSelectedTab("login");
      setSuccessMessage(
        "Registro exitoso, ya puedes iniciar sesión con tus credenciales",
      );
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    redirectTo: redirectPath,
    referralCode: referralCodeFromUrl,
  });

  const {
    googleButtonRef,
    loading: googleLoading,
    error: googleError,
    setError: setGoogleError,
  } = useGoogleLogin({ redirectTo: redirectPath, referralCode: referralCodeFromUrl });

  const passwordStrength = getRegisterPasswordStrength(registerPassword);

  const isRegister = selectedTab === "register";

  const spinnerLabel = (label: string) => (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden className={AUTH_SPINNER_CLASS} />
      {label}
    </span>
  );

  const divider = (
    <div className="flex items-center gap-3 text-sm text-k-ink-muted">
      <span aria-hidden className="h-px flex-1 bg-k-line" />
      O continúa con
      <span aria-hidden className="h-px flex-1 bg-k-line" />
    </div>
  );

  return (
    <AuthShell>
      <h1 className={AUTH_TITLE_CLASS}>
        {isRegister ? (
          <>
            Crea tu cuenta <Accent>gratis.</Accent>
          </>
        ) : (
          <>
            Bienvenido de <Accent>vuelta.</Accent>
          </>
        )}
      </h1>

      <Tabs
        selectedKey={selectedTab}
        onSelectionChange={(key) => {
          const tab = key as string;
          setSelectedTab(tab);
          setSuccessMessage("");
          setGoogleError("");
          updateUrlForTab(tab);
        }}
        className="mt-7 w-full"
        classNames={{
          base: "w-full",
          tabList: "w-full gap-1 rounded-full bg-k-tile p-1",
          tab: "h-11 flex-1 rounded-full px-4 font-k-display text-[0.95rem] font-semibold tracking-[-0.01em] data-[hover-unselected=true]:opacity-100",
          cursor: "rounded-full! bg-k-ink! shadow-none!",
          tabContent:
            "text-k-ink-muted group-data-[hover-unselected=true]:text-k-ink group-data-[selected=true]:text-k-on-ink!",
          panel: "mt-7 px-0 py-0",
        }}
      >
        <Tab key="login" title="Iniciar Sesión">
          <form
            onSubmit={(e) => {
              setSuccessMessage("");
              setGoogleError("");
              handleLogin(e, loginEmail, loginPassword);
            }}
            className="space-y-5"
          >
            {successMessage && <div className={AUTH_SUCCESS_CLASS}>{successMessage}</div>}
            {sessionEndedNotice && !loginError && (
              <div role="status" className={AUTH_NOTICE_CLASS}>
                {sessionEndedNotice}
              </div>
            )}
            {loginError && <div className={AUTH_ERROR_CLASS}>{loginError}</div>}
            {googleError && <div className={AUTH_ERROR_CLASS}>{googleError}</div>}

            <div className="space-y-2">
              <label htmlFor="login-email" className={AUTH_LABEL_CLASS}>
                Correo electrónico <span className={AUTH_REQUIRED_CLASS}>*</span>
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="tu@kadesh.com.mx"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                className={AUTH_INPUT_CLASS}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="login-password" className={AUTH_LABEL_CLASS}>
                  Contraseña <span className={AUTH_REQUIRED_CLASS}>*</span>
                </label>
                <Link
                  href={Routes.auth.forgotPassword(loginEmail.trim() || undefined)}
                  className={`${AUTH_LINK_CLASS} py-1 text-sm`}
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showLoginPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className={`${AUTH_INPUT_CLASS} pr-13`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  className={AUTH_EYE_BUTTON_CLASS}
                  aria-label={showLoginPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  <HugeiconsIcon icon={showLoginPassword ? ViewOffIcon : EyeIcon} className="size-5" />
                </button>
              </div>
            </div>

            <PillButton type="submit" disabled={loginLoading} className={`${AUTH_SUBMIT_CLASS} mt-2`}>
              {loginLoading ? spinnerLabel("Iniciando sesión...") : "Iniciar Sesión"}
            </PillButton>

            <div className="pt-2">{divider}</div>

            <div
              ref={googleButtonRef}
              className="flex min-h-[48px] w-full items-center justify-center overflow-hidden rounded-full [&>div]:!min-h-[48px] [&>div]:!w-full [&>div]:!justify-center"
              aria-label="Continuar con Google"
            />
            {googleLoading && <p className="text-center text-sm text-k-ink-muted">Conectando con Google...</p>}
            {/* googleError ya se muestra arriba del formulario. */}
          </form>
        </Tab>

        <Tab key="register" title="Registrarse">
          <form onSubmit={handleRegister} className="space-y-5">
            {registerError && <div className={AUTH_ERROR_CLASS}>{registerError}</div>}

            {/* 1. Correo — primero para reducir abandono */}
            <div className="space-y-2">
              <label htmlFor="register-email" className={AUTH_LABEL_CLASS}>
                Correo electrónico <span className={AUTH_REQUIRED_CLASS}>*</span>
              </label>
              <input
                id="register-email"
                type="email"
                placeholder="tu@kadesh.com.mx"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                required
                autoComplete="email"
                className={AUTH_INPUT_CLASS}
              />
            </div>

            {/* 2–3. Contraseñas + fortaleza */}
            <div className="space-y-2">
              <label htmlFor="register-password" className={AUTH_LABEL_CLASS}>
                Contraseña <span className={AUTH_REQUIRED_CLASS}>*</span>
              </label>
              <input
                id="register-password"
                type="password"
                placeholder="••••••••"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                required
                autoComplete="new-password"
                minLength={8}
                className={AUTH_INPUT_CLASS}
              />
              {registerPassword.length > 0 && (
                <div className="space-y-1.5 pt-0.5" aria-live="polite">
                  <div className="flex gap-1" role="presentation">
                    {[1, 2, 3].map((segment) => (
                      <div
                        key={segment}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          segment <= passwordStrength.filled ? passwordStrength.barClass : "bg-k-line"
                        }`}
                      />
                    ))}
                  </div>
                  <p
                    className={`text-xs font-medium ${
                      passwordStrength.level === "weak"
                        ? "text-red-700 dark:text-red-400"
                        : passwordStrength.level === "medium"
                          ? "text-amber-800 dark:text-amber-400"
                          : "text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {passwordStrength.label} — {passwordStrength.hint}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="register-confirm-password" className={AUTH_LABEL_CLASS}>
                Confirmar contraseña <span className={AUTH_REQUIRED_CLASS}>*</span>
              </label>
              <input
                id="register-confirm-password"
                type="password"
                placeholder="••••••••"
                value={registerConfirmPassword}
                onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                minLength={8}
                className={AUTH_INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
              <div className="min-w-0 space-y-2">
                <label htmlFor="register-name" className={AUTH_LABEL_CLASS}>
                  Nombre <span className={AUTH_REQUIRED_CLASS}>*</span>
                </label>
                <input
                  id="register-name"
                  type="text"
                  placeholder="Antonio"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  required
                  autoComplete="given-name"
                  className={AUTH_INPUT_CLASS}
                />
              </div>

              <div className="min-w-0 space-y-2">
                <label htmlFor="register-lastname" className={AUTH_LABEL_CLASS}>
                  Apellido paterno <span className={AUTH_REQUIRED_CLASS}>*</span>
                </label>
                <input
                  id="register-lastname"
                  type="text"
                  placeholder="Pérez"
                  value={registerLastName}
                  onChange={(e) => setRegisterLastName(e.target.value)}
                  required
                  autoComplete="family-name"
                  className={AUTH_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="register-company-name" className={AUTH_LABEL_CLASS}>
                Nombre de negocio <span className={AUTH_REQUIRED_CLASS}>*</span>
              </label>
              <input
                id="register-company-name"
                type="text"
                placeholder="Mi Empresa S.A. de C.V."
                value={registerCompanyName}
                onChange={(e) => setRegisterCompanyName(e.target.value)}
                required
                autoComplete="organization"
                className={AUTH_INPUT_CLASS}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="register-phone" className={AUTH_LABEL_CLASS}>
                Teléfono <span className="font-normal text-k-ink-muted">(opcional)</span>
              </label>
              <input
                id="register-phone"
                type="tel"
                placeholder="+52 55 1234 5678"
                value={registerPhone}
                onChange={(e) => setRegisterPhone(e.target.value)}
                autoComplete="tel"
                className={AUTH_INPUT_CLASS}
              />
            </div>

            {/* Código referido colapsable */}
            <div className="space-y-2">
              {!showReferralField ? (
                <button
                  type="button"
                  onClick={() => setShowReferralField(true)}
                  className="w-full rounded-sm text-left text-sm font-medium text-k-ink"
                >
                  <span className="underline decoration-k-ink/35 decoration-[1.5px] underline-offset-[3px] hover:decoration-k-ink">
                    ¿Tienes un código de referido?
                  </span>{" "}
                  <span className="font-normal text-k-ink-muted">Haz clic para agregarlo</span>
                </button>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="register-referral" className={AUTH_LABEL_CLASS}>
                      Código de referido <span className="font-normal text-k-ink-muted">(opcional)</span>
                    </label>
                    {!referralCodeFromUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowReferralField(false);
                          setRegisterReferralCode("");
                        }}
                        className="shrink-0 rounded-sm text-xs text-k-ink-muted transition-colors hover:text-k-ink"
                      >
                        Ocultar
                      </button>
                    )}
                  </div>
                  <input
                    id="register-referral"
                    type="text"
                    placeholder="Ej: KBC124"
                    value={registerReferralCode ?? ""}
                    onChange={(e) => setRegisterReferralCode(e.target.value)}
                    className={AUTH_INPUT_CLASS}
                  />
                </>
              )}
            </div>

            <div className="space-y-4 pt-2">
              <PillButton type="submit" disabled={registerLoading} className={AUTH_SUBMIT_CLASS}>
                {registerLoading ? spinnerLabel("Creando tu cuenta…") : "Crear cuenta gratis"}
              </PillButton>
              <div className="text-center">
                <p id="register-trust-strip-label" className="mb-1.5 text-xs text-k-ink-muted">
                  Incluido al registrarte
                </p>
                {/* Mono micro-meta, as `MonoMeta` (which does not forward aria props). */}
                <ul
                  aria-labelledby="register-trust-strip-label"
                  className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-k-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.06em] text-k-ink-muted"
                >
                  {REGISTER_TRUST_POINTS.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-1">{divider}</div>

            <div
              ref={googleButtonRef}
              className="flex min-h-[48px] w-full items-center justify-center overflow-hidden rounded-full [&>div]:!min-h-[48px] [&>div]:!w-full [&>div]:!justify-center"
              aria-label="Continuar con Google"
            />
            {googleLoading && <p className="text-center text-sm text-k-ink-muted">Conectando con Google...</p>}
            {googleError && <div className={AUTH_ERROR_CLASS}>{googleError}</div>}
          </form>
        </Tab>
      </Tabs>
    </AuthShell>
  );
}

function LoginPageFallback() {
  return (
    <BrandScope product="negocios" className="flex min-h-dvh items-center justify-center">
      <div className="size-10 animate-spin rounded-full border-2 border-k-ink border-b-transparent" />
    </BrandScope>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginPageContent />
    </Suspense>
  );
}
