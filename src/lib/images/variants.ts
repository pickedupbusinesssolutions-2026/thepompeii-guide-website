/**
 * Responsive sizes for article photography.
 *
 * Photos are resized in the editor's browser before upload (lib/images/resize-client.ts) and stored as a set of WebP files:
 *   /uploads/2026/11/pompeii-forum-temple-of-jupiter-a1b2c3d4-480w.webp … -2000w.webp
 * The stored URL is the largest file. Pages build `srcset` from it, so the server never has to resize images at request time
 * (the hosting server's native image tools are not reliable) and every visitor downloads only the size their screen needs.
 *
 * Why these widths: the article column is at most 832 CSS px wide (52rem), so 1600–2000 px covers 2× screens;
 * 480/800/1200 cover phones, tablets and article cards. Larger files would only add weight.
 */
export const VARIANT_WIDTHS = [480, 800, 1200, 1600, 2000] as const;
export const MAX_VARIANT_WIDTH = 2000;
export const MIN_SOURCE_WIDTH = 800;

const VARIANT_RE = /^(\/uploads\/[\w/-]+)-(\d{3,4})w\.webp$/;

/** Widths that exist for an uploaded variant set (every standard width below the largest, plus the largest). */
export function variantWidths(max: number) {
  return [...VARIANT_WIDTHS.filter((w) => w < max), max];
}

export function parseVariant(src: string | null | undefined) {
  const m = src ? VARIANT_RE.exec(src) : null;
  if (!m) return null;
  const max = Number(m[2]);
  return { base: m[1], max, widths: variantWidths(max) };
}

export const isVariantSet = (src: string | null | undefined) => !!parseVariant(src);

export function variantSrcSet(src: string) {
  const v = parseVariant(src);
  if (!v) return null;
  return v.widths.map((w) => `${v.base}-${w}w.webp ${w}w`).join(", ");
}

/** The file closest above `width` (used as the plain `src` fallback). */
export function variantAt(src: string, width: number) {
  const v = parseVariant(src);
  if (!v) return src;
  const w = v.widths.find((x) => x >= width) ?? v.max;
  return `${v.base}-${w}w.webp`;
}

/** `sizes` for each place an article photo is shown. */
export const PHOTO_SIZES = {
  hero: "(min-width: 896px) 832px, calc(100vw - 2rem)",
  inline: "(min-width: 896px) 832px, calc(100vw - 2rem)",
  portrait: "(min-width: 640px) 28rem, calc(100vw - 2rem)",
  gallery: "(min-width: 896px) 270px, (min-width: 640px) 33vw, 50vw",
} as const;
