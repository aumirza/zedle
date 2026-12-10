import { create } from "zustand";
import { getUnreadNotificationCount } from "@/services/notifications";

interface NotificationState {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
}

/** Shared so the header badge follows changes made on the notifications page. */
export const useNotificationStore = create<NotificationState>((set) => ({
  unreadCount: 0,
  refreshUnreadCount: async () => {
    try {
      set({ unreadCount: await getUnreadNotificationCount() });
    } catch {
      // The badge is only a hint, so keep the last known count.
    }
  },
}));
