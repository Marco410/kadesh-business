"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  FavouriteIcon,
  BubbleChatIcon,
  Bookmark02Icon,
  ViewIcon,
  ShareIcon,
} from '@hugeicons/core-free-icons';
import { usePostLikes } from '../hooks/usePostLikes';
import { usePostComments } from '../hooks/usePostComments';
import { usePostFavorites } from '../hooks/usePostFavorites';
import { SITE_URL } from 'kadesh/core/site';
import { useUser } from 'kadesh/utils/UserContext';
import ConfirmModal from 'kadesh/components/shared/ConfirmModal';
import { Routes } from 'kadesh/core/routes';

/** Small pill per action; selected (liked, saved) goes ink, like every selection on brand v2. */
const ACTION_CLASS =
  'inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border px-3 text-[0.9rem] transition-colors duration-150';
const IDLE_CLASS = 'border-k-line bg-k-surface text-k-ink-body hover:border-k-ink hover:text-k-ink';
const SELECTED_CLASS = 'border-k-ink bg-k-ink text-k-on-ink';
const COUNT_CLASS = 'font-k-mono text-[0.78rem] tabular-nums';

interface PostActionsProps {
  postId: string;
  viewsCount: number;
  postUrl?: string;
  postTitle?: string;
}

export default function PostActions({ postId, viewsCount, postUrl, postTitle }: PostActionsProps) {
  const router = useRouter();
  const { user } = useUser();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCopiedMessage, setShowCopiedMessage] = useState(false);
  const {
    likesCount,
    isLiked,
    loading: likesLoading,
    isCreatingLike,
    isDeletingLike,
    handleLike,
  } = usePostLikes(postId);

  const { commentsCount } = usePostComments(postId);

  const {
    isFavorited,
    loading: favoritesLoading,
    isCreatingFavorite,
    isDeletingFavorite,
    handleFavorite,
  } = usePostFavorites(postId);

  const handleLikeClick = () => {
    if (!user?.id) {
      setShowAuthModal(true);
      return;
    }
    handleLike();
  };

  const handleGoToAuth = () => {
    setShowAuthModal(false);
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    router.push(`${Routes.auth.login}?redirect=${currentPath}&tab=register`);
  };

  const handleCommentsClick = () => {
    const commentsSection = document.getElementById('comments-section');
    if (commentsSection) {
      commentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleShare = async () => {
    const baseUrl = SITE_URL;
    const url = postUrl 
      ? `${baseUrl}${postUrl.startsWith('/') ? postUrl : `/${postUrl}`}`
      : typeof window !== 'undefined' 
        ? window.location.href 
        : '';
    
    const title = postTitle || 'Artículo de KADESH';
    const text = `¡Hola! Encontré este artículo en KADESH y pensé que podría gustarte. 🌟\n\n ${title}\nDale un vistazo :)`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url,
        });
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShowCopiedMessage(true);
      setTimeout(() => setShowCopiedMessage(false), 2000);
    } catch (error) {
      console.error('Error al copiar al portapapeles:', error);
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setShowCopiedMessage(true);
        setTimeout(() => setShowCopiedMessage(false), 2000);
      } catch (err) {
        console.error('Error al copiar:', err);
      }
      document.body.removeChild(textArea);
    }
  };

  const busyLike = isCreatingLike || isDeletingLike || likesLoading;
  const busyFavorite = isCreatingFavorite || isDeletingFavorite || favoritesLoading;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={handleLikeClick}
        className={`${ACTION_CLASS} ${isLiked ? SELECTED_CLASS : IDLE_CLASS} ${busyLike ? 'cursor-wait opacity-50' : 'cursor-pointer'}`}
        aria-label="Dar like al artículo"
        aria-pressed={isLiked}
      >
        <HugeiconsIcon icon={FavouriteIcon} size={18} strokeWidth={2} aria-hidden="true" />
        <span className={COUNT_CLASS}>{likesCount}</span>
      </button>
      <button
        type="button"
        onClick={handleCommentsClick}
        className={`${ACTION_CLASS} ${IDLE_CLASS} cursor-pointer`}
        aria-label="Ver comentarios"
      >
        <HugeiconsIcon icon={BubbleChatIcon} size={18} strokeWidth={2} aria-hidden="true" />
        <span className={COUNT_CLASS}>{commentsCount}</span>
      </button>
      <span className={`${ACTION_CLASS} border-transparent text-k-ink-muted`}>
        <HugeiconsIcon icon={ViewIcon} size={18} strokeWidth={2} aria-hidden="true" />
        <span className="sr-only">Vistas:</span>
        <span className={COUNT_CLASS}>{viewsCount}</span>
      </span>
      <button
        type="button"
        onClick={handleShare}
        className={`${ACTION_CLASS} ${IDLE_CLASS} relative cursor-pointer`}
        aria-label="Compartir artículo"
        title={showCopiedMessage ? '¡Enlace copiado!' : 'Compartir artículo'}
      >
        <HugeiconsIcon icon={ShareIcon} size={18} strokeWidth={2} aria-hidden="true" />
        {showCopiedMessage && (
          <span
            role="status"
            className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-k-ink px-3 py-1 text-xs font-medium text-k-on-ink"
          >
            ¡Enlace copiado!
          </span>
        )}
      </button>
      {user?.id && (
        <button
          type="button"
          onClick={handleFavorite}
          className={`${ACTION_CLASS} ${isFavorited ? SELECTED_CLASS : IDLE_CLASS} ${busyFavorite ? 'cursor-wait opacity-50' : 'cursor-pointer'}`}
          aria-label="Guardar artículo"
          aria-pressed={isFavorited}
        >
          <HugeiconsIcon icon={Bookmark02Icon} size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
      <ConfirmModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onConfirm={handleGoToAuth}
        title="¡Únete a nuestra comunidad! 🐾"
        message="Para dar like y ser parte de nuestra comunidad, necesitas una cuenta. ¡Es gratis y solo toma un minuto!"
        confirmText="Ya tengo cuenta/Registrarme"
        cancelText="Tal vez después"
        confirmButtonColor="orange"
      />
    </div>
  );
}

