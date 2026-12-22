"use client";

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  MailRemove02Icon,
  CheckmarkCircle02Icon,
  Alert02Icon,
} from '@hugeicons/core-free-icons';
import {
  UNSUBSCRIBE_BLOG_MUTATION,
  UnsubscribeBlogVariables,
  UnsubscribeBlogResponse,
} from 'kadesh/utils/queries';
import { PillButton } from 'kadesh/components/brand';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Blog al que pertenece este front. El backend es compartido con Kadesh Pet. */
const PRODUCT = 'saas';

export default function UnsubscribeBlogClient() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [error, setError] = useState('');

  const [unsubscribeBlog, { data, loading }] = useMutation<
    UnsubscribeBlogResponse,
    UnsubscribeBlogVariables
  >(UNSUBSCRIBE_BLOG_MUTATION, {
    onError: () => {
      setError('No pudimos procesar tu solicitud. Intenta de nuevo más tarde.');
    },
  });

  const result = data?.unsubscribeBlog;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Por favor, ingresa tu correo electrónico');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Por favor, ingresa un correo electrónico válido');
      return;
    }

    await unsubscribeBlog({
      variables: { email: email.trim(), product: PRODUCT },
    });
  };

  const status = result?.success ? 'success' : result ? 'failed' : 'idle';

  return (
    <div className="mx-auto w-full max-w-[34rem] px-4 pb-20 pt-32 sm:px-6 lg:pb-28 lg:pt-40">
      <div className="rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-9">
        <span
          className={`mb-6 grid size-12 place-items-center rounded-full ${
            status === 'success'
              ? 'bg-[#e6f4ea] text-[#1f7a3d] dark:bg-[#13261a] dark:text-[#7cc48a]'
              : status === 'failed'
                ? 'bg-[#fdecea] text-[#b42318] dark:bg-[#2a1412] dark:text-[#ff8a7a]'
                : 'bg-k-tile text-k-ink'
          }`}
        >
          <HugeiconsIcon
            icon={
              status === 'success'
                ? CheckmarkCircle02Icon
                : status === 'failed'
                  ? Alert02Icon
                  : MailRemove02Icon
            }
            size={22}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </span>

        <h1 className="font-k-display text-[clamp(1.75rem,4vw,2.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-k-ink text-balance">
          Cancelar suscripción al blog
        </h1>

        {result?.success ? (
          <p role="status" className="mt-3 font-medium leading-relaxed text-[#1f7a3d] dark:text-[#7cc48a]">
            {result.message}
          </p>
        ) : (
          <>
            {result ? (
              <p role="alert" className="mt-3 font-medium leading-relaxed text-[#b42318] dark:text-[#ff8a7a]">
                {result.message}
              </p>
            ) : (
              <p className="mt-3 leading-relaxed text-k-ink-body">
                Confirma tu correo para dejar de recibir notificaciones de nuevos artículos
                del blog de Kadesh Negocios.
              </p>
            )}

            <form className="mt-7 flex flex-col gap-3" onSubmit={handleSubmit}>
              <label htmlFor="unsubscribe-email" className="sr-only">
                Correo electrónico
              </label>
              <input
                id="unsubscribe-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Tu correo electrónico"
                required
                autoComplete="email"
                className={`h-14 w-full rounded-full border-[1.5px] bg-k-canvas px-5 text-k-ink placeholder:text-k-ink-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-k-accent-strong ${
                  error ? 'border-[#c0392b] dark:border-[#ff8a7a]' : 'border-k-line focus:border-k-ink-muted'
                }`}
                aria-label="Correo electrónico a dar de baja"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'unsubscribe-error' : undefined}
                disabled={loading}
              />

              {error && (
                <p id="unsubscribe-error" className="text-[0.92rem] font-medium text-[#b42318] dark:text-[#ff8a7a]">
                  {error}
                </p>
              )}

              <PillButton type="submit" arrow={false} disabled={loading || !email.trim()} className="w-full">
                {loading ? 'Cancelando...' : 'Cancelar suscripción'}
              </PillButton>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
