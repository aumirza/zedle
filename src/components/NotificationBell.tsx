"use client";

import { BellIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useNotificationStore } from "@/store/notificationStore";

export function NotificationBell({ onClick }: { onClick?: () => void }) {
  const t = useTranslations("header");
  const pathname = usePathname();
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const refreshUnreadCount = useNotificationStore(
    (state) => state.refreshUnreadCount,
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: check again on every page change
  useEffect(() => {
    refreshUnreadCount();
  }, [pathname, refreshUnreadCount]);

  return (
    <Link
      href="/users/notifications"
      onClick={onClick}
      aria-label={
        unreadCount > 0
          ? t("UnreadNotifications", { count: unreadCount })
          : t("Notifications")
      }
      className="relative mx-auto w-fit p-2 text-gray-700 hover:text-primary"
    >
      <BellIcon className="size-5" />
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
