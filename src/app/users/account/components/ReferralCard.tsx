"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { LoadMessage } from "@/components/LoadMessage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getErrorMessage } from "@/lib/api";
import { applyReferralCode, getReferral } from "@/services/account";
import { toast } from "@/store/toastStore";

export function ReferralCard() {
  const t = useTranslations("account.referral");
  const { data, hasError, isLoading, reload } = useAsyncData(getReferral);
  const [isCopied, setIsCopied] = useState(false);
  const [friendCode, setFriendCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
    } catch {
      // Clipboard access can be blocked; the code is still there to select.
    }
  };

  const handleApply = async (event: FormEvent) => {
    event.preventDefault();
    setIsApplying(true);
    setApplyError(null);
    try {
      await applyReferralCode(friendCode.trim());
      setFriendCode("");
      toast(t("applied"));
    } catch (error) {
      setApplyError(getErrorMessage(error));
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6" aria-busy={isLoading}>
        {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
        {isLoading && <div className="h-20 rounded bg-muted animate-pulse" />}
        {data && !data.code && (
          <p className="text-sm text-muted-foreground">{t("none")}</p>
        )}
        {data?.code && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">{t("yourCode")}</p>
            <div className="flex items-center gap-3">
              <code className="rounded border border-dashed px-4 py-2 font-semibold">
                {data.code}
              </code>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyCode(data.code)}
              >
                {t(isCopied ? "copied" : "copy")}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("count", { count: data.totalReferrals })}
            </p>
          </div>
        )}

        <form onSubmit={handleApply} className="space-y-2">
          <Label htmlFor="friend-code" className="text-gray-700">
            {t("enterCode")}
          </Label>
          <div className="flex gap-3">
            <Input
              id="friend-code"
              value={friendCode}
              onChange={(event) => setFriendCode(event.target.value)}
              placeholder={t("placeholder")}
              autoComplete="off"
            />
            <Button type="submit" disabled={!friendCode.trim() || isApplying}>
              {t(isApplying ? "applying" : "apply")}
            </Button>
          </div>
          {applyError && (
            <p role="alert" className="text-sm text-destructive">
              {applyError}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
