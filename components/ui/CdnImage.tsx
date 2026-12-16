"use client";

import { useState, type CSSProperties } from "react";
import { isDirectImageUrl, tmdbSrcSet } from "@/lib/movie-utils";

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450' viewBox='0 0 300 450'%3E%3Crect width='300' height='450' fill='%2318181b'/%3E%3Cpath d='M120 170h60v110h-60z' fill='%233f3f46'/%3E%3Ccircle cx='150' cy='220' r='18' fill='%2352525b'/%3E%3C/svg%3E";

interface CdnImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> {
  src: string | null | undefined;
  alt: string;
  fill?: boolean;
  preload?: boolean;
  srcSetWidths?: number[];
}

export function CdnImage({
  src,
  alt,
  fill = false,
  preload = false,
  srcSetWidths,
  className,
  style,
  loading,
  onError,
  ...props
}: CdnImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const validSrc = isDirectImageUrl(src) ? src! : null;
  const failed = !validSrc || failedSrc === validSrc;

  const fillStyle: CSSProperties | undefined = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%" }
    : undefined;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={failed ? FALLBACK_IMAGE : validSrc}
      srcSet={failed || !srcSetWidths?.length ? undefined : tmdbSrcSet(validSrc, srcSetWidths)}
      alt={alt}
      loading={preload ? "eager" : loading ?? "lazy"}
      fetchPriority={preload ? "high" : props.fetchPriority}
      decoding="async"
      className={className}
      style={{ ...fillStyle, ...style }}
      onError={(event) => {
        onError?.(event);
        if (validSrc && !failed) setFailedSrc(validSrc);
      }}
    />
  );
}
