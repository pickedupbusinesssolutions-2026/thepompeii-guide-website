/**
 * Browser-side resizing for article photos (admin only). Produces the WebP set described in lib/images/variants.ts,
 * so large camera or AI-generated files (PNG, 10+ MB) become small, fast web images before they are uploaded.
 */
import { MAX_VARIANT_WIDTH, MIN_SOURCE_WIDTH, variantWidths } from "@/lib/images/variants";

export type VariantSet = { width: number; height: number; files: { w: number; blob: Blob }[] };

const QUALITY = 0.84;

function canvasOf(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function toBlob(c: HTMLCanvasElement) {
  // Browsers that cannot encode WebP silently return PNG instead (older Safari): stop with a clear message.
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b && b.type === "image/webp" ? resolve(b) : reject(new Error("This browser cannot create WebP images. Upload with Chrome, Edge or Firefox."))), "image/webp", QUALITY),
  );
}

/** Halves the image step by step (sharper than one big jump), then draws the exact target size. */
function scaleTo(src: CanvasImageSource & { width: number; height: number }, w: number, h: number) {
  let cur: HTMLCanvasElement | (CanvasImageSource & { width: number; height: number }) = src;
  while (cur.width / 2 >= w) {
    const half = canvasOf(Math.round(cur.width / 2), Math.round(cur.height / 2));
    const ctx = half.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(cur, 0, 0, half.width, half.height);
    cur = half;
  }
  const out = canvasOf(w, h);
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(cur, 0, 0, w, h);
  return out;
}

export async function makeVariants(file: File): Promise<VariantSet> {
  const bmp = await createImageBitmap(file);
  try {
    if (bmp.width < MIN_SOURCE_WIDTH) throw new Error(`The image is only ${bmp.width}px wide. Use at least ${MIN_SOURCE_WIDTH}px (ideally 1800px or more).`);
    const max = Math.min(bmp.width, MAX_VARIANT_WIDTH);
    const ratio = bmp.height / bmp.width;
    const files: VariantSet["files"] = [];
    for (const w of variantWidths(max)) {
      files.push({ w, blob: await toBlob(scaleTo(bmp, w, Math.round(w * ratio))) });
    }
    return { width: max, height: Math.round(max * ratio), files };
  } finally {
    bmp.close();
  }
}
