"use client";

import Image from "next/image";
import { useState } from "react";

interface NewsImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  fallbackSrc?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export function NewsImage({
  src,
  alt,
  width,
  height,
  fallbackSrc = "/images/news-placeholder.svg",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  className = "h-full w-full object-cover",
}: NewsImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const activeSrc = failedSrc === src ? fallbackSrc : src || fallbackSrc;
  const isPlaceholder =
    activeSrc === fallbackSrc ||
    activeSrc === "/images/news-placeholder.svg" ||
    activeSrc === "/images/author-placeholder.svg";

  return (
    <Image
      src={activeSrc}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      sizes={sizes}
      className={
        isPlaceholder
          ? `${className} dark:brightness-[0.22] dark:contrast-[1.15]`
          : className
      }
      onError={() => {
        if (activeSrc !== fallbackSrc) {
          setFailedSrc(src);
        }
      }}
    />
  );
}
