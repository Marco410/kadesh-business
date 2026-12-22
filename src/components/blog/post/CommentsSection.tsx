"use client";

import { useState } from 'react';
import Image from 'next/image';
import { usePostComments } from '../hooks/usePostComments';
import { ConfirmModal } from '../../shared';
import Avatar from './AuthorAvatar';
import { HugeiconsIcon } from '@hugeicons/react';
import { Delete02Icon } from '@hugeicons/core-free-icons';
import { useUser } from 'kadesh/utils/UserContext';
import { Routes } from 'kadesh/core/routes';
import { formatLongDateMx } from 'kadesh/utils/format-date';
import { PillButton } from 'kadesh/components/brand';

interface CommentsSectionProps {
  postId: string;
}

export default function CommentsSection({ postId }: CommentsSectionProps) {
  const {
    comments,
    commentsCount,
    comment,
    setComment,
    isSubmitting,
    isCreatingComment,
    isDeletingComment,
    handleSubmit,
    handleDelete,
  } = usePostComments(postId);

  const { user } = useUser();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);

  const openDeleteModal = (commentId: string) => {
    setCommentToDelete(commentId);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setCommentToDelete(null);
  };

  const confirmDelete = () => {
    if (commentToDelete) {
      handleDelete(commentToDelete);
      closeDeleteModal();
    }
  };

  return (
    <section id="comments-section" className="mt-12 scroll-mt-24">
      <h2 className="mb-6 font-k-display text-[clamp(1.6rem,3vw,2rem)] font-bold leading-[1.1] tracking-[-0.03em] text-k-ink">
        Comentarios <span className="font-k-mono text-[0.6em] font-medium tracking-normal text-k-ink-muted">({commentsCount})</span>
      </h2>
      
      <div className="space-y-6">
        { user ? (
        <form onSubmit={handleSubmit}>
          <div className="rounded-k-card border border-k-line bg-k-surface p-4 shadow-k-soft sm:p-5">
            <label htmlFor="blog-comment" className="sr-only">
              Escribe tu comentario
            </label>
            <textarea
              id="blog-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Escribe tu comentario..."
              className="min-h-[120px] w-full resize-none rounded-[1.25rem] border-[1.5px] border-k-line bg-k-canvas p-4 leading-relaxed text-k-ink placeholder:text-k-ink-muted focus:border-k-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-k-accent-strong"
              rows={4}
              disabled={isSubmitting || isCreatingComment}
            />
            <div className="mt-3 flex justify-end">
              <PillButton
                type="submit"
                size="sm"
                arrow={false}
                fullWidthOnPhone
                disabled={!comment.trim() || isSubmitting || isCreatingComment}
              >
                {isSubmitting || isCreatingComment ? 'Publicando...' : 'Publicar comentario'}
              </PillButton>
            </div>
          </div>
        </form>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-k-card bg-k-tile px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="leading-relaxed text-k-ink-body">
              ¿Quieres unirte a la conversación?{' '}
              <span className="font-semibold text-k-ink">
                Inicia sesión para dejar tu comentario.
              </span>
            </p>
            <PillButton href={Routes.auth.login} size="sm" fullWidthOnPhone>
              Iniciar sesión
            </PillButton>
          </div>
        )}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <p className="py-6 text-k-ink-muted">
              No hay comentarios aún. ¡Sé el primero en comentar!
            </p>
          ) : (
            comments.map((commentItem) => (
              <div
                key={commentItem.id}
                className="rounded-k-card border border-k-line bg-k-surface p-5 sm:p-6"
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <Avatar
                    author={commentItem.user ? {
                      id: commentItem.user.id,
                      name: commentItem.user.name,
                      lastName: commentItem.user.lastName,
                      username: commentItem.user.username,
                      verified: commentItem.user.verified,
                      profileImage: commentItem.user.profileImage,
                      createdAt: '',
                    } : null}
                    size={40}
                    verify={commentItem.user?.verified || false}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="font-k-display font-semibold tracking-[-0.01em] text-k-ink">
                        {commentItem.user
                          ? `${commentItem.user.name} ${commentItem.user.lastName}`
                          : 'Usuario anónimo'}
                      </p>
                      {commentItem.user?.verified && (
                        <Image
                          src="/icons/firmar.png"
                          alt="Verificado"
                          width={16}
                          height={16}
                          className="object-contain"
                        />
                      )}
                      {commentItem.user && (
                        <span className="text-[0.88rem] text-k-ink-muted">
                          @{commentItem.user.username}
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap break-words leading-relaxed text-k-ink-body">
                      {commentItem.comment}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <p className="font-k-mono text-[0.72rem] uppercase tracking-[0.06em] text-k-ink-muted">
                        <time dateTime={commentItem.createdAt}>{formatLongDateMx(commentItem.createdAt)}</time>
                      </p>
                      {
                        commentItem.user?.id === user?.id && (
                          <button
                            onClick={() => openDeleteModal(commentItem.id)}
                            disabled={isDeletingComment}
                            className="grid size-10 place-items-center rounded-full text-k-ink-muted transition-colors hover:bg-k-tile hover:text-[#b42318] disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-[#ff8a7a]"
                            title="Eliminar comentario"
                            aria-label="Eliminar comentario"
                          >
                            <HugeiconsIcon icon={Delete02Icon} size={18} aria-hidden="true" />
                          </button>
                        )
                      }
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        title="Eliminar comentario"
        message="¿Estás seguro de que deseas eliminar este comentario? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        isLoading={isDeletingComment}
        confirmButtonColor="red"
      />
    </section>
  );
}

