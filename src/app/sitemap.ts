import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/content/queries";
import { FOOTER_ABOUT, HUBLESS_CATEGORIES, SITE } from "@/lib/site";
import { absoluteUrl, toHref } from "@/lib/utils";

export const revalidate = 3600;

/** Public pages, categories and indexable published articles. Drafts, noindex, admin and search are excluded. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, articles, authors] = await Promise.all([
    db.category.findMany({ select: { id: true, slug: true, updatedAt: true }, orderBy: { sortOrder: "asc" } }),
    db.article.findMany({
      where: { ...visibleWhere(), noIndex: false, inSitemap: true, OR: [{ canonicalUrl: null }, { canonicalUrl: "" }] },
      select: { path: true, updatedAt: true, contentUpdatedAt: true, categoryId: true, featuredImageUrl: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.author.findMany({ where: { articles: { some: visibleWhere() } }, select: { slug: true, updatedAt: true } }),
  ]);

  const lastByCategory = new Map<string, Date>();
  for (const a of articles) {
    const d = a.contentUpdatedAt ?? a.updatedAt;
    const prev = lastByCategory.get(a.categoryId);
    if (!prev || d > prev) lastByCategory.set(a.categoryId, d);
  }
  const newest = articles.reduce<Date | undefined>((m, a) => (!m || (a.contentUpdatedAt ?? a.updatedAt) > m ? (a.contentUpdatedAt ?? a.updatedAt) : m), undefined);

  return [
    { url: `${SITE.url}/`, lastModified: newest },
    { url: absoluteUrl("/tickets-and-tours/"), lastModified: newest },
    ...categories.filter((c) => !HUBLESS_CATEGORIES[c.slug]).map((c) => ({ url: absoluteUrl(toHref(c.slug)), lastModified: lastByCategory.get(c.id) ?? c.updatedAt })),
    ...articles.map((a) => ({
      url: absoluteUrl(toHref(a.path)),
      lastModified: a.contentUpdatedAt ?? a.updatedAt,
      ...(a.featuredImageUrl && { images: [absoluteUrl(a.featuredImageUrl)] }),
    })),
    ...authors.map((a) => ({ url: absoluteUrl(`/authors/${a.slug}/`), lastModified: a.updatedAt })),
    ...FOOTER_ABOUT.map((p) => ({ url: absoluteUrl(p.href) })),
  ];
}
