import { gql } from "@apollo/client";

/** Las del usuario en sesión (el back filtra por destinatario). Las de Kadesh POS salen en su propia campana. */
export const MY_NOTIFICATIONS_QUERY = gql`
  query MyNotifications($take: Int!) {
    notifications(where: { product: { notIn: ["pos"] } }, orderBy: [{ createdAt: desc }], take: $take) {
      id
      product
      type
      title
      body
      entityType
      entityId
      url
      metadata
      readAt
      createdAt
    }
    unread: notificationsCount(where: { product: { notIn: ["pos"] }, readAt: null })
  }
`;

export const MY_UNREAD_NOTIFICATIONS_COUNT_QUERY = gql`
  query MyUnreadNotificationsCount {
    notificationsCount(where: { product: { notIn: ["pos"] }, readAt: null })
  }
`;

export const MARK_NOTIFICATION_READ_MUTATION = gql`
  mutation MarkNotificationRead($id: ID!, $readAt: DateTime!) {
    updateNotification(where: { id: $id }, data: { readAt: $readAt }) {
      id
      readAt
    }
  }
`;

export const MARK_ALL_NOTIFICATIONS_READ_MUTATION = gql`
  mutation MarkAllNotificationsRead($product: String) {
    markAllNotificationsRead(product: $product)
  }
`;

export type NotificationItem = {
  id: string;
  product: string | null;
  type: string | null;
  title: string;
  body: string | null;
  entityType: string | null;
  entityId: string | null;
  url: string | null;
  metadata: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
};

/**
 * `metadata` of a `services.diagnosis_requested` notice, written by kadesh-back
 * (`diagnosisNoticeMetadata` in `utils/services/diagnosisLead.ts`). Older notices have none.
 */
export type DiagnosisNoticeMetadata = {
  name: string;
  business: string;
  whatsapp: string;
  whatsappDigits: string | null;
  email: string | null;
  projectType: string;
  budget: string;
  goal: string;
  reusedLead: boolean;
};

const text = (value: unknown): string => (typeof value === "string" ? value : "");

export function readDiagnosisMetadata(metadata: unknown): DiagnosisNoticeMetadata | null {
  if (!metadata || typeof metadata !== "object") return null;
  const data = metadata as Record<string, unknown>;
  if (!text(data.name) && !text(data.business)) return null;
  const digits = text(data.whatsappDigits).replace(/\D/g, "");
  return {
    name: text(data.name),
    business: text(data.business),
    whatsapp: text(data.whatsapp),
    whatsappDigits: digits || null,
    email: text(data.email) || null,
    projectType: text(data.projectType),
    budget: text(data.budget),
    goal: text(data.goal),
    reusedLead: data.reusedLead === true,
  };
}

export type MyNotificationsResponse = {
  notifications: NotificationItem[];
  unread: number;
};

export type MyUnreadNotificationsCountResponse = {
  notificationsCount: number;
};
