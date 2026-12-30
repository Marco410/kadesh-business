import { gql } from "@apollo/client";

/**
 * The person's own referrals. Shared with Kadesh POS: the generic `users` list never returns people
 * of another company, so the back gives here only the name, the masked email and the sign-up date.
 */
export const REFERRED_USERS_QUERY = gql`
  query MyReferredUsers($take: Int, $skip: Int) {
    myReferredUsers(take: $take, skip: $skip) {
      total
      items {
        id
        name
        maskedEmail
        createdAt
      }
    }
  }
`;

export interface ReferredUser {
  id: string;
  name: string;
  maskedEmail: string | null;
  createdAt: string | null;
}

export interface ReferredUsersResponse {
  myReferredUsers: { total: number; items: ReferredUser[] };
}

export interface ReferralPageVariables {
  take: number;
  skip: number;
}

export const REFERRAL_COMMISSIONS_QUERY = gql`
  query MyReferralCommissions($take: Int, $skip: Int) {
    myReferralCommissions(take: $take, skip: $skip) {
      total
      items {
        id
        amount
        currency
        periodStart
        periodEnd
        periodIndex
        status
        type
        createdAt
        referredName
        planName
        app
      }
    }
  }
`;

/** Totals of every commission, not only the page on screen. */
export const REFERRAL_TOTALS_QUERY = gql`
  query MyReferralTotals {
    myReferralProgram {
      pendingAmount
      paidAmount
    }
  }
`;

export interface ReferralTotalsResponse {
  myReferralProgram: { pendingAmount: number; paidAmount: number };
}

export type CommissionStatus = "PENDING" | "EARNED" | "PAID" | "CANCELLED";
export type CommissionType = "UPFRONT" | "RECURRING";

export interface ReferralCommission {
  id: string;
  amount: number;
  currency: string;
  periodStart: string | null;
  periodEnd: string | null;
  periodIndex: number | null;
  status: CommissionStatus;
  type: CommissionType;
  createdAt: string | null;
  referredName: string;
  planName: string | null;
  /** `pos` for Kadesh POS plans; anything else is Negocios. */
  app: string | null;
}

export interface ReferralCommissionsResponse {
  myReferralCommissions: { total: number; items: ReferralCommission[] };
}
