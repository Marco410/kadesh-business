import type { Metadata } from "next";
import AuthShell from "kadesh/components/auth/AuthShell";
import ResetPasswordForm from "kadesh/components/auth/ResetPasswordForm";

/** The emailed link carries the token in the URL: never index it nor leak it as a referrer. */
export const metadata: Metadata = {
  title: "Crear contraseña nueva",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = { searchParams: Promise<{ token?: string | string[] }> };

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;
  const value = (Array.isArray(token) ? token[0] : token)?.trim().slice(0, 300) ?? "";
  return (
    <AuthShell>
      <ResetPasswordForm token={value} />
    </AuthShell>
  );
}
