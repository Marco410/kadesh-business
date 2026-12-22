"use client";

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { BrandScope, Container, DISPLAY_CLASS, LEAD_CLASS } from 'kadesh/components/brand';
import { BrandNavigation, Footer } from 'kadesh/components/layout';
import { BlogSection, CategorySection } from 'kadesh/components/blog';
import { NewsletterSubscription } from 'kadesh/components/newsletter';
import { Routes } from 'kadesh/core/routes';
import BlogSidebar from './BlogSidebar';
import type {
  BlogCategoryCard,
  BlogPost,
  BlogSidebarCategory,
  BlogSidebarPost,
} from './types';

/** Con la columna a la derecha caben 2 tarjetas por fila en sm y 3 en xl. */
const GRID_WITH_SIDEBAR = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3';

function BlogFilters() {
  const searchParams = useSearchParams();
  const categoryUrl = searchParams.get('category');

  return (
    categoryUrl && (
      <Link
        href={Routes.blog.index}
        className="inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-k-line px-4.5 font-k-display text-[0.92rem] font-semibold text-k-ink transition-colors duration-150 hover:border-k-ink"
        aria-label="Limpiar filtros de categoría"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} aria-hidden="true" />
        <span>Limpiar filtros</span>
      </Link>
    )
  );
}

type BlogIndexClientProps = {
  initialPosts: BlogPost[];
  initialCount?: number;
  initialCategory?: string | null;
  /** Lo más leído del blog, para la columna derecha. */
  mostViewed?: BlogSidebarPost[];
  /** Categorías del blog, debajo de la publicidad. */
  categories?: BlogSidebarCategory[];
  /** Todas las categorías, para el carrusel "Explora por categoría". */
  categoryCards?: BlogCategoryCard[];
};

/**
 * Blog index on brand v2: a quiet title block on the canvas (no orange hero), the newest post
 * leading the grid, the reading sidebar, categories and the newsletter.
 */
export default function BlogIndexClient({
  initialPosts,
  initialCount = 0,
  initialCategory = null,
  mostViewed = [],
  categories = [],
  categoryCards = [],
}: BlogIndexClientProps) {
  return (
    <BrandScope product="negocios" className="min-h-screen">
      <BrandNavigation />

      <header className="pb-8 pt-28 lg:pb-12 lg:pt-36">
        <Container>
          <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-12">
            <h1 className={`${DISPLAY_CLASS} text-k-ink`}>Blog KADESH</h1>
            <p className={LEAD_CLASS}>
              Guías y consejos para prospectar, organizar y cerrar más ventas B2B
            </p>
          </div>
          <Suspense fallback={null}>
            <nav aria-label="Filtros del blog" className="mt-6 empty:hidden">
              <BlogFilters />
            </nav>
          </Suspense>
        </Container>
      </header>

      <Container className="grid gap-12 pb-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <main className="min-w-0">
          <BlogSection
            initialPosts={initialPosts}
            initialCount={initialCount}
            initialCategory={initialCategory}
            gridClassName={GRID_WITH_SIDEBAR}
            featuredFirst
          />
        </main>
        <BlogSidebar
          title="Lo más leído"
          posts={mostViewed}
          ranked
          categories={categories}
          activeCategory={initialCategory}
        />
      </Container>

      <CategorySection initialCategories={categoryCards} />
      <NewsletterSubscription className="pb-14 lg:pb-20" />
      <Footer />
    </BrandScope>
  );
}
