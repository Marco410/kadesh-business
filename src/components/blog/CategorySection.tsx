"use client";

import Image from 'next/image';
import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import { Image01Icon } from '@hugeicons/core-free-icons';
import { Container } from 'kadesh/components/brand';
import { useCategories } from './hooks/useCategories';
import BlogErrorState from './BlogErrorState';
import { getCategoryLabel } from './constants';
import { Routes } from 'kadesh/core/routes';
import { friendlyErrorText } from 'kadesh/utils/errorText';
import type { BlogCategoryCard } from './types';

const HEADING_CLASS =
  'font-k-display text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-k-ink text-balance';

/** One row that scrolls sideways on phones and wraps from `md`. */
const ROW_CLASS =
  'flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible';

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="blog-categories-heading" className="py-14 lg:py-20">
      <Container>{children}</Container>
    </section>
  );
}

export default function CategorySection({
  initialCategories = [],
}: {
  /** Las que ya trajo el servidor. Si llegan, no se consultan desde el navegador. */
  initialCategories?: BlogCategoryCard[];
}) {
  // Respaldo: solo se piden aquí si el servidor no las pudo traer.
  const hasInitial = initialCategories.length > 0;
  const fetched = useCategories({ skip: hasInitial });
  const categories: BlogCategoryCard[] = hasInitial ? initialCategories : fetched.categories;
  const loading = !hasInitial && fetched.loading;
  const error = hasInitial ? undefined : fetched.error;

  if (loading) {
    return (
      <SectionShell>
        <h2 id="blog-categories-heading" className={HEADING_CLASS}>
          Explora por categoría
        </h2>
        <div aria-hidden="true" className={`mt-7 ${ROW_CLASS}`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex h-[4.25rem] w-48 shrink-0 animate-pulse items-center gap-3 rounded-[1.25rem] border border-k-line bg-k-surface p-2 pr-5 motion-reduce:animate-none"
            >
              <div className="size-13 rounded-[0.9rem] bg-k-tile" />
              <div className="h-3.5 w-20 rounded-full bg-k-tile" />
            </div>
          ))}
        </div>
      </SectionShell>
    );
  }

  if (error) {
    return (
      <SectionShell>
        <h2 id="blog-categories-heading" className="sr-only">
          Explora por categoría
        </h2>
        <BlogErrorState
          message={friendlyErrorText(error, 'Error desconocido al cargar las categorías')}
          title="Error al cargar las categorías"
        />
      </SectionShell>
    );
  }

  if (categories.length === 0) return null;

  return (
    <SectionShell>
      <h2 id="blog-categories-heading" className={HEADING_CLASS}>
        Explora por categoría
      </h2>

      <ul className={`mt-7 ${ROW_CLASS}`}>
        {categories.map((category) => {
          const categoryLabel = getCategoryLabel(category.name || '');

          return (
            <li key={category.id} className="shrink-0">
              <Link
                href={`${Routes.blog.index}?category=${category.url}`}
                className="group flex items-center gap-3 rounded-[1.25rem] border border-k-line bg-k-surface p-2 pr-5 shadow-k-soft transition-[border-color] duration-150 hover:border-k-ink-muted"
              >
                <span className="relative grid size-13 shrink-0 place-items-center overflow-hidden rounded-[0.9rem] bg-k-tile text-k-ink-muted">
                  {category.image?.url ? (
                    <Image
                      src={category.image.url}
                      alt=""
                      fill
                      sizes="52px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <HugeiconsIcon icon={Image01Icon} size={22} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </span>
                <span className="whitespace-nowrap font-k-display text-[1rem] font-semibold tracking-[-0.01em] text-k-ink">
                  {categoryLabel}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
