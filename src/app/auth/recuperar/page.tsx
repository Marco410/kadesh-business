import type { Metadata } from "next";
import AuthShell from "kadesh/components/auth/AuthShell";
import ForgotPasswordForm from "kadesh/components/auth/ForgotPasswordForm";
import { Routes } from "kadesh/core/routes";
import { SITE_URL } from "kadesh/core/site";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  alternates: { canonical: `${SITE_URL}${Routes.auth.forgotPassword()}` },
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ email?: string | string[] }> };

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const { email } = await searchParams;
  const initialEmail = (Array.isArray(email) ? email[0] : email)?.slice(0, 200) ?? "";
  return (
    <AuthShell>
      <ForgotPasswordForm initialEmail={initialEmail} />
    </AuthShell>
  );
}
