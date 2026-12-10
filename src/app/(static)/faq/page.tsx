"use client";

import { useTranslations } from "next-intl";
import { LoadMessage } from "@/components/LoadMessage";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getFaqs } from "@/services/content";

export default function FaqPage() {
  const t = useTranslations("info.faq");
  const { data, hasError, isLoading, reload } = useAsyncData(getFaqs);

  return (
    <div
      className="bg-white rounded-lg shadow-lg p-8 m-10 max-w-5xl mx-auto"
      aria-busy={isLoading}
    >
      <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
        {t("title")}
      </h1>
      {isLoading && <div className="h-64 rounded bg-muted animate-pulse" />}
      {hasError && <LoadMessage message={t("error")} onRetry={reload} />}
      {data?.length === 0 && <LoadMessage message={t("empty")} />}
      {data && data.length > 0 && (
        <Accordion type="single" collapsible className="w-full text-left">
          {data.map((faq) => (
            <AccordionItem value={faq.id} key={faq.id}>
              <AccordionTrigger>{faq.question}</AccordionTrigger>
              <AccordionContent className="whitespace-pre-line">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
