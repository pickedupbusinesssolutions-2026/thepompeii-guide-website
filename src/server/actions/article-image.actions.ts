"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth/guard";
import { plainText } from "@/lib/sanitize";
import { detectImage, imageSize, saveImageSet } from "@/lib/storage";
import { MAX_VARIANT_WIDTH, MIN_SOURCE_WIDTH, variantWidths } from "@/lib/images/variants";
import { planArticlePhotos } from "@/lib/images/planner";
import { slugify } from "@/lib/utils";

type Result = { ok: true } | { ok: false; error: string };

const MAX_FILE = 4 * 1024 * 1024;

const slotSchema = z.object({
  role: z.enum(["FEATURED", "INLINE", "GALLERY"]),
  sectionId: z.string().regex(/^[a-z0-9-]{1,120}$/).nullable(),
  subject: z.string().trim().min(2).max(80),
  shape: z.enum(["WIDE", "LANDSCAPE", "PORTRAIT", "SQUARE"]),
  brief: z.string().max(4000).nullable(),
  alt: z.string().max(200),
  caption: z.string().max(300).nullable(),
  credit: z.string().max(200).nullable(),
  source: z.enum(["PHOTO", "LICENSED", "AI_GENERATED"]),
});
export type SlotInput = z.input<typeof slotSchema>;

function clean(d: z.output<typeof slotSchema>) {
  const t = (v: string | null) => (v ? plainText(v).trim() || null : null);
  return { ...d, subject: slugify(d.subject).slice(0, 80) || "pompeii-photo", brief: d.brief?.trim() || null, alt: plainText(d.alt).trim(), caption: t(d.caption), credit: t(d.credit) };
}

async function refresh(articleId: string) {
  const a = await db.article.findUnique({ where: { id: articleId }, select: { path: true } });
  revalidatePath(`/admin/articles/${articleId}/photos/`);
  revalidatePath("/admin/photos/");
  if (a) revalidatePath("/", "layout"); // cards on home/category pages use the featured photo too
}

/** The FEATURED photo is the article's hero, card and social image: copy it to the article's featured fields. */
async function syncFeatured(articleId: string) {
  const f = await db.articleImage.findFirst({ where: { articleId, role: "FEATURED", url: { not: null } }, orderBy: { position: "asc" } });
  if (!f?.url) return;
  await db.article.update({
    where: { id: articleId },
    data: { featuredImageUrl: f.url, featuredImageAlt: f.alt, featuredImageCaption: f.caption, featuredImageWidth: f.width, featuredImageHeight: f.height },
  });
}

export async function createArticleImage(articleId: string, input: SlotInput): Promise<Result> {
  await requireStaff();
  const parsed = slotSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the photo fields (subject, alt text and brief)." };
  const last = await db.articleImage.findFirst({ where: { articleId }, orderBy: { position: "desc" }, select: { position: true } });
  await db.articleImage.create({ data: { articleId, ...clean(parsed.data), position: (last?.position ?? -1) + 1 } });
  await refresh(articleId);
  return { ok: true };
}

export async function updateArticleImage(id: string, input: SlotInput): Promise<Result> {
  await requireStaff();
  const parsed = slotSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the photo fields (subject, alt text and brief)." };
  const row = await db.articleImage.update({ where: { id }, data: clean(parsed.data) });
  if (row.role === "FEATURED") await syncFeatured(row.articleId);
  await refresh(row.articleId);
  return { ok: true };
}

export async function deleteArticleImage(id: string): Promise<Result> {
  await requireStaff();
  const row = await db.articleImage.delete({ where: { id } }).catch(() => null);
  if (!row) return { ok: false, error: "Photo not found." };
  // The file itself stays in the media library (other pages or caches may still use it).
  if (row.role === "FEATURED" && row.url) {
    const a = await db.article.findUnique({ where: { id: row.articleId }, select: { featuredImageUrl: true } });
    if (a?.featuredImageUrl === row.url) {
      await db.article.update({ where: { id: row.articleId }, data: { featuredImageUrl: null, featuredImageAlt: null, featuredImageCaption: null, featuredImageWidth: null, featuredImageHeight: null } });
    }
    await syncFeatured(row.articleId);
  }
  await refresh(row.articleId);
  return { ok: true };
}

/** Moves a photo one place up or down (order inside a section and in the admin list). */
export async function moveArticleImage(id: string, dir: -1 | 1): Promise<Result> {
  await requireStaff();
  const row = await db.articleImage.findUnique({ where: { id }, select: { articleId: true } });
  if (!row) return { ok: false, error: "Photo not found." };
  const all = await db.articleImage.findMany({ where: { articleId: row.articleId }, orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const i = all.findIndex((x) => x.id === id);
  const j = i + dir;
  if (j < 0 || j >= all.length) return { ok: true };
  [all[i], all[j]] = [all[j], all[i]];
  await db.$transaction(all.map((x, position) => db.articleImage.update({ where: { id: x.id }, data: { position } })));
  await refresh(row.articleId);
  return { ok: true };
}

/**
 * Receives one photo as the WebP size set made in the browser (fields w480, w800 … plus width/height)
 * and attaches it to the slot. Replacing keeps the old files (cached pages may still show them).
 */
export async function uploadArticleImage(id: string, formData: FormData): Promise<Result & { url?: string }> {
  const user = await requireStaff();
  const row = await db.articleImage.findUnique({ where: { id } });
  if (!row) return { ok: false, error: "Photo slot not found." };

  const width = Number(formData.get("width"));
  const height = Number(formData.get("height"));
  if (!Number.isInteger(width) || width < MIN_SOURCE_WIDTH || width > MAX_VARIANT_WIDTH || !Number.isInteger(height) || height < 200 || height > 4000) {
    return { ok: false, error: `The photo must be at least ${MIN_SOURCE_WIDTH}px wide.` };
  }
  const files: { w: number; buf: Buffer }[] = [];
  for (const w of variantWidths(width)) {
    const f = formData.get(`w${w}`);
    if (!(f instanceof File) || f.size === 0 || f.size > MAX_FILE) return { ok: false, error: "The resized photo is missing or too large. Try again." };
    const buf = Buffer.from(await f.arrayBuffer());
    const type = detectImage(buf);
    const size = type && imageSize(buf, type.mime);
    if (type?.mime !== "image/webp" || !size || size.width !== w) return { ok: false, error: "Unexpected file. Upload the photo again." };
    files.push({ w, buf });
  }

  const url = await saveImageSet(files, row.subject);
  const largest = files[files.length - 1].buf;
  await db.$transaction([
    db.articleImage.update({ where: { id }, data: { url, width, height } }),
    db.media.create({
      data: { url, filename: url.split("/").pop()!, alt: row.alt, caption: row.caption, mimeType: "image/webp", size: largest.length, width, height, uploadedById: user.id },
    }),
  ]);
  if (row.role === "FEATURED") await syncFeatured(row.articleId);
  await refresh(row.articleId);
  return { ok: true, url };
}

/** Creates planned photo slots from the article's structure. Sections that already have a photo slot are left alone. */
export async function planPhotosForArticle(articleId: string): Promise<Result & { added?: number }> {
  await requireStaff();
  const added = await planOne(articleId);
  await refresh(articleId);
  return { ok: true, added };
}

/** Plans photos for every article that has no photo slots yet. */
export async function planPhotosForAll(): Promise<Result & { added?: number; articles?: number }> {
  await requireStaff();
  const todo = await db.article.findMany({ where: { images: { none: {} }, status: { not: "ARCHIVED" } }, select: { id: true } });
  let added = 0;
  for (const a of todo) added += await planOne(a.id);
  revalidatePath("/admin/photos/");
  return { ok: true, added, articles: todo.length };
}

async function planOne(articleId: string) {
  const a = await db.article.findUnique({
    where: { id: articleId },
    select: { title: true, content: true, featuredImageUrl: true, category: { select: { slug: true } }, images: { select: { role: true, sectionId: true, subject: true, position: true } } },
  });
  if (!a) return 0;
  const hasFeatured = !!a.featuredImageUrl || a.images.some((i) => i.role === "FEATURED");
  const covered = new Set(a.images.map((i) => i.sectionId));
  const plan = planArticlePhotos({ title: a.title, categorySlug: a.category.slug, content: a.content, hasFeatured }).filter(
    (p) => p.role === "FEATURED" || !covered.has(p.sectionId),
  );
  const taken = new Set(a.images.map((i) => i.subject));
  let pos = Math.max(-1, ...a.images.map((i) => i.position)) + 1;
  for (const p of plan) {
    let subject = p.subject;
    for (let n = 2; taken.has(subject); n++) subject = `${p.subject}-${n}`;
    taken.add(subject);
    await db.articleImage.create({
      data: { articleId, role: p.role, sectionId: p.sectionId, subject, shape: p.shape, brief: p.brief, alt: p.alt, caption: p.caption, source: "AI_GENERATED", position: pos++ },
    });
  }
  return plan.length;
}
