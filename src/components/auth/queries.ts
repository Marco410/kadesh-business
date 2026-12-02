import { gql } from "@apollo/client";

/**
 * Always answers `true`, whether or not the email has an account. `product: "saas"` makes the link
 * and the email come from Kadesh Negocios, never Kadesh Pet.
 */
export const REQUEST_PASSWORD_RESET_MUTATION = gql`
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email, product: "saas")
  }
`;

export type RequestPasswordResetResponse = { requestPasswordReset: boolean };
export type RequestPasswordResetVariables = { email: string };

/** `valid` | `expired` | `invalid`. Asked once when the reset page opens. */
export const PASSWORD_RESET_TOKEN_STATUS_QUERY = gql`
  query PasswordResetTokenStatus($token: String!) {
    passwordResetTokenStatus(token: $token)
  }
`;

export type PasswordResetTokenStatus = "valid" | "expired" | "invalid";
export type PasswordResetTokenStatusResponse = { passwordResetTokenStatus: PasswordResetTokenStatus };
export type PasswordResetTokenStatusVariables = { token: string };

/** Sets the new password; answers the account email so the page can sign in with it. */
export const RESET_PASSWORD_MUTATION = gql`
  mutation ResetPassword($token: String!, $password: String!) {
    resetPassword(token: $token, password: $password, product: "saas") {
      email
    }
  }
`;

export type ResetPasswordResponse = { resetPassword: { email: string } };
export type ResetPasswordVariables = { token: string; password: string };

/** Panel → Perfil → Contraseña: whether to offer «Cambiar» (has one) or «Crear» by emailed link. */
export const MY_ACCOUNT_HAS_PASSWORD_QUERY = gql`
  query MyAccountHasPassword {
    myAccountHasPassword
  }
`;

export type MyAccountHasPasswordResponse = { myAccountHasPassword: boolean };

/** Answers a fresh session token: the change closes every session, this one included. */
export const CHANGE_MY_PASSWORD_MUTATION = gql`
  mutation ChangeMyPassword($currentPassword: String!, $newPassword: String!) {
    changeMyPassword(currentPassword: $currentPassword, newPassword: $newPassword, product: "saas") {
      sessionToken
    }
  }
`;

export type ChangeMyPasswordResponse = { changeMyPassword: { sessionToken: string } };
export type ChangeMyPasswordVariables = { currentPassword: string; newPassword: string };
