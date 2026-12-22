"use client";

import Image from 'next/image';
import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  FavouriteIcon,
  BubbleChatIcon,
  Bookmark02Icon,
  ViewIcon,
  Image01Icon,
} from '@hugeicons/core-free-icons';

import { BlogPost } from './types';
import { getCategoryLabel } from './constants';
import { Routes } from 'kadesh/core/routes';
import { useUser } from 'kadesh/utils/UserContext';
import { usePostFavorites } from './hooks/usePostFavorites';
import { formatShortDateMx } from 'kadesh/utils/format-date';

interface BlogCardProps {
  post: BlogPost;
  index: number;
  showExcerpt?: boolean;
  /**
   * The first post of the first page leads the grid: cover beside the text from `md`, bigger
   * title. Same data and links as a regular card.
   */
  featured?: boolean;
}

const countFormat = new Intl.NumberFormat('es-MX');

/**
 * Post card on brand v2: white tile, soft shadow, cover on top (beside the text when featured),
 * category as a light glass chip over the cover and counts in mono. No entrance animation.
 */
export default function BlogCard({ post, index, showExcerpt = true, featured = false }: BlogCardProps) {
  const categoryLabel = getCategoryLabel(post.category?.name || '');
  const publishedAt = post.publishedAt || post.createdAt;

  const { user } = useUser();

  const {
    isFavorited,
    loading: favoritesLoading,
    isCreatingFavorite,
    isDeletingFavorite,
    handleFavorite,
  } = usePostFavorites(post.id);

  const counts = [
    { icon: FavouriteIcon, value: post.post_likesCount || 0, label: 'Me gusta' },
    { icon: BubbleChatIcon, value: post.commentsCount || 0, label: 'Comentarios' },
    { icon: ViewIcon, value: post.post_viewsCount || 0, label: 'Vistas' },
  ];

  return (
    <article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-k-card border border-k-line bg-k-surface shadow-k-soft transition-[border-color] duration-150 hover:border-k-ink-muted ${
        featured ? 'sm:col-span-full md:flex-row' : ''
      }`}
    >
      <Link
        href={Routes.blog.post(post.url)}
        className={`flex min-w-0 flex-1 flex-col rounded-k-card focus-visible:outline-offset-[-2px] ${
          featured ? 'md:flex-row' : ''
        }`}
      >
        <div
          className={`relative w-full shrink-0 overflow-hidden bg-k-tile ${
            featured ? 'aspect-[16/10] md:aspect-auto md:min-h-[20rem] md:w-1/2' : 'aspect-[16/10]'
          }`}
        >
          {post.image?.url ? (
            <Image
              src={post.image.url}
              alt={post.title}
              fill
              priority={featured && index === 0}
              sizes={
                featured
                  ? '(min-width: 1280px) 34rem, (min-width: 768px) 50vw, 92vw'
                  : '(min-width: 1280px) 17rem, (min-width: 640px) 45vw, 92vw'
              }
              className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-k-ink-muted">
              <HugeiconsIcon icon={Image01Icon} size={28} strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}

          <span className="absolute left-3 top-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-white/90 px-3 py-1.5 text-[0.78rem] font-medium text-[#141414] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] backdrop-blur-md">
            {categoryLabel}
          </span>
        </div>

        <div className={`flex min-w-0 flex-1 flex-col p-5 ${featured ? 'md:justify-center md:p-8' : ''}`}>
          <p className="flex min-w-0 items-center gap-2 text-[0.85rem] text-k-ink-muted">
            <span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-k-ink font-k-display text-[0.72rem] font-bold text-k-on-ink">
              {post.author?.profileImage?.url ? (
                <Image
                  src={post.author.profileImage.url}
                  alt={post.author.name}
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              ) : (
                <span aria-hidden="true">{post.author?.name?.charAt(0) || 'A'}</span>
              )}
            </span>
            <span className="truncate font-medium text-k-ink">{post.author?.name || 'Autor'}</span>
            <span aria-hidden="true">·</span>
            {/* Hora de México fija: igual en el servidor (UTC) y en el navegador. */}
            <time dateTime={publishedAt} className="shrink-0 font-k-mono text-[0.72rem] uppercase tracking-[0.06em]">
              {formatShortDateMx(publishedAt)}
            </time>
          </p>

          <h3
            className={`mt-3.5 font-k-display font-bold text-k-ink text-balance underline-offset-[0.18em] decoration-[1.5px] group-hover:underline ${
              featured
                ? 'text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.08] tracking-[-0.03em]'
                : 'line-clamp-3 text-[1.2rem] leading-[1.18] tracking-[-0.02em]'
            }`}
          >
            {post.title}
          </h3>

          {showExcerpt && post.excerpt ? (
            <p
              className={`mt-2.5 leading-relaxed text-k-ink-body ${
                featured ? 'line-clamp-4 text-[1.05rem] max-w-[56ch]' : 'line-clamp-3 text-[0.95rem]'
              }`}
            >
              {post.excerpt}
            </p>
          ) : null}

          <div className="mt-auto flex items-center gap-4 pt-5 text-k-ink-muted">
            {counts.map((count) => (
              <span key={count.label} className="flex items-center gap-1.5">
                <HugeiconsIcon icon={count.icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                <span className="sr-only">{count.label}:</span>
                <span className="font-k-mono text-[0.75rem] tabular-nums">{countFormat.format(count.value)}</span>
              </span>
            ))}
          </div>
        </div>
      </Link>

      {user?.id && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleFavorite();
          }}
          className={`absolute bottom-3.5 right-3.5 grid size-10 place-items-center rounded-full transition-colors duration-150 ${
            isFavorited ? 'bg-k-ink text-k-on-ink' : 'text-k-ink-muted hover:bg-k-tile hover:text-k-ink'
          } ${isCreatingFavorite || isDeletingFavorite || favoritesLoading ? 'cursor-wait opacity-50' : 'cursor-pointer'}`}
          aria-label="Guardar artículo"
          aria-pressed={isFavorited}
        >
          <HugeiconsIcon icon={Bookmark02Icon} size={18} strokeWidth={2} />
        </button>
      )}
    </article>
  );
}
