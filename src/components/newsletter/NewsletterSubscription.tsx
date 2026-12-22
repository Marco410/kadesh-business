"use client";

import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { HugeiconsIcon } from '@hugeicons/react';
import { Loading03Icon } from '@hugeicons/core-free-icons';
import { Container } from 'kadesh/components/brand';
import { 
  CREATE_BLOG_SUBSCRIPTION_MUTATION,
  CreateBlogSubscriptionVariables,
  CreateBlogSubscriptionResponse
} from 'kadesh/utils/queries';
import { useUser } from 'kadesh/utils/UserContext';

interface NewsletterSubscriptionProps {
  className?: string;
  title?: string;
  description?: string;
  showTitle?: boolean;
}

export default function NewsletterSubscription({ 
  className = '',
  title = 'Suscríbete a nuestro blog',
  description = 'Recibe guías y consejos de prospección B2B, leads y ventas directamente en tu correo.',
  showTitle = true,
}: NewsletterSubscriptionProps) {
  const { user } = useUser();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [createBlogSubscription, { loading }] = useMutation<
    CreateBlogSubscriptionResponse,
    CreateBlogSubscriptionVariables
  >(CREATE_BLOG_SUBSCRIPTION_MUTATION, {
    onCompleted: () => {
      setSuccess(true);
      setEmail('');
      setError('');
      setTimeout(() => setSuccess(false), 5000);
    },
    onError: (error) => {
      console.error('Error al suscribirse:', error);
      setError(
        error.message.includes('ya está suscrito')
          ? 'Este correo ya está suscrito a nuestro blog.'
          : 'Hubo un error al procesar tu suscripción. Por favor, intenta de nuevo.',
      );
    },
  });

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!email.trim()) {
      setError('Por favor, ingresa tu correo electrónico');
      return;
    }

    if (!validateEmail(email)) {
      setError('Por favor, ingresa un correo electrónico válido');
      return;
    }

    try {
      await createBlogSubscription({
        variables: {
          data: {
            email: email.trim(),
            product: 'saas',
            active: true,
            ...(user?.id && {
              user: {
                connect: {
                  id: user.id,
                },
              },
            }),
          },
        },
      });
    } catch (error) {
      console.error('Error al suscribirse:', error);
    }
  };

  return (
    <section aria-labelledby={showTitle ? 'newsletter-heading' : undefined} className={className}>
      <Container>
        <div className="grid gap-7 rounded-k-card border border-k-line bg-k-surface px-6 py-8 shadow-k-soft sm:px-9 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-12">
          <div>
            {showTitle && (
              <h2
                id="newsletter-heading"
                className="font-k-display text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-k-ink text-balance"
              >
                {title}
              </h2>
            )}
            <p className={`max-w-[52ch] leading-relaxed text-k-ink-body ${showTitle ? 'mt-3' : ''}`}>{description}</p>
          </div>

          <div>
            <form className="flex flex-col gap-2.5 sm:flex-row" onSubmit={handleSubmit}>
              <label htmlFor="newsletter-email" className="sr-only">
                Correo electrónico para suscripción
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Tu correo electrónico"
                required
                autoComplete="email"
                className={`h-14 min-w-0 flex-1 rounded-full border-[1.5px] bg-k-canvas px-5 text-k-ink placeholder:text-k-ink-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-k-accent-strong ${
                  error ? 'border-[#c0392b] dark:border-[#ff8a7a]' : 'border-k-line focus:border-k-ink-muted'
                }`}
                aria-label="Correo electrónico para suscripción al blog"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'newsletter-error' : success ? 'newsletter-success' : undefined}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-k-accent px-6.5 font-k-display text-[1.02rem] font-semibold tracking-[-0.01em] text-[#141414] transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--k-accent)_88%,#fff)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Suscribirse al blog de KADESH"
              >
                {loading ? (
                  <>
                    <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    <span>Suscribiendo...</span>
                  </>
                ) : (
                  'Suscribirse'
                )}
              </button>
            </form>

            <div aria-live="polite">
              {success && (
                <p id="newsletter-success" className="mt-3 text-[0.92rem] font-medium text-[#1f7a3d] dark:text-[#7cc48a]">
                  ¡Suscripción exitosa! Te notificaremos cuando publiquemos nuevo contenido.
                </p>
              )}
              {error && (
                <p id="newsletter-error" className="mt-3 text-[0.92rem] font-medium text-[#b42318] dark:text-[#ff8a7a]">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
