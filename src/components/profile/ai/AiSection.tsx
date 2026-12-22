"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  AiSettingIcon,
  DashboardSquare01Icon,
  InformationCircleIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { Routes } from "kadesh/core/routes";
import type { NavAccessContext } from "kadesh/components/profile/usuarios/can";
import { AiCompanyInfoTab } from "./AiCompanyInfoTab";
import { AiDashboardTab } from "./AiDashboardTab";
import { AiSettingsSection } from "./AiSettingsSection";
import { cn } from "kadesh/utils/cn";
import {
  AI_BILLING_MODE_OPTIONS,
  KADESH_URIM_AI_NAME,
  type OnboardingContextKey,
} from "./constants";
import { useCompanyAiLive } from "./useCompanyAiLive";
import { aiMotionTransition, aiTabSwitchTransition } from "./motion";
import { AiSpinner } from "./AiVisuals";
import {
  AI_PAGE_MARK_CLASS,
  AI_STATUS_TONE,
  CARD_CLASS,
  CHIP_DOT_CLASS,
  META_CLASS,
  PAGE_TITLE_CLASS,
  QUIET_LINK_CLASS,
  SEGMENTED_SHELL_CLASS,
  aiTabClass,
  toneChipClass,
  type AiStatusKey,
} from "./aiStyles";

/** Same copy as the overview card status. */
const AI_STATUS_LABEL: Record<AiStatusKey, string> = {
  live: "Activa",
  untested: "Falta probar la conexión",
  off: "Sin activar",
};

type AiTab = "dashboard" | "info" | "settings";

type AiSectionProps = {
  companyId: string | null;
  canManageAi: boolean;
  isCompanyWide: boolean;
  /** Para enlazar cada paso o recomendación con la pantalla que la resuelve. */
  navCtx?: NavAccessContext;
};

/**
 * Pantalla de Kadesh AI: Dashboard, Información (perfil comercial) y Configuración.
 */
export function AiSection({
  companyId,
  canManageAi,
  isCompanyWide,
  navCtx,
}: AiSectionProps) {
  const { configured, isAiLive, billingMode, loading } =
    useCompanyAiLive(companyId);
  const [tab, setTab] = useState<AiTab | null>(null);
  const [infoStep, setInfoStep] = useState<OnboardingContextKey | undefined>();
  const reduce = useReducedMotion();

  const openInfo = (step?: OnboardingContextKey) => {
    setInfoStep(step);
    setTab("info");
  };

  if (!companyId) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={aiMotionTransition(reduce)}
        className={cn(CARD_CLASS, "p-6 sm:p-8")}
      >
        <h2 className="font-k-display text-xl font-bold tracking-[-0.02em] text-dash-ink">
          {KADESH_URIM_AI_NAME}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-dash-muted">
          No hay una empresa vinculada a tu cuenta. Crea o asocia un negocio en
          tu perfil para usar la IA.
        </p>
        <Link href={Routes.panelProfile} className={cn(QUIET_LINK_CLASS, "mt-5")}>
          Ir al perfil
          <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
        </Link>
      </motion.div>
    );
  }

  const tabs: { key: AiTab; label: string; icon: typeof SparklesIcon }[] = [
    { key: "dashboard", label: "Dashboard", icon: DashboardSquare01Icon },
    { key: "info", label: "Información", icon: InformationCircleIcon },
    ...(canManageAi
      ? [
          {
            key: "settings" as const,
            label: "Configuración",
            icon: AiSettingIcon,
          },
        ]
      : []),
  ];

  if (!loading && tab === null) {
    setTab(configured || !canManageAi ? "dashboard" : "settings");
  }

  const activeTab: AiTab | null =
    tab === "settings" && !canManageAi ? "dashboard" : tab;
  const subtitle =
    activeTab === "dashboard"
      ? "Tu asistente de ventas: qué hacer hoy y lo que ya sabe de tu negocio."
      : activeTab === "info"
        ? "Responde 4 preguntas sobre tu negocio. Mientras más completas, más precisos tus pasos y recomendaciones."
        : "Esta modalidad aplica a todo el equipo: los vendedores no ven esta pantalla, pero usarán la IA con lo que guardes aquí.";

  const status: AiStatusKey | null = loading
    ? null
    : isAiLive
      ? "live"
      : configured
        ? "untested"
        : "off";
  const billingLabel =
    AI_BILLING_MODE_OPTIONS.find((option) => option.value === billingMode)
      ?.label ?? null;

  return (
    <div className="min-w-0 space-y-5">
      <div className="min-w-0" data-tour="ai-header">
        <div className="flex items-center gap-3 sm:gap-3.5">
          {/* Kadesh AI keeps its violet→blue mark: the only gradient in the panel. */}
          <span aria-hidden="true" className={AI_PAGE_MARK_CLASS}>
            <HugeiconsIcon icon={SparklesIcon} size={22} strokeWidth={1.8} />
          </span>
          <h2 className={PAGE_TITLE_CLASS}>{KADESH_URIM_AI_NAME}</h2>
        </div>
        <div className="mt-2.5 flex min-h-[22px] flex-wrap items-center gap-x-2.5 gap-y-1.5">
          {status ? (
            <span className={toneChipClass(AI_STATUS_TONE[status])}>
              <span aria-hidden="true" className={CHIP_DOT_CLASS} />
              {AI_STATUS_LABEL[status]}
            </span>
          ) : (
            <span className="dash-shimmer block h-[22px] w-24 rounded-full" />
          )}
          {status && status !== "off" && billingLabel ? (
            <span className={cn(META_CLASS, "text-[0.7rem]")}>{billingLabel}</span>
          ) : null}
        </div>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-dash-muted">
          {activeTab ? subtitle : "Cargando tu configuración de IA…"}
        </p>
      </div>

      <div
        className={cn(SEGMENTED_SHELL_CLASS, "flex w-full sm:inline-flex sm:w-auto")}
        role="tablist"
        data-tour="ai-tabs"
        aria-label={`${KADESH_URIM_AI_NAME} secciones`}
      >
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            data-tour={`ai-tab-${item.key}`}
            aria-selected={activeTab === item.key}
            onClick={() => {
              if (item.key === "info") setInfoStep(undefined);
              setTab(item.key);
            }}
            className={aiTabClass(activeTab === item.key)}
          >
            <HugeiconsIcon
              icon={item.icon}
              size={16}
              className="hidden shrink-0 sm:block"
            />
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!activeTab ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={aiTabSwitchTransition(reduce)}
            className={cn(CARD_CLASS, "flex items-center justify-center py-16")}
          >
            <AiSpinner />
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={aiTabSwitchTransition(reduce)}
          >
            {activeTab === "dashboard" ? (
              <AiDashboardTab
                companyId={companyId}
                canManageAi={canManageAi}
                isCompanyWide={isCompanyWide}
                navCtx={navCtx}
                onOpenSettings={() => setTab("settings")}
                onOpenCompanyInfo={openInfo}
              />
            ) : activeTab === "info" ? (
              <AiCompanyInfoTab
                companyId={companyId}
                initialStep={infoStep}
                onOpenDashboard={() => setTab("dashboard")}
              />
            ) : (
              <AiSettingsSection
                companyId={companyId}
                onOpenCompanyInfo={() => openInfo()}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
