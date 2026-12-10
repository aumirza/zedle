"use client";

import { useTranslations } from "next-intl";
import { LoadMessage } from "@/components/LoadMessage";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getContactDetails } from "@/services/content";

export function ContactInfo() {
  const t = useTranslations("info.contact");
  const { data, hasError, isLoading, reload } = useAsyncData(getContactDetails);

  if (hasError) return <LoadMessage message={t("error")} onRetry={reload} />;
  if (isLoading) {
    return <div className="m-8 h-16 rounded bg-muted animate-pulse" />;
  }
  if (!data) return null;

  const items = [
    { key: "email", value: data.email, href: `mailto:${data.email}` },
    {
      key: "customerCarePhone",
      value: data.customerCarePhone,
      href: `tel:${data.customerCarePhone?.replace(/\s/g, "")}`,
    },
    {
      key: "generalEnquiryPhone",
      value: data.generalEnquiryPhone,
      href: `tel:${data.generalEnquiryPhone?.replace(/\s/g, "")}`,
    },
    { key: "address", value: data.address, href: data.mapLink },
  ].filter((item) => item.value);

  return (
    <dl className="grid gap-6 p-8 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ key, value, href }) => (
        <div key={key}>
          <dt className="font-semibold">{t(key)}</dt>
          <dd className="break-words text-muted-foreground">
            {href ? (
              <a
                href={href}
                className="hover:underline"
                {...(key === "address" && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                {value}
              </a>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
