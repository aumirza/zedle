"use client";

import { useTranslations } from "next-intl";
import { LoadMessage } from "@/components/LoadMessage";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getAboutUs } from "@/services/content";

export function AboutIntro() {
  const t = useTranslations("info");
  const { data, hasError, isLoading, reload } = useAsyncData(getAboutUs);

  if (!isLoading && !hasError && !data) return null;
  return (
    <section className="p-10 pb-0" aria-busy={isLoading}>
      <h2 className="text-3xl font-bold mb-8 text-gray-800">{t("about")}</h2>
      {isLoading && <div className="h-48 rounded bg-muted animate-pulse" />}
      {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
      {data && (
        <p className="whitespace-pre-line break-words text-gray-700">{data}</p>
      )}
    </section>
  );
}
