"use client";

import Image from 'next/image';
import Link from 'next/link';
import type { BlogPostDetail, BlogSidebarCategory, RelatedPostsResult } from '../types';
import { getCategoryLabel } from '../constants';
import { Routes } from 'kadesh/core/routes';
import renderers from 'kadesh/utils/renderes';
import { DocumentRenderer } from '@keystone-6/document-renderer';
import { Container } from 'kadesh/components/brand';
import PostActions from './PostActions';
import AuthorCard from './AuthorCard';
import CommentsSection from './CommentsSection';
import BlogSidebar from '../BlogSidebar';
import { ARTICLE_BODY_CLASS } from './article-body';
import { dayKeyMx, formatLongDateMx } from 'kadesh/utils/format-date';

interface BlogPostDetailProps {
  post: BlogPostDetail;
  /** Para la columna derecha (relacionados o, si no hay, los más recientes). */
  related?: RelatedPostsResult;
  /** Categorías del blog, debajo de la publicidad. */
  categories?: BlogSidebarCategory[];
}

/** Article title: a step below the display size, since post titles run long. */
const POST_TITLE_CLASS =
  'font-k-display font-extrabold text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[1.02] tracking-[-0.035em] text-balance break-words text-k-ink';

/**
 * Post on brand v2 (read mode): title and dates on the canvas, the cover in a rounded frame below
 * (no photo-with-scrim hero), then a ~68ch reading column with the sidebar on the right.
 */
export default function BlogPostDetailComponent({ post, related, categories }: BlogPostDetailProps) {
  const categoryLabel = getCategoryLabel(post.category?.name || '');
  const publishedAt = post.publishedAt || post.createdAt;
  // "Actualizado" solo si cae otro día que la publicación, contando días de México.
  const showUpdated = Boolean(post.updatedAt) && dayKeyMx(post.updatedAt) !== dayKeyMx(publishedAt);

  return (
    <article className="pb-6">
      <Container className="pt-24 lg:pt-28">
        <nav aria-label="Miga de pan">
          <ol className="flex flex-wrap items-center gap-x-2 text-[0.88rem] text-k-ink-muted">
            <li>
              <Link href={Routes.home} className="inline-flex min-h-11 items-center underline-offset-[0.2em] hover:text-k-ink hover:underline">
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={Routes.blog.index} className="inline-flex min-h-11 items-center underline-offset-[0.2em] hover:text-k-ink hover:underline">
                Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="min-w-0 max-w-full truncate font-medium leading-[2.75rem] text-k-ink" aria-current="page">
              {post.title}
            </li>
          </ol>
        </nav>

        <header className="mt-4 max-w-[56rem] lg:mt-6">
          <h1 className={POST_TITLE_CLASS}>{post.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Link
              href={`${Routes.blog.index}?category=${post.category?.url}`}
              className="inline-flex h-9 items-center rounded-full bg-k-ink px-4 text-[0.85rem] font-medium text-k-on-ink hover:text-k-on-ink"
            >
              {categoryLabel}
            </Link>
            <p className="font-k-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.06em] text-k-ink-muted">
              <span>Publicado el: </span>
              {/* Hora de México fija: igual en el servidor (UTC) y en el navegador. */}
              <time className="text-k-ink" dateTime={publishedAt}>
                {formatLongDateMx(publishedAt)}
              </time>
              {showUpdated && (
                <>
                  <span> · Actualizado el: </span>
                  <time className="text-k-ink" dateTime={post.updatedAt}>
                    {formatLongDateMx(post.updatedAt)}
                  </time>
                </>
              )}
            </p>
          </div>
        </header>

        {post.image?.url ? (
          <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-k-card bg-k-tile sm:aspect-[2/1] lg:mt-10 lg:rounded-k-stage">
            <Image
              src={post.image.url}
              alt={post.title}
              fill
              sizes="(min-width: 1280px) 77.5rem, 100vw"
              className="object-cover"
              priority
            />
          </div>
        ) : null}
      </Container>

      {/* Columna de lectura (~68ch) y, a la derecha, relacionados + publicidad + categorías. */}
      <Container className="mt-10 grid gap-14 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <main className="min-w-0 max-w-[44rem]">
          <div className="mb-8">
            <PostActions
              postId={post.id}
              viewsCount={post.post_viewsCount}
              postUrl={Routes.blog.post(post.url)}
              postTitle={post.title}
            />
          </div>

          <div className={`mb-10 ${ARTICLE_BODY_CLASS}`}>
            <DocumentRenderer document={post.content?.document ?? []} renderers={renderers} />
          </div>

          <div className="mb-8 flex flex-col gap-5 border-y border-k-line py-6 lg:flex-row lg:items-center">
            <AuthorCard author={post.author} />
            <PostActions
              postId={post.id}
              viewsCount={post.post_viewsCount}
              postUrl={Routes.blog.post(post.url)}
              postTitle={post.title}
            />
          </div>

          {post.tags && post.tags.length > 0 && (
            <ul aria-label="Etiquetas" className="mb-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li
                  key={tag.name}
                  className="rounded-full bg-k-tile px-3.5 py-1.5 font-k-mono text-[0.75rem] text-k-ink-body"
                >
                  #{tag.name}
                </li>
              ))}
            </ul>
          )}

          <CommentsSection postId={post.id} />
        </main>

        <BlogSidebar
          title={related?.related ? 'Artículos relacionados' : 'Lo más reciente'}
          posts={related?.posts ?? []}
          categories={categories}
          activeCategory={post.category?.url}
        />
      </Container>
    </article>
  );
}
