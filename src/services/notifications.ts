import { apiRequest } from "@/lib/api";

const PREFIX = "/User";
const PAGE_SIZE = 20;

export interface UserNotification {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string | null;
}

export interface NotificationPage {
  notifications: UserNotification[];
  totalPages: number;
}

interface RawNotification {
  _id: string;
  title?: string;
  body?: string;
  isRead?: boolean;
  createdAt?: string;
}

export async function getNotifications(
  page: number,
): Promise<NotificationPage> {
  const response = await apiRequest<{
    data?: { docs?: RawNotification[]; totalPages?: number };
  }>(`${PREFIX}/getNotifications?page=${page}&limit=${PAGE_SIZE}`);
  return {
    notifications: (response.data?.docs ?? []).map((raw) => ({
      id: raw._id,
      title: raw.title ?? "",
      body: raw.body ?? "",
      isRead: raw.isRead === true,
      createdAt: raw.createdAt ?? null,
    })),
    totalPages: response.data?.totalPages ?? 1,
  };
}

export async function getUnreadNotificationCount(): Promise<number> {
  const response = await apiRequest<{ data?: { unreadCount?: number } }>(
    `${PREFIX}/getUnreadNotificationCount`,
  );
  return response.data?.unreadCount ?? 0;
}

export async function markNotificationRead(id: string) {
  await apiRequest(`${PREFIX}/markNotificationRead/${id}`, {
    method: "PUT",
    body: {},
  });
}

export async function markAllNotificationsRead() {
  await apiRequest(`${PREFIX}/markAllNotificationsAsRead`, {
    method: "PUT",
    body: {},
  });
}

export async function deleteNotification(id: string) {
  await apiRequest(`${PREFIX}/deleteNotification/${id}`, { method: "DELETE" });
}
