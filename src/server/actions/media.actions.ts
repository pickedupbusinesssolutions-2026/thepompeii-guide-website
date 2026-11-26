"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth/guard";
import { plainText } from "@/lib/sanitize";
import { MAX_IMAGE_BYTES, detectImage, imageSize, removeImage, saveImage } from "@/lib/storage";
import { slugify } from "@/lib/utils";

export type UploadResult = { ok: true; url: string; width: number | null; height: number | null; alt: string } | { ok: false; error: string };

/** Uploads an image. The stored filename is built from the alt text (e.g. pompeii-forum-ancient-ruins-3f2a.webp). */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  const user = await requireStaff();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image file." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: "Image is larger than 5 MB. Export it as WebP or compress it (e.g. squoosh.app) and try again." };

  const buf = Buffer.from(await file.arrayBuffer());
  const type = detectImage(buf);
  if (!type) return { ok: false, error: "Only JPG, PNG, WebP or GIF images are allowed." };

  const alt = plainText(String(formData.get("alt") ?? "")).slice(0, 200);
  const caption = plainText(String(formData.get("caption") ?? "")).slice(0, 300) || null;
  const base = slugify(alt) || slugify(file.name.replace(/\.[a-z0-9]+$/i, "")) || "pompeii-image";
  const size = imageSize(buf, type.mime);
  const url = await saveImage(buf, type.ext, base);
  await db.media.create({
    data: {
      url,
      filename: url.split("/").pop() ?? base,
      alt,
      caption,
      mimeType: type.mime,
      size: file.size,
      width: size?.width ?? null,
      height: size?.height ?? null,
      uploadedById: user.id,
    },
  });
  revalidatePath("/admin/media/");
  return { ok: true, url, width: size?.width ?? null, height: size?.height ?? null, alt };
}

export async function updateMedia(id: string, formData: FormData) {
  await requireStaff();
  await db.media.update({
    where: { id },
    data: { alt: plainText(String(formData.get("alt") ?? "")).slice(0, 200), caption: plainText(String(formData.get("caption") ?? "")).slice(0, 300) || null },
  });
  revalidatePath("/admin/media/");
}

/** Removes the library entry. The file stays on disk so already-published pages never break. */
export async function deleteMedia(id: string) {
  await requireStaff();
  const removed = await db.media.delete({ where: { id } }).catch(() => null);
  if (removed) await removeImage(removed.url);
  revalidatePath("/admin/media/");
}
