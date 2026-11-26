import "server-only";
import { db } from "@/lib/db";
import { readFacts, readFaqs, readSources } from "@/lib/content/article-props";
import { getArticleForPreview } from "@/lib/content/queries";
import { toRomeInput } from "@/lib/utils";
import type { ArticleFormValues } from "@/components/admin/ArticleForm";

/** Options shared by the new/edit article pages. */
export async function loadArticleFormOptions() {
  const [categories, authors, articles, links] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true } }),
    db.author.findMany({ orderBy: [{ isDefault: "desc" }, { name: "asc" }], select: { id: true, name: true, isDefault: true } }),
    db.article.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true, path: true, categoryId: true, tags: { select: { name: true } } } }),
    db.affiliateLink.findMany({ orderBy: { key: "asc" }, select: { key: true, label: true, isActive: true, partner: true } }),
  ]);
  return {
    categories,
    authors,
    articles: articles.map((a) => ({ id: a.id, title: a.title, path: a.path, categoryId: a.categoryId, tags: a.tags.map((t) => t.name) })),
    affiliateKeys: links.map((l) => ({ value: l.key, label: `${l.label} — ${l.key}${l.partner ? ` (${l.partner})` : ""}${l.isActive ? "" : " [inactive]"}` })),
  };
}

export function emptyArticle(defaults: { categoryId?: string; authorId?: string }): ArticleFormValues {
  return {
    title: "", slug: "", rootLevel: false, excerpt: "", summary: "", content: "",
    categoryId: defaults.categoryId ?? "", authorId: defaults.authorId ?? "", featured: false, showToc: true, showDisclosure: true, schemaType: "ARTICLE",
    publishedAt: "", contentUpdatedAt: "", status: "DRAFT",
    featuredImageUrl: "", featuredImageAlt: "", featuredImageCaption: "", featuredImageWidth: "", featuredImageHeight: "", thumbnailUrl: "", ogImageUrl: "",
    ctaLinkKey: "", ctaTitle: "", ctaText: "", ctaLabel: "",
    seoTitle: "", seoDescription: "", canonicalUrl: "", focusKeyword: "", secondaryKeywords: "", noIndex: false, inSitemap: true, tags: "",
    faqs: [], quickFacts: [], sources: [], related: [],
  };
}

export async function loadArticleValues(id: string): Promise<ArticleFormValues | null> {
  const a = await getArticleForPreview(id);
  if (!a) return null;
  return {
    title: a.title, slug: a.slug, rootLevel: a.rootLevel, excerpt: a.excerpt, summary: a.summary ?? "", content: a.content,
    categoryId: a.categoryId, authorId: a.authorId ?? "", featured: a.featured, showToc: a.showToc, showDisclosure: a.showDisclosure, schemaType: a.schemaType,
    publishedAt: toRomeInput(a.publishedAt), contentUpdatedAt: toRomeInput(a.contentUpdatedAt, false), status: a.status,
    featuredImageUrl: a.featuredImageUrl ?? "", featuredImageAlt: a.featuredImageAlt ?? "", featuredImageCaption: a.featuredImageCaption ?? "",
    featuredImageWidth: a.featuredImageWidth ? String(a.featuredImageWidth) : "", featuredImageHeight: a.featuredImageHeight ? String(a.featuredImageHeight) : "",
    thumbnailUrl: a.thumbnailUrl ?? "", ogImageUrl: a.ogImageUrl ?? "",
    ctaLinkKey: a.ctaLinkKey ?? "", ctaTitle: a.ctaTitle ?? "", ctaText: a.ctaText ?? "", ctaLabel: a.ctaLabel ?? "",
    seoTitle: a.seoTitle ?? "", seoDescription: a.seoDescription ?? "", canonicalUrl: a.canonicalUrl ?? "", focusKeyword: a.focusKeyword ?? "",
    secondaryKeywords: a.secondaryKeywords ?? "", noIndex: a.noIndex, inSitemap: a.inSitemap, tags: a.tags.map((t) => t.name).join(", "),
    faqs: readFaqs(a.faqs), quickFacts: readFacts(a.quickFacts), sources: readSources(a.sources).map((s) => ({ ...s, note: s.note ?? "" })),
    related: a.relatedTo.map((r) => r.related.id),
  };
}
