import "server-only";
import { getAffiliateMap, getPopular, getPrevNext, getRelated, type FullArticle } from "@/lib/content/queries";
import { renderArticleHtml } from "@/lib/content/render";
import type { ArticleViewProps } from "@/components/article/ArticleView";
import type { Crumb } from "@/components/navigation/Breadcrumbs";
import { toHref } from "@/lib/utils";

type Json = unknown;
const asList = <T,>(v: Json, pick: (x: Record<string, unknown>) => T | null): T[] =>
  Array.isArray(v) ? v.map((x) => (x && typeof x === "object" ? pick(x as Record<string, unknown>) : null)).filter((x): x is T => x !== null) : [];

export const readFacts = (v: Json) => asList(v, (x) => (x.label && x.value ? { label: String(x.label), value: String(x.value) } : null));
export const readFaqs = (v: Json) => asList(v, (x) => (x.q && x.a ? { q: String(x.q), a: String(x.a) } : null));
export const readSources = (v: Json) =>
  asList(v, (x) => (x.title && typeof x.url === "string" && /^https?:\/\//.test(x.url) ? { title: String(x.title), url: x.url, note: x.note ? String(x.note) : undefined } : null));

export function articleCrumbs(a: Pick<FullArticle, "title" | "path" | "rootLevel" | "category">): Crumb[] {
  const crumbs: Crumb[] = [{ name: "Home", href: "/" }, { name: a.category.navLabel || a.category.name, href: toHref(a.category.slug) }];
  crumbs.push({ name: a.title, href: toHref(a.path) });
  return crumbs;
}

/** Everything ArticleView needs, from one loaded article. Shared by the public page and the admin preview. */
export async function buildArticleProps(a: FullArticle, opts: { preview?: boolean } = {}): Promise<ArticleViewProps> {
  const affiliates = await getAffiliateMap();
  const { html, toc } = renderArticleHtml(a.content, affiliates);
  const [related, { prev, next }, popular] = await Promise.all([getRelated(a), getPrevNext(a), getPopular(6)]);

  const ctaLink = a.ctaLinkKey ? affiliates.get(a.ctaLinkKey) : undefined;
  const cta =
    a.ctaLinkKey && ctaLink?.active
      ? { key: a.ctaLinkKey, title: a.ctaTitle || "Plan your visit", text: a.ctaText || undefined, label: a.ctaLabel || ctaLink.label }
      : null;

  return {
    title: a.title,
    summary: a.summary,
    excerpt: a.excerpt,
    html,
    toc,
    showToc: a.showToc,
    category: a.category,
    crumbs: articleCrumbs(a),
    author: a.author,
    publishedAt: a.publishedAt,
    updatedAt: a.contentUpdatedAt,
    image: a.featuredImageUrl
      ? { url: a.featuredImageUrl, alt: a.featuredImageAlt || "", caption: a.featuredImageCaption, width: a.featuredImageWidth, height: a.featuredImageHeight }
      : null,
    facts: readFacts(a.quickFacts),
    faqs: readFaqs(a.faqs),
    sources: readSources(a.sources),
    cta,
    hasAffiliateLinks: a.showDisclosure && (html.includes('rel="sponsored') || !!cta),
    related,
    popular,
    prev,
    next,
    tags: a.tags,
    preview: opts.preview,
  };
}
