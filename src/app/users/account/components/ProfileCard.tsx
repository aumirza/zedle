"use client";

import { useTranslations } from "next-intl";
import { LoadMessage } from "@/components/LoadMessage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getAccountProfile } from "@/services/account";
import { ProfileForm } from "./ProfileForm";

export function ProfileCard() {
  const t = useTranslations("account");
  const { data, hasError, isLoading, reload } = useAsyncData(getAccountProfile);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("details")}</CardTitle>
      </CardHeader>
      <CardContent aria-busy={isLoading}>
        {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
        {isLoading && <div className="h-64 rounded bg-muted animate-pulse" />}
        {data && <ProfileForm profile={data} />}
      </CardContent>
    </Card>
  );
}
