"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import {
  AUTHENTICATE_USER_MUTATION,
  REGISTER_USER_LEGACY_MUTATION,
  REGISTER_USER_MUTATION,
  type RegisterUserVariables,
  type RegisterUserResponse,
  type AuthenticateUserVariables,
  type AuthenticateUserResponse,
} from 'kadesh/utils/queries';
import { useUser } from 'kadesh/utils/UserContext';
import { isAttributionArgumentError, readAttribution } from 'kadesh/utils/attribution';
import type { AuthenticatedItem } from 'kadesh/utils/types';
import {
  setRegisterSuccessUrl,
  trackCompleteRegistration,
  withRegisterSuccessUrl,
} from 'kadesh/utils/facebook-pixel';
import { Routes } from 'kadesh/core/routes';
import { sileo } from 'sileo';
import { persistSessionToken } from './session';

/** Texto crudo de error (GraphQL + mensaje) para detectar patrones sin filtrar al usuario. */
function collectRegisterErrorText(err: unknown): string {
  if (!err) return '';
  if (err instanceof Error) {
    const withGql = err as Error & {
      graphQLErrors?: ReadonlyArray<{ message?: string }>;
    };
    const gql = withGql.graphQLErrors?.map((g) => g.message ?? '').join(' ') ?? '';
    return [gql, err.message].filter(Boolean).join(' ');
  }
  return String(err);
}

/** `extensions.code` the back sends for known sign-up failures (EMAIL_TAKEN, USERNAME_TAKEN). */
function registerErrorCode(err: unknown): string | null {
  const withGql = err as { graphQLErrors?: ReadonlyArray<{ extensions?: { code?: unknown } }> } | null;
  const code = withGql?.graphQLErrors?.[0]?.extensions?.code;
  return typeof code === 'string' ? code : null;
}

/**
 * Convierte errores de API/Prisma en mensajes claros en español (sin filtrar detalles internos).
 */
export function mapRegisterErrorToUserMessage(err: unknown): string {
  const code = registerErrorCode(err);
  if (code === 'EMAIL_TAKEN') {
    return 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo electrónico.';
  }
  if (code === 'USERNAME_TAKEN') {
    return 'Ese usuario ya está registrado. Inicia sesión o usa otros datos.';
  }

  // Older back: the raw Prisma text.
  const lower = collectRegisterErrorText(err).toLowerCase();

  if (lower.includes('unique constraint') && lower.includes('email')) {
    return 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo electrónico.';
  }
  if (
    lower.includes('unique constraint') &&
    (lower.includes('username') || lower.includes('user'))
  ) {
    return 'Ese usuario ya está registrado. Inicia sesión o usa otros datos.';
  }
  if (lower.includes('unique constraint')) {
    return 'Parte de la información ya está registrada. Revisa el formulario o inicia sesión.';
  }
  if (lower.includes('prisma')) {
    return 'No se pudo completar el registro. Verifica tus datos e intenta de nuevo.';
  }
  return 'No se pudo completar el registro. Intenta de nuevo.';
}

interface UseRegisterOptions {
  onSuccess?: () => void;
  redirectTo?: string | null;
  referralCode?: string | null;
}

export function useRegister(options?: UseRegisterOptions) {
  const router = useRouter();
  const { refreshUser, setUser } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [referralCode, setReferralCode] = useState(options?.referralCode ?? '');

  const [authenticateUser] = useMutation<
    AuthenticateUserResponse,
    AuthenticateUserVariables
  >(AUTHENTICATE_USER_MUTATION);

  const [registerUser, { loading }] = useMutation<
    RegisterUserResponse,
    RegisterUserVariables
  >(REGISTER_USER_MUTATION);

  const [registerUserLegacy, { loading: legacyLoading }] = useMutation<
    RegisterUserResponse,
    RegisterUserVariables
  >(REGISTER_USER_LEGACY_MUTATION);

  const clearForm = () => {
    setName('');
    setLastName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setReferralCode('');
  };

  const loginAfterRegister = async (loginEmail: string, loginPassword: string) => {
    const { data } = await authenticateUser({
      variables: {
        email: loginEmail,
        password: loginPassword,
      },
    });

    const auth = data?.authenticateUserWithPassword;
    if (auth?.__typename !== 'UserAuthenticationWithPasswordSuccess') {
      return false;
    }

    if (auth.sessionToken) {
      persistSessionToken(auth.sessionToken);
    }

    const loggedInUser = auth.item;
    if (loggedInUser?.id) {
      const userFromLogin: AuthenticatedItem = {
        ...loggedInUser,
        roles: loggedInUser.roles ?? null,
        birthday: (loggedInUser as { birthday?: string | null }).birthday ?? null,
        age: (loggedInUser as { age?: string | null }).age ?? null,
        createdAt:
          (loggedInUser as { createdAt?: string }).createdAt ??
          new Date().toISOString(),
      };
      setUser(userFromLogin);
    }

    await refreshUser();
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');

    if (!name || !lastName || !companyName?.trim() || !email || !password || !confirmPassword) {
      setError('Por favor completa todos los campos obligatorios');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setIsSubmitting(true);
    try {
      const variables: RegisterUserVariables = {
        data: {
          name,
          lastName,
          email,
          password,
          phone: phone || undefined,
          product: 'saas',
        },
        referrerCode: referralCode || null,
        companyName: companyName.trim(),
      };
      try {
        await registerUser({ variables: { ...variables, attribution: readAttribution() } });
      } catch (attributionErr) {
        // Back sin `attribution` todavía: se registra igual, sin el dato de origen.
        if (!isAttributionArgumentError(attributionErr)) throw attributionErr;
        await registerUserLegacy({ variables });
      }

      setRegisterSuccessUrl(router);
      trackCompleteRegistration();

      try {
        const didLogin = await loginAfterRegister(email, password);
        if (didLogin) {
          clearForm();
          // Meta captura ?registro-exitoso=1 en la URL actual antes de ir al panel
          await new Promise((resolve) => setTimeout(resolve, 400));
          router.push(withRegisterSuccessUrl(options?.redirectTo || Routes.panel));
          return;
        }
      } catch (autoLoginErr) {
        console.error('Error al iniciar sesión tras el registro:', autoLoginErr);
      }

      clearForm();
      options?.onSuccess?.();
    } catch (regErr) {
      // No UserAuthLog: el backend ya registra intentos/resultado de registerUser
      const friendly = mapRegisterErrorToUserMessage(regErr);
      setError(friendly);
      sileo.error({ title: 'Error al registrar usuario', description: friendly });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    name,
    setName,
    lastName,
    setLastName,
    companyName,
    setCompanyName,
    email,
    setEmail,
    phone,
    setPhone,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    referralCode,
    setReferralCode,
    error,
    setError,
    loading: loading || legacyLoading || isSubmitting,
    handleSubmit,
  };
}

