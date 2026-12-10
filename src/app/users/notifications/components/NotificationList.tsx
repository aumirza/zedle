"use client";

import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LoadMessage } from "@/components/LoadMessage";
import { Pagination } from "@/components/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/useAsyncData";
import { cn } from "@/lib/utils";
import {
  deleteNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type UserNotification,
} from "@/services/notifications";
import { useNotificationStore } from "@/store/notificationStore";

export function NotificationList() {
  const t = useTranslations("notifications");
  const [page, setPage] = useState(1);
  const load = useCallback(() => getNotifications(page), [page]);
  const { data, hasError, isLoading, reload, setData } = useAsyncData(load);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const refreshUnreadCount = useNotificationStore(
    (state) => state.refreshUnreadCount,
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);

  const notifications = data?.notifications ?? [];

  /** Runs the request, then shows `updated` in place of the current page. */
  const runAction = async (
    request: () => Promise<void>,
    updated: UserNotification[],
  ) => {
    if (!data) return;
    setIsUpdating(true);
    setActionFailed(false);
    try {
      await request();
      if (updated.length === 0 && data.totalPages > 1) {
        // The page is now empty: show the one before, or what moved up.
        if (page > 1) setPage(page - 1);
        else await reload();
      } else {
        setData({ ...data, notifications: updated });
      }
      await refreshUnreadCount();
    } catch {
      setActionFailed(true);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6" aria-busy={isLoading || isUpdating}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
        {(unreadCount > 0 || notifications.some((item) => !item.isRead)) && (
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            disabled={!data || isUpdating}
            onClick={() =>
              runAction(
                markAllNotificationsRead,
                notifications.map((item) => ({ ...item, isRead: true })),
              )
            }
          >
            {t("markAllRead")}
          </Button>
        )}
      </div>

      {actionFailed && (
        <p role="alert" className="text-sm text-destructive">
          {t("actionFailed")}
        </p>
      )}
      {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
      {isLoading && <div className="h-64 rounded bg-muted animate-pulse" />}
      {data && notifications.length === 0 && (
        <LoadMessage message={t("empty")} />
      )}

      {notifications.length > 0 && (
        <ul className="space-y-3">
          {notifications.map((item) => (
            <li
              key={item.id}
              className={cn(
                "rounded-lg border p-4 space-y-2",
                !item.isRead && "border-primary bg-primary/5",
              )}
            >
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-gray-900">{item.title}</h2>
                {!item.isRead && <Badge>{t("unread")}</Badge>}
              </div>
              <p className="text-sm text-gray-600 break-words">{item.body}</p>
              <div className="flex flex-wrap items-center gap-2">
                {item.createdAt && (
                  <time
                    dateTime={item.createdAt}
                    className="mr-auto text-xs text-muted-foreground"
                  >
                    {format(new Date(item.createdAt), "d MMM yyyy, h:mm a")}
                  </time>
                )}
                {!item.isRead && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isUpdating}
                    onClick={() =>
                      runAction(
                        () => markNotificationRead(item.id),
                        notifications.map((other) =>
                          other.id === item.id
                            ? { ...other, isRead: true }
                            : other,
                        ),
                      )
                    }
                  >
                    {t("markRead")}
                  </Button>
                )}
                <ConfirmDialog
                  title={t("deleteConfirm")}
                  onConfirm={() =>
                    runAction(
                      () => deleteNotification(item.id),
                      notifications.filter((other) => other.id !== item.id),
                    )
                  }
                  closeOnConfirm
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    disabled={isUpdating}
                  >
                    {t("delete")}
                  </Button>
                </ConfirmDialog>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && data.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={data.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
