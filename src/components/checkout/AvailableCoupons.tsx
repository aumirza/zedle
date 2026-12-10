"use client";

import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { LoadMessage } from "@/components/LoadMessage";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/useAsyncData";
import { type Coupon, getAvailableCoupons } from "@/services/coupons";

export function AvailableCoupons({
  onSelect,
}: {
  onSelect: (code: string) => void;
}) {
  const t = useTranslations("coupons");
  const { data, hasError, isLoading, reload } =
    useAsyncData(getAvailableCoupons);

  const describe = (coupon: Coupon) =>
    [
      t(coupon.isPercentage ? "percentOff" : "amountOff", {
        value: coupon.discountValue,
      }),
      coupon.minOrderValue > 0 &&
        t("minOrder", { value: coupon.minOrderValue }),
      coupon.applicableFor,
      coupon.validTo &&
        t("validTo", { date: format(new Date(coupon.validTo), "d MMM yyyy") }),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <div className="space-y-2" aria-busy={isLoading}>
      <h3 className="text-sm font-semibold">{t("available")}</h3>
      {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
      {isLoading && <div className="h-16 rounded bg-muted animate-pulse" />}
      {data?.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      )}
      {data && data.length > 0 && (
        <ul className="max-h-60 space-y-2 overflow-y-auto">
          {data.map((coupon) => (
            <li
              key={coupon.id}
              className="flex items-center justify-between gap-3 rounded border border-dashed p-3"
            >
              <div className="min-w-0">
                <p className="font-semibold break-words">{coupon.code}</p>
                <p className="text-xs text-muted-foreground">
                  {describe(coupon)}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSelect(coupon.code)}
              >
                {t("use")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
