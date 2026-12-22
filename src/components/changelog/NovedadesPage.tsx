"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@apollo/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import {
  Accent,
  BrandScope,
  Container,
  DISPLAY_CLASS,
  FaqAccordion,
  LEAD_CLASS,
  MonoMeta,
  PillButton,
  Section,
  SectionHeading,
} from "kadesh/components/brand";
import { BrandNavigation, Footer } from "kadesh/components/layout";
import { Routes } from "kadesh/core/routes";
import ChangelogTimeline from "./ChangelogTimeline";
import ChangelogEmptyState from "./ChangelogEmptyState";
import ChangelogLoadingSkeleton from "./ChangelogLoadingSkeleton";
import { CHANGELOG_PAGE_SIZE } from "./constants";
import { SAAS_CHANGELOG_LIST_QUERY } from "./queries";
import type {
  SaasChangelogListResponse,
  SaasChangelogListVariables,
} from "./types";
import { NOVEDADES_FAQ } from "./novedades-seo";

/**
 * /novedades on brand v2 (read mode): title on the canvas, the release list in a reading column
 * (version and date on the left from `md`, notes on the right), FAQ and a quiet CTA strip.
 */
export default function NovedadesPage() {
  const [loadedCount, setLoadedCount] = useState(CHANGELOG_PAGE_SIZE);

  const { data, loading, error, fetchMore } = useQuery<
    SaasChangelogListResponse,
    SaasChangelogListVariables
  >(SAAS_CHANGELOG_LIST_QUERY, {
    variables: { take: loadedCount, skip: 0 },
  });

  const releases = data?.systemReleases ?? [];
  const totalCount = data?.systemReleasesCount ?? 0;
  const hasMore = releases.length < totalCount;
  const [loadingMore, setLoadingMore] = useState(false);

  const handleLoadMore = useCallback(async () => {
    const nextTake = loadedCount + CHANGELOG_PAGE_SIZE;
    setLoadingMore(true);
    try {
      await fetchMore({
        variables: { take: nextTake, skip: 0 },
        updateQuery: (prev, { fetchMoreResult }) => {
          if (!fetchMoreResult) return prev;
          return fetchMoreResult;
        },
      });
      setLoadedCount(nextTake);
    } finally {
      setLoadingMore(false);
    }
  }, [fetchMore, loadedCount]);

  const isInitialLoading = loading && !data;
  const showEmpty = !isInitialLoading && !error && releases.length === 0;

  return (
    <BrandScope product="negocios" className="min-h-screen">
      <BrandNavigation />

      <main>
        <header className="pb-6 pt-28 lg:pb-10 lg:pt-36">
          <Container>
            <div className="max-w-4xl">
              <h1 className={`${DISPLAY_CLASS} text-k-ink`}>
                <Accent>Novedades</Accent> de KADESH Negocios
              </h1>
              <p className={`${LEAD_CLASS} mt-5.5`}>
                Consulta las versiones publicadas, mejoras en prospección B2B,
                CRM, cotizaciones y el resto de la plataforma SaaS.
              </p>
            </div>
          </Container>
        </header>

        <section aria-labelledby="changelog-heading" className="pb-16 pt-6 lg:pb-24">
          <Container>
            <h2 id="changelog-heading" className="sr-only">
              Historial de versiones
            </h2>

            <div className="max-w-[60rem]">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3.5 rounded-k-card border border-k-line bg-k-surface px-5 py-5 sm:px-6"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fdecea] text-[#b42318] dark:bg-[#2a1412] dark:text-[#ff8a7a]">
                    <HugeiconsIcon icon={Alert02Icon} size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <p className="pt-2 leading-relaxed text-k-ink-body">
                    No pudimos cargar las novedades. Intenta de nuevo en unos
                    momentos.
                  </p>
                </div>
              )}

              {isInitialLoading && <ChangelogLoadingSkeleton />}

              {showEmpty && <ChangelogEmptyState />}

              {!isInitialLoading && releases.length > 0 && (
                <>
                  <MonoMeta className="mb-4 border-b border-k-line pb-4">
                    {totalCount === 1
                      ? "1 versión publicada"
                      : `${totalCount} versiones publicadas`}
                  </MonoMeta>
                  <ChangelogTimeline releases={releases} />

                  {hasMore && (
                    <div className="mt-10 flex justify-center">
                      <PillButton
                        variant="ghost"
                        arrow={false}
                        fullWidthOnPhone
                        disabled={loadingMore}
                        onClick={() => void handleLoadMore()}
                      >
                        {loadingMore ? (
                          <span className="inline-flex items-center gap-2">
                            <HugeiconsIcon
                              icon={Loading03Icon}
                              size={18}
                              className="animate-spin motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                            Cargando…
                          </span>
                        ) : (
                          `Cargar más versiones (${releases.length} de ${totalCount})`
                        )}
                      </PillButton>
                    </div>
                  )}
                </>
              )}
            </div>
          </Container>
        </section>

        <Section tone="surface" ariaLabelledby="novedades-faq-heading">
          <SectionHeading
            id="novedades-faq-heading"
            title="Preguntas frecuentes sobre las actualizaciones"
            lead="Respuestas sobre el changelog de KADESH Negocios para equipos de venta B2B en México."
          />
          <FaqAccordion items={NOVEDADES_FAQ} idPrefix="novedades" />
        </Section>

        <section aria-label="Probar las últimas funciones" className="py-14 lg:py-20">
          <Container>
            <div className="flex flex-col items-start gap-5 rounded-k-card bg-k-tile px-6 py-6 md:flex-row md:items-center md:justify-between md:px-8">
              <p className="max-w-[62ch] font-k-display text-[1.15rem] font-semibold leading-snug tracking-[-0.01em] text-k-ink">
                ¿Quieres probar las últimas funciones en tu cuenta?
              </p>
              <PillButton href={Routes.panel} fullWidthOnPhone>
                Ir al panel de control
              </PillButton>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </BrandScope>
  );
}
