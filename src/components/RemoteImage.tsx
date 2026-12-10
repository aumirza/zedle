"use client";

import Image, { type StaticImageData } from "next/image";
import { type ReactNode, useState } from "react";

interface RemoteImageProps {
  src: string | null;
  alt: string;
  className?: string;
  /** Bundled artwork to use when there is no image or it fails to load. */
  fallbackSrc?: StaticImageData;
  /** Used instead of an image when there is no `fallbackSrc` either. */
  fallback?: ReactNode;
}

/** Backend-hosted image that fills its (relatively positioned) parent. */
export function RemoteImage({
  src,
  alt,
  className,
  fallbackSrc,
  fallback = null,
}: RemoteImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && src !== failedSrc) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        // Uploads can live on any host, so they skip the image optimizer.
        unoptimized
        className={className}
        onError={() => setFailedSrc(src)}
      />
    );
  }
  if (fallbackSrc) {
    return (
      <Image
        src={fallbackSrc}
        alt={alt}
        fill
        sizes="240px"
        className={className}
      />
    );
  }
  return fallback;
}
