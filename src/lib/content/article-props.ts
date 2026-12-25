import "server-only";
import { getAffiliateMap, getPopular, getPrevNext, getRelated, type FullArticle } from "@/lib/content/queries";
import { renderArticleHtml, splitProductBlocks } from "@/lib/content/render";
import { injectPhotos, photoCredit } from "@/lib/content/photos";
import { getBookingUrls } from "@/lib/tickets/booking-urls";
import { getProductForArticle, getProductsForBlocks, getPublishedProducts, type TicketCardData } from "@/lib/tickets/queries";
import type { ArticleViewProps } from "@/components/article/ArticleView";
import type { Crumb } from "@/components/navigation/Breadcrumbs";
import { HUBLESS_CATEGORIES } from "@/lib/site";
import { toHref } from "@/lib/utils";

type Json = unknown;
const asList = <T,>(v: Json, pick: (x: Record<string, unknown>) => T | null): T[] =>
  Array.isArray(v) ? v.map((x) => (x && typeof x === "object" ? pick(x as Record<string, unknown>) : null)).filter((x): x is T => x !== null) : [];

export const readFacts = (v: Json) => asList(v, (x) => (x.label && x.value ? { label: String(x.label), value: String(x.value) } : null));
export const readFaqs = (v: Json) => asList(v, (x) => (x.q && x.a ? { q: String(x.q), a: String(x.a) } : null));
export const readSources = (v: Json) =>
  asList(v, (x) => (x.title && typeof x.url === "string" && /^https?:\/\//.test(x.url) ? { title: String(x.title), url: x.url, note: x.note ? String(x.note) : undefined } : null));

export function articleCrumbs(a: Pick<FullArticle, "title" | "path" | "rootLevel" | "category">): Crumb[] {
  const crumbs: Crumb[] = [{ name: "Home", href: "/" }, { name: a.category.navLabel || a.category.name, href: HUBLESS_CATEGORIES[a.category.slug] ?? toHref(a.category.slug) }];
  crumbs.push({ name: a.title, href: toHref(a.path) });
  return crumbs;
}

/** Everything ArticleView needs, from one loaded article. Shared by the public page and the admin preview. */
export async function buildArticleProps(a: FullArticle, opts: { preview?: boolean } = {}): Promise<ArticleViewProps> {
  const [affiliates, bookUrls] = await Promise.all([getAffiliateMap(), getBookingUrls()]);
  const { html: rendered, toc } = renderArticleHtml(a.content, affiliates, bookUrls);
  const photos = a.images.filter((i): i is typeof i & { url: string } => !!i.url);
  const html = injectPhotos(rendered, photos);
  const featuredPhoto = photos.find((i) => i.role === "FEATURED" && i.url === a.featuredImageUrl);
  const raw = splitProductBlocks(html);
  const wanted = [...new Set(raw.flatMap((s) => (s.kind === "products" ? s.slugs : [])))];
  const [related, { prev, next }, popular, blockProducts, ownProduct, published] = await Promise.all([
    getRelated(a),
    getPrevNext(a),
    getPopular(6),
    wanted.length ? getProductsForBlocks(wanted) : Promise.resolve([] as TicketCardData[]),
    getProductForArticle(a.path),
    getPublishedProducts(),
  ]);
  const all = blockProducts;
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const segments: ArticleViewProps["segments"] = raw
    .map((s) =>
      s.kind === "html"
        ? s
        : (() => {
            if (s.slugs.includes("all")) return { kind: "products" as const, variant: s.variant, products: all, ...(s.gyg ? { gyg: s.gyg } : {}) };
            // Keep each product with the doc's label for it (labels line up with slugs).
            const pairs = s.slugs
              .map((x, i) => ({ p: bySlug.get(x), label: s.labels?.[i] }))
              .filter((x): x is { p: TicketCardData; label: string | undefined } => !!x.p);
            return {
              kind: "products" as const,
              variant: s.variant,
              products: pairs.map((x) => x.p),
              ...(s.labels ? { labels: pairs.map((x) => x.label || x.p.title) } : {}),
              ...(s.gyg ? { gyg: s.gyg } : {}),
            };
          })(),
    )
    .filter((s) => s.kind === "html" || s.products.length > 0 || !!s.gyg);
  const ownProducts = !!ownProduct || segments.some((s) => s.kind === "products");
  // Articles with no products of their own still get the same booking structure, with the featured tickets & tours.
  const featured = published.filter((p) => p.bookable && p.featured);
  const suggested = ownProducts ? [] : (featured.length ? featured : published.filter((p) => p.bookable)).slice(0, 3);
  const hasProducts = ownProducts || suggested.length > 0;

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
    segments,
    path: a.path,
    ownProduct,
    finalProduct: ownProduct ?? (segments.find((s) => s.kind === "products" && s.variant !== "table") as { products: TicketCardData[] } | undefined)?.products[0] ?? suggested[0] ?? null,
    suggested,
    toc,
    showToc: a.showToc,
    category: a.category,
    crumbs: articleCrumbs(a),
    author: a.author,
    publishedAt: a.publishedAt,
    updatedAt: a.contentUpdatedAt,
    image: a.featuredImageUrl
      ? {
          url: a.featuredImageUrl,
          alt: a.featuredImageAlt || "",
          caption: a.featuredImageCaption,
          credit: featuredPhoto ? photoCredit(featuredPhoto) : null,
          width: a.featuredImageWidth,
          height: a.featuredImageHeight,
        }
      : null,
    facts: readFacts(a.quickFacts),
    faqs: readFaqs(a.faqs),
    sources: readSources(a.sources),
    cta: hasProducts ? null : cta,
    hasAffiliateLinks: a.showDisclosure && (html.includes('rel="sponsored') || !!cta || hasProducts),
    related,
    popular,
    prev,
    next,
    tags: a.tags,
    preview: opts.preview,
  };
}
