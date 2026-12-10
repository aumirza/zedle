"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { AddressTypeIcon } from "@/components/checkout/AddressTypeIcon";
import { AddressDrawer } from "@/components/checkout/address-drawer";
import { LoadMessage } from "@/components/LoadMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAsyncData } from "@/hooks/useAsyncData";
import {
  addAddress,
  deleteAddress,
  formatAddress,
  getAddresses,
  type SavedAddress,
  setDefaultAddress,
  updateAddress,
} from "@/services/account";

export function AddressBook() {
  const t = useTranslations("address");
  const { data, hasError, isLoading, reload, setData } =
    useAsyncData(getAddresses);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionFailed, setActionFailed] = useState(false);

  const runAction = async (action: () => Promise<SavedAddress[]>) => {
    setIsUpdating(true);
    setActionFailed(false);
    try {
      setData(await action());
    } catch {
      setActionFailed(true);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>{t("title")}</CardTitle>
        {data && (
          <AddressDrawer
            onSubmit={async (input) =>
              setData(
                await addAddress({ ...input, isDefault: data.length === 0 }),
              )
            }
          >
            <Button variant="outline" size="sm" className="rounded-full">
              {t("addNewTitle")}
            </Button>
          </AddressDrawer>
        )}
      </CardHeader>
      <CardContent className="space-y-4" aria-busy={isLoading || isUpdating}>
        {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
        {isLoading && <div className="h-28 rounded bg-muted animate-pulse" />}
        {data?.length === 0 && <LoadMessage message={t("empty")} />}
        {actionFailed && (
          <p role="alert" className="text-sm text-destructive">
            {t("actionFailed")}
          </p>
        )}
        {data?.map((address) => (
          <div key={address.id} className="rounded-lg border p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <AddressTypeIcon type={address.type} className="size-5" />
              <span className="font-semibold text-sm">
                {t(`types.${address.type}`)}
              </span>
              {address.isDefault && <Badge>{t("default")}</Badge>}
            </div>
            <p className="text-sm text-gray-600 break-words">
              {formatAddress(address)}
            </p>
            <div className="flex flex-wrap gap-2">
              <AddressDrawer
                address={address}
                onSubmit={async (input) =>
                  setData(
                    await updateAddress(address.id, {
                      ...input,
                      isDefault: address.isDefault,
                    }),
                  )
                }
              >
                <Button variant="outline" size="sm" disabled={isUpdating}>
                  {t("edit")}
                </Button>
              </AddressDrawer>
              {!address.isDefault && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isUpdating}
                  onClick={() => runAction(() => setDefaultAddress(address.id))}
                >
                  {t("setDefault")}
                </Button>
              )}
              <ConfirmDialog
                title={t("deleteConfirm")}
                onConfirm={() => runAction(() => deleteAddress(address.id))}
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
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
