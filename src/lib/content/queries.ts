import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { PAGE_SIZE, PUBLISHER } from "@/lib/site";
import type { AffiliateMap } from "@/lib/content/render";

/** Public visibility: published, or scheduled and its time has come. */
export function visibleWhere(): Prisma.ArticleWhereInput {
  return { status: { in: ["PUBLISHED", "SCHEDULED"] }, publishedAt: { lte: new Date() } };
}

export const cardSelect = {
  id: true,
  title: true,
  path: true,
  excerpt: true,
  featuredImageUrl: true,
  featuredImageAlt: true,
  thumbnailUrl: true,
  publishedAt: true,
  contentUpdatedAt: true,
  category: { select: { name: true, navLabel: true, slug: true } },
} satisfies Prisma.ArticleSelect;

export type ArticleCardData = Prisma.ArticleGetPayload<{ select: typeof cardSelect }>;

const order: Prisma.ArticleOrderByWithRelationInput[] = [{ publishedAt: "desc" }, { id: "asc" }];

export const getCategories = cache(() =>
  db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, navLabel: true, slug: true, description: true, imageUrl: true, imageAlt: true, showInNav: true, updatedAt: true },
  }),
);

export const getCategoryBySlug = cache((slug: string) => db.category.findUnique({ where: { slug } }));

export async function getCategoryArticles(categoryId: string, page: number) {
  const where = { ...visibleWhere(), categoryId };
  const [items, total] = await Promise.all([
    db.article.findMany({ where, select: cardSelect, orderBy: [{ featured: "desc" }, ...order], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.article.count({ where }),
  ]);
  return { items, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Published articles by path (any section), for the guide lists on section pages. Missing or unpublished paths are skipped. */
export const getArticlesByPaths = cache(async (paths: readonly string[]) => {
  if (!paths.length) return new Map<string, ArticleCardData>();
  const current = await currentPaths(paths);
  const rows = await db.article.findMany({ where: { ...visibleWhere(), path: { in: [...new Set(current.values())] } }, select: cardSelect });
  const byPath = new Map(rows.map((r) => [r.path, r]));
  // Keyed by the path that was asked for, so lists written with an article's old path still find it.
  const out = new Map<string, ArticleCardData>();
  for (const p of paths) {
    const a = byPath.get(current.get(p) ?? p);
    if (a) out.set(p, a);
  }
  return out;
});

/**
 * Where each path lives now: an article moved to another section in Admin keeps a redirect from its old path
 * (kept one hop deep by the admin), so code that lists articles by path keeps working after a move.
 */
export async function currentPaths(paths: readonly string[]) {
  const moved = paths.length ? await db.redirect.findMany({ where: { fromPath: { in: [...paths] } }, select: { fromPath: true, toPath: true } }) : [];
  const to = new Map(moved.map((r) => [r.fromPath, r.toPath]));
  return new Map(paths.map((p) => [p, to.get(p) ?? p]));
}

export const articleInclude = {
  category: true,
  author: true,
  tags: { select: { id: true, name: true, slug: true } },
  relatedTo: { orderBy: { sortOrder: "asc" }, select: { related: { select: { ...cardSelect, status: true } } } },
  // Photos that have a file (planned photos without one are admin-only).
  images: {
    where: { url: { not: null } },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, role: true, sectionId: true, shape: true, url: true, width: true, height: true, alt: true, caption: true, credit: true, source: true },
  },
} satisfies Prisma.ArticleInclude;

export const getArticleByPath = cache((path: string) => db.article.findFirst({ where: { ...visibleWhere(), path }, include: articleInclude }));

export function getArticleForPreview(id: string) {
  return db.article.findUnique({ where: { id }, include: articleInclude });
}

export type FullArticle = NonNullable<Awaited<ReturnType<typeof getArticleByPath>>>;

/** Hand-picked related articles first, then same tags, then same category. */
export async function getRelated(article: Pick<FullArticle, "id" | "categoryId" | "tags" | "relatedTo">, limit = 4) {
  const now = new Date();
  const picked = article.relatedTo
    .map((r) => r.related)
    .filter((r) => (r.status === "PUBLISHED" || r.status === "SCHEDULED") && r.publishedAt && r.publishedAt <= now)
    .slice(0, limit);
  if (picked.length >= limit) return picked;
  const exclude = [article.id, ...picked.map((p) => p.id)];
  const more = await db.article.findMany({
    where: {
      ...visibleWhere(),
      id: { notIn: exclude },
      OR: [{ tags: { some: { id: { in: article.tags.map((t) => t.id) } } } }, { categoryId: article.categoryId }],
    },
    select: cardSelect,
    orderBy: [{ featured: "desc" }, ...order],
    take: 12,
  });
  // Prefer tag matches over plain category matches.
  const tagIds = new Set(article.tags.map((t) => t.id));
  const withTags = await db.article.findMany({ where: { id: { in: more.map((m) => m.id) }, tags: { some: { id: { in: [...tagIds] } } } }, select: { id: true } });
  const tagged = new Set(withTags.map((w) => w.id));
  more.sort((a, b) => Number(tagged.has(b.id)) - Number(tagged.has(a.id)));
  return [...picked, ...more].slice(0, limit);
}

/** Previous / next article inside the same category (by publish date). */
export async function getPrevNext(article: Pick<FullArticle, "id" | "categoryId" | "publishedAt">) {
  if (!article.publishedAt) return { prev: null, next: null };
  const base = { ...visibleWhere(), categoryId: article.categoryId, id: { not: article.id } };
  const [prev, next] = await Promise.all([
    db.article.findFirst({ where: { ...base, publishedAt: { lt: article.publishedAt } }, select: { title: true, path: true }, orderBy: { publishedAt: "desc" } }),
    db.article.findFirst({ where: { ...base, publishedAt: { gt: article.publishedAt, lte: new Date() } }, select: { title: true, path: true }, orderBy: { publishedAt: "asc" } }),
  ]);
  return { prev, next };
}

export const getFeatured = cache((take = 6) =>
  db.article.findMany({ where: { ...visibleWhere(), featured: true }, select: cardSelect, orderBy: order, take }),
);

export const getLatest = cache((take = 6) => db.article.findMany({ where: visibleWhere(), select: cardSelect, orderBy: order, take }));

/** Popular = editor-picked "featured" guides (no third-party analytics needed). */
export const getPopular = cache((take = 5) =>
  db.article.findMany({ where: { ...visibleWhere(), featured: true }, select: { title: true, path: true }, orderBy: [{ contentUpdatedAt: "desc" }, ...order], take }),
);

export async function getCategoryPreview(slug: string, take = 4) {
  return db.article.findMany({ where: { ...visibleWhere(), category: { slug } }, select: cardSelect, orderBy: [{ featured: "desc" }, ...order], take });
}

export const getAffiliateMap = cache(async (): Promise<AffiliateMap> => {
  const links = await db.affiliateLink.findMany({ select: { key: true, label: true, isActive: true, url: true } });
  return new Map(links.map((l) => [l.key, { label: l.label, active: l.isActive && /^https?:\/\//.test(l.url) }]));
});

export const getSettings = cache(async () => {
  const s = await db.siteSettings.findUnique({ where: { id: 1 } });
  return {
    contactEmail: s?.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || PUBLISHER.email,
    legalName: s?.legalName || PUBLISHER.name,
    legalAddress: s?.legalAddress || PUBLISHER.address,
    socials: (Array.isArray(s?.socials) ? s.socials : []) as { label: string; url: string }[],
  };
});

/** The named editor: whoever is the default author in Admin → Authors. */
export const getEditor = cache(() => db.author.findFirst({ where: { isDefault: true }, select: { name: true, slug: true } }));

/** Simple, index-free search (fine for a few thousand articles). */
export async function searchArticles(q: string, page: number) {
  const terms = q.trim().split(/\s+/).filter((t) => t.length > 1).slice(0, 6);
  if (!terms.length) return { items: [], total: 0, pages: 1 };
  const where: Prisma.ArticleWhereInput = {
    ...visibleWhere(),
    noIndex: false,
    AND: terms.map((t) => ({
      OR: [
        { title: { contains: t, mode: "insensitive" } },
        { excerpt: { contains: t, mode: "insensitive" } },
        { content: { contains: t, mode: "insensitive" } },
        { secondaryKeywords: { contains: t, mode: "insensitive" } },
        { focusKeyword: { contains: t, mode: "insensitive" } },
        { category: { name: { contains: t, mode: "insensitive" } } },
        { tags: { some: { name: { contains: t, mode: "insensitive" } } } },
      ],
    })),
  };
  const [rows, total] = await Promise.all([
    db.article.findMany({ where, select: cardSelect, orderBy: order, take: 200 }),
    db.article.count({ where }),
  ]);
  // Rank: title matches first, then excerpt matches.
  const score = (a: (typeof rows)[number]) =>
    terms.reduce((s, t) => s + (a.title.toLowerCase().includes(t.toLowerCase()) ? 3 : 0) + (a.excerpt.toLowerCase().includes(t.toLowerCase()) ? 1 : 0), 0);
  rows.sort((a, b) => score(b) - score(a));
  return { items: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total, pages: Math.max(1, Math.ceil(Math.min(total, 200) / PAGE_SIZE)) };
}
