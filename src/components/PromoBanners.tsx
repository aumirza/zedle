"use client";

import Link from "next/link";
import { RemoteImage } from "@/components/RemoteImage";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getBanners } from "@/services/content";

// The links saved with the banners ("/offers", "/travel") are not pages in
// this app, so each banner opens the section it belongs to.
const SECTION_PATHS: Record<string, string> = {
  grocery: "/users/grocery",
  food: "/users/food",
  logistics: "/users/logistics",
  travel: "/users/travel-tourism",
  enterprise: "/users/enterprise",
};

/** Promotions are optional, so nothing is shown while loading or on error. */
export function PromoBanners() {
  const { data } = useAsyncData(getBanners);
  const banners = data?.filter((banner) => banner.type in SECTION_PATHS);

  if (!banners?.length) return null;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {banners.map((banner) => (
        <Link
          key={banner.id}
          href={SECTION_PATHS[banner.type]}
          className="relative flex h-40 items-end overflow-hidden rounded-xl bg-primary p-4"
        >
          <RemoteImage src={banner.image} alt="" className="object-cover" />
          <div className="absolute inset-0 bg-black/30" />
          <span className="relative text-lg font-semibold text-white">
            {banner.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
