"use client";

import { useTranslations } from "next-intl";
import { LoadMessage } from "@/components/LoadMessage";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getPrivacyPolicy, getTerms } from "@/services/content";

const LOADERS = { privacy: getPrivacyPolicy, terms: getTerms };

export function PolicyPage({ page }: { page: keyof typeof LOADERS }) {
  const t = useTranslations("info");
  const { data, hasError, isLoading, reload } = useAsyncData(LOADERS[page]);

  return (
    <div
      className="bg-white rounded-lg shadow-lg p-8 m-10 max-w-5xl mx-auto"
      aria-busy={isLoading}
    >
      <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
        {t(page)}
      </h1>
      {isLoading && <div className="h-64 rounded bg-muted animate-pulse" />}
      {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
      {!isLoading && !hasError && !data && <LoadMessage message={t("empty")} />}
      {data && <p className="whitespace-pre-line break-words">{data}</p>}
    </div>
  );
}
