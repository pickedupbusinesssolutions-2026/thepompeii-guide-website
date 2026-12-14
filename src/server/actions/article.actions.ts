"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth/guard";
import { plainText, sanitizeArticleHtml } from "@/lib/sanitize";
import { parseRomeDateTime, slugify } from "@/lib/utils";
import { articleFormSchema, fieldErrors, type ActionState } from "@/lib/validations";

function revalidateSite() {
  revalidatePath("/", "layout");
}

/** Records old → new path, flattening any chain that pointed at the old path. */
async function recordMove(tx: Prisma.TransactionClient, fromPath: string, toPath: string) {
  if (fromPath === toPath) return;
  await tx.redirect.updateMany({ where: { toPath: fromPath }, data: { toPath } });
  await tx.redirect.upsert({ where: { fromPath }, create: { fromPath, toPath }, update: { toPath } });
  await tx.redirect.deleteMany({ where: { fromPath: toPath } });
  // Ticket products linked to this guide follow it (their photo and booking box come from the guide).
  await tx.ticketProduct.updateMany({ where: { articlePath: fromPath }, data: { articlePath: toPath } });
}

const jsonOrNull = <T,>(list: T[]) => (list.length ? (list as Prisma.InputJsonValue) : Prisma.DbNull);

/**
 * Create or update an article (`id` bound for updates).
 * intent: draft → DRAFT · publish → PUBLISHED (SCHEDULED if the date is in the future) · schedule → SCHEDULED
 */
export async function saveArticle(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();

  const parsed = articleFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const existing = id ? await db.article.findUnique({ where: { id }, select: { id: true, path: true, status: true, publishedAt: true, contentUpdatedAt: true } }) : null;
  if (id && !existing) return { ok: false, message: "This article no longer exists." };

  const category = await db.category.findUnique({ where: { id: d.categoryId }, select: { id: true, slug: true } });
  if (!category) return { ok: false, errors: { categoryId: ["Choose a valid category"] } };

  const path = d.rootLevel ? d.slug : `${category.slug}/${d.slug}`;
  const [pathClash, categoryClash] = await Promise.all([
    db.article.findFirst({ where: { path, NOT: id ? { id } : undefined }, select: { id: true } }),
    d.rootLevel ? db.category.findUnique({ where: { slug: d.slug }, select: { id: true } }) : null,
  ]);
  if (pathClash) return { ok: false, message: "URL already used.", errors: { slug: [`Another article already uses /${path}/`] } };
  if (categoryClash) return { ok: false, message: "URL already used.", errors: { slug: ["A category already uses this URL — untick “root-level URL” or change the slug"] } };

  // ── Status & dates (editor enters Europe/Rome time) ──
  const now = new Date();
  const chosen = parseRomeDateTime(d.publishedAt);
  let status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  let publishedAt = chosen ?? existing?.publishedAt ?? null;
  if (d.intent === "draft") {
    status = "DRAFT";
  } else if (d.intent === "schedule") {
    if (!chosen || chosen <= now) return { ok: false, errors: { publishedAt: ["Pick a future date and time to schedule"] } };
    status = "SCHEDULED";
  } else {
    publishedAt ??= now;
    status = publishedAt > now ? "SCHEDULED" : "PUBLISHED";
  }
  const content = sanitizeArticleHtml(d.content);
  if (status !== "DRAFT" && !content.replace(/<[^>]+>/g, "").trim()) return { ok: false, errors: { content: ["Write the article before publishing"] } };

  const contentUpdatedAt = d.markUpdated ? now : (parseRomeDateTime(d.contentUpdatedAt) ?? existing?.contentUpdatedAt ?? publishedAt ?? null);

  const tags = d.tags
    .map((name) => plainText(name))
    .filter(Boolean)
    .map((name) => ({ where: { name }, create: { name, slug: slugify(name) || `tag-${Date.now().toString(36)}` } }));

  const relatedIds = d.related.filter((r) => r !== id);
  const validRelated = relatedIds.length ? await db.article.findMany({ where: { id: { in: relatedIds } }, select: { id: true } }) : [];
  const relatedRows = relatedIds.filter((r) => validRelated.some((v) => v.id === r)).map((relatedId, i) => ({ relatedId, sortOrder: i }));

  const data = {
    title: plainText(d.title),
    slug: d.slug,
    path,
    rootLevel: d.rootLevel,
    excerpt: plainText(d.excerpt),
    summary: d.summary && plainText(d.summary),
    content,
    status,
    featured: d.featured,
    showToc: d.showToc,
    showDisclosure: d.showDisclosure,
    schemaType: d.schemaType,
    publishedAt,
    contentUpdatedAt,
    featuredImageUrl: d.featuredImageUrl,
    featuredImageAlt: d.featuredImageAlt && plainText(d.featuredImageAlt),
    featuredImageCaption: d.featuredImageCaption && plainText(d.featuredImageCaption),
    featuredImageWidth: d.featuredImageWidth,
    featuredImageHeight: d.featuredImageHeight,
    thumbnailUrl: d.thumbnailUrl,
    ogImageUrl: d.ogImageUrl,
    quickFacts: jsonOrNull(d.quickFacts.map((f) => ({ label: plainText(f.label), value: plainText(f.value) }))),
    faqs: jsonOrNull(d.faqs.map((f) => ({ q: plainText(f.q), a: plainText(f.a) }))),
    sources: jsonOrNull(d.sources.filter((s) => /^https?:\/\//.test(s.url)).map((s) => ({ title: plainText(s.title), url: s.url, note: plainText(s.note) }))),
    ctaLinkKey: d.ctaLinkKey,
    ctaTitle: d.ctaTitle && plainText(d.ctaTitle),
    ctaText: d.ctaText && plainText(d.ctaText),
    ctaLabel: d.ctaLabel && plainText(d.ctaLabel),
    seoTitle: d.seoTitle && plainText(d.seoTitle),
    seoDescription: d.seoDescription && plainText(d.seoDescription),
    canonicalUrl: d.canonicalUrl,
    focusKeyword: d.focusKeyword && plainText(d.focusKeyword),
    secondaryKeywords: d.secondaryKeywords && plainText(d.secondaryKeywords),
    noIndex: d.noIndex,
    inSitemap: d.inSitemap,
    category: { connect: { id: category.id } },
    author: d.authorId ? { connect: { id: d.authorId } } : existing ? { disconnect: true } : undefined,
  };

  let savedId: string;
  try {
    if (existing) {
      await db.$transaction(async (tx) => {
        await tx.article.update({ where: { id: existing.id }, data: { ...data, tags: { set: [], connectOrCreate: tags } } });
        await tx.relatedArticle.deleteMany({ where: { articleId: existing.id } });
        if (relatedRows.length) await tx.relatedArticle.createMany({ data: relatedRows.map((r) => ({ ...r, articleId: existing.id })) });
        if (existing.publishedAt) await recordMove(tx, existing.path, path);
      });
      savedId = existing.id;
    } else {
      const created = await db.article.create({
        data: { ...data, createdBy: { connect: { id: user.id } }, tags: { connectOrCreate: tags }, relatedTo: { create: relatedRows } },
        select: { id: true },
      });
      savedId = created.id;
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, message: "A unique value (URL or tag) is already in use." };
    throw e;
  }

  revalidateSite();
  if (!existing) redirect(`/admin/articles/${savedId}/edit/?saved=1`);
  const labels = { DRAFT: "Draft saved", PUBLISHED: "Published", SCHEDULED: "Scheduled" } as const;
  return { ok: true, message: labels[status], savedAt: Date.now() };
}

export async function setArticleStatus(id: string, status: "DRAFT" | "ARCHIVED" | "PUBLISHED") {
  await requireStaff();
  const a = await db.article.findUnique({ where: { id }, select: { publishedAt: true } });
  if (!a) return;
  await db.article.update({ where: { id }, data: { status, ...(status === "PUBLISHED" && !a.publishedAt && { publishedAt: new Date() }) } });
  revalidateSite();
}

export async function duplicateArticle(id: string) {
  const user = await requireStaff();
  const src = await db.article.findUnique({ where: { id }, include: { tags: { select: { id: true } }, category: { select: { slug: true } } } });
  if (!src) return;
  let slug = `${src.slug}-copy`;
  const pathFor = (s: string) => (src.rootLevel ? s : `${src.category.slug}/${s}`);
  for (let i = 2; await db.article.findUnique({ where: { path: pathFor(slug) }, select: { id: true } }); i++) slug = `${src.slug}-copy-${i}`;

  /* eslint-disable @typescript-eslint/no-unused-vars */
  const { id: _i, createdAt: _c, updatedAt: _u, tags, category: _cat, createdById: _cb, ...rest } = src;
  /* eslint-enable @typescript-eslint/no-unused-vars */
  const copy = await db.article.create({
    data: {
      ...rest,
      quickFacts: rest.quickFacts ?? Prisma.DbNull,
      faqs: rest.faqs ?? Prisma.DbNull,
      sources: rest.sources ?? Prisma.DbNull,
      slug,
      path: pathFor(slug),
      title: `${src.title} (copy)`,
      status: "DRAFT",
      featured: false,
      publishedAt: null,
      contentUpdatedAt: null,
      createdById: user.id,
      tags: { connect: tags },
    },
  });
  redirect(`/admin/articles/${copy.id}/edit/?duplicated=1`);
}

export async function deleteArticle(id: string) {
  await requireStaff();
  const gone = await db.article.delete({ where: { id }, select: { path: true } }).catch(() => null);
  // Remember the deletion so the deploy seed does not bring a starter or imported article back.
  if (gone) await db.deletedArticle.upsert({ where: { path: gone.path }, create: { path: gone.path }, update: { deletedAt: new Date() } });
  revalidateSite();
  redirect("/admin/articles/?deleted=1");
}
