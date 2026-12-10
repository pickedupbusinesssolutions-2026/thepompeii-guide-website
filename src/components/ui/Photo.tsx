import Image from "next/image";
import { cn } from "@/lib/utils";
import { isVariantSet, variantAt, variantSrcSet } from "@/lib/images/variants";

type Props = {
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  sizes: string;
  /** Above the fold: load first (hero). Everything else loads lazily. */
  priority?: boolean;
  /** Fill the (positioned) parent, like next/image `fill`. */
  fill?: boolean;
  className?: string;
};

/**
 * Article photography. Photos uploaded through the photo manager come as a WebP size set and are served directly
 * with srcset (no image server work per request). Anything else (older uploads, external images) uses next/image.
 */
export function Photo({ src, alt, width, height, sizes, priority, fill, className }: Props) {
  if (!isVariantSet(src)) {
    // Our own uploads are served as-is: the hosting server's image optimiser is not reliable (see lib/images/variants.ts).
    const unoptimized = src.startsWith("/uploads/") || src.startsWith("/images/");
    return fill ? (
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={unoptimized} className={className} />
    ) : (
      <Image src={src} alt={alt} width={width || 1600} height={height || 900} sizes={sizes} priority={priority} unoptimized={unoptimized} className={className} />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP set with srcset; see lib/images/variants.ts
    <img
      src={variantAt(src, 1200)}
      srcSet={variantSrcSet(src) ?? undefined}
      sizes={sizes}
      width={fill ? undefined : width ?? undefined}
      height={fill ? undefined : height ?? undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
    />
  );
}
