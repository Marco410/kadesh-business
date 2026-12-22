"use client";

import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { PillButton } from 'kadesh/components/brand';
import { 
  CREATE_CONTACT_FORM_MUTATION,
  CreateContactFormVariables,
  CreateContactFormResponse
} from 'kadesh/utils/queries';

interface ContactFormProps {
  className?: string;
  showTitle?: boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export default function ContactForm({ 
  className = '', 
  showTitle = false,
  onSuccess,
  onError 
}: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const [createContactForm, { loading }] = useMutation<
    CreateContactFormResponse,
    CreateContactFormVariables
  >(CREATE_CONTACT_FORM_MUTATION, {
    onCompleted: () => {
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
      setErrors({});
      // Ocultar mensaje de éxito después de 5 segundos
      setTimeout(() => setSuccess(false), 5000);
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error) => {
      console.error('Error al enviar formulario:', error);
      setErrors({
        submit: 'Hubo un error al enviar tu mensaje. Por favor, intenta de nuevo.',
      });
      if (onError) {
        onError(error);
      }
    },
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Por favor, ingresa un correo electrónico válido';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'El asunto es requerido';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'El mensaje es requerido';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'El mensaje debe tener al menos 10 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      await createContactForm({
        variables: {
          data: [
            {
              name: formData.name.trim(),
              email: formData.email.trim(),
              phone: formData.phone.trim() || undefined,
              subject: formData.subject.trim(),
              message: formData.message.trim(),
              status: 'new',
            },
          ],
        },
      });
    } catch (error) {
      console.error('Error al enviar formulario:', error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const fieldClass = (hasError: boolean, extra = '') =>
    `w-full rounded-2xl border-[1.5px] bg-k-canvas px-4 py-3.5 text-base text-k-ink placeholder:text-k-ink-muted transition-colors duration-150 hover:border-k-ink-muted focus:border-k-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-k-accent-strong ${
      hasError ? 'border-red-600 dark:border-red-400' : 'border-k-line'
    } ${extra}`;
  const labelClass = 'block text-sm font-medium text-k-ink';
  const errorClass = 'text-sm text-red-700 dark:text-red-400';
  const requiredMark = (
    <span className="text-red-700 dark:text-red-400" aria-hidden>
      *
    </span>
  );

  return (
    <div
      className={`rounded-k-card border border-k-line bg-k-surface p-6 shadow-k-soft sm:p-8 lg:p-10 ${className}`}
    >
      {showTitle && (
        <h2 className="mb-6 font-k-display text-[1.6rem] font-bold leading-tight tracking-[-0.025em] text-k-ink">
          Envíanos un mensaje
        </h2>
      )}

      {success && (
        <div
          role="status"
          className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800 dark:border-green-800 dark:bg-green-900/30 dark:text-green-300"
        >
          ¡Mensaje enviado exitosamente! Te responderemos pronto.
        </div>
      )}

      {errors.submit && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"
        >
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Name Field */}
          <div className="space-y-2">
            <label htmlFor="contact-name" className={labelClass}>
              Nombre completo {requiredMark}
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
              aria-invalid={Boolean(errors.name)}
              className={fieldClass(Boolean(errors.name))}
              placeholder="Antonio Pérez"
            />
            {errors.name && <p className={errorClass}>{errors.name}</p>}
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <label htmlFor="contact-email" className={labelClass}>
              Correo electrónico {requiredMark}
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              aria-invalid={Boolean(errors.email)}
              className={fieldClass(Boolean(errors.email))}
              placeholder="ejemplo@kadesh.com.mx"
            />
            {errors.email && <p className={errorClass}>{errors.email}</p>}
          </div>
        </div>

        {/* Phone Field */}
        <div className="space-y-2">
          <label htmlFor="contact-phone" className={labelClass}>
            Teléfono <span className="text-sm font-normal text-k-ink-muted">(opcional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            className={fieldClass(false)}
            placeholder="+52 55 1234 5678"
          />
        </div>

        {/* Subject Field */}
        <div className="space-y-2">
          <label htmlFor="contact-subject" className={labelClass}>
            Asunto {requiredMark}
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            value={formData.subject}
            onChange={handleChange}
            required
            aria-invalid={Boolean(errors.subject)}
            className={fieldClass(Boolean(errors.subject))}
            placeholder="¿En qué podemos ayudarte?"
          />
          {errors.subject && <p className={errorClass}>{errors.subject}</p>}
        </div>

        {/* Message Field */}
        <div className="space-y-2">
          <label htmlFor="contact-message" className={labelClass}>
            Mensaje {requiredMark}
          </label>
          <textarea
            id="contact-message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={6}
            aria-invalid={Boolean(errors.message)}
            className={fieldClass(Boolean(errors.message), 'resize-none')}
            placeholder="Escribe tu mensaje aquí..."
          />
          {errors.message && <p className={errorClass}>{errors.message}</p>}
        </div>

        {/* Submit Button */}
        <div className="pt-3">
          <PillButton type="submit" disabled={loading} fullWidthOnPhone>
            {loading ? 'Enviando...' : 'Enviar Mensaje'}
          </PillButton>
        </div>
      </form>
    </div>
  );
}
