import type { Stripe } from "@stripe/stripe-js";

/**
 * Shows the bank's check (3D Secure) for a charge or a saved card the back left pending.
 * Returns the Stripe message when the cardholder fails or closes it, or null when it passed.
 */
export async function confirmStripeIntent(
  stripe: Stripe,
  clientSecret: string,
  intent: string | null | undefined,
): Promise<string | null> {
  const { error } =
    intent === "setup"
      ? await stripe.confirmCardSetup(clientSecret)
      : await stripe.confirmCardPayment(clientSecret);
  if (!error) return null;
  return error.message ?? "El banco no autorizó el cobro. Intenta con otra tarjeta.";
}
