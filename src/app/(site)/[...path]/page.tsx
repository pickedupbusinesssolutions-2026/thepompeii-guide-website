import { variantAt } from "@/lib/images/variants";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { db } from "@/lib/db";
import { CATEGORY_CTA, ENTRY_TICKET_BOOKING, HUBLESS_CATEGORIES, RESERVED_SLUGS, SITE } from "@/lib/site";
import { HUBS } from "@/lib/content/hubs";
import { getLiveLink, liveHub } from "@/lib/content/live-links";
import { HubView } from "@/components/hub/HubView";
import { getAffiliateMap, getArticleByPath, getArticlesByPaths, getCategoryArticles, getCategoryBySlug, visibleWhere } from "@/lib/content/queries";
import { renderIntroHtml } from "@/lib/content/render";
import { getPublishedProducts } from "@/lib/tickets/queries";
import { directBooking, getBookingUrls } from "@/lib/tickets/booking-urls";
import { buildArticleProps, readFaqs } from "@/lib/content/article-props";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleSchema, breadcrumbSchema, faqSchema, graph, itemListSchema, pompeiiPlaceNode, webPageSchema } from "@/lib/seo/schema";
import { toHref } from "@/lib/utils";
import { ArticleView } from "@/components/article/ArticleView";
import { CategoryView } from "@/components/article/CategoryView";
import { JsonLd } from "@/components/seo/JsonLd";

/**
 * One resolver for all content URLs:
 *   /{category}/                    → category hub
 *   /{category}/page/{n}/           → category hub, page n
 *   /{category}/{slug}/             → article
 *   /{slug}/                        → root-level article (e.g. /pompeii-and-vesuvius/)
 * Old paths (renamed slugs) 308-redirect to the current URL.
 */

export const revalidate = 3600;
export const dynamicParams = true;

type Params = { path: string[] };

export async function generateStaticParams(): Promise<Params[]> {
  // Pre-render every public page at build time; new ones render on first request (ISR).
  try {
    const [cats, arts] = await Promise.all([
      db.category.findMany({ select: { slug: true } }),
      db.article.findMany({ where: visibleWhere(), select: { path: true } }),
    ]);
    return [...cats.map((c) => ({ path: [c.slug] })), ...arts.map((a) => ({ path: a.path.split("/") }))];
  } catch {
    return []; // DB unreachable at build → pages render on demand
  }
}

type Resolved =
  | { kind: "category"; category: NonNullable<Awaited<ReturnType<typeof getCategoryBySlug>>>; page: number }
  | { kind: "article"; article: NonNullable<Awaited<ReturnType<typeof getArticleByPath>>> };

async function resolve(segments: string[]): Promise<Resolved | null> {
  const path = segments.map((s) => decodeURIComponent(s).toLowerCase()).join("/");
  if (segments.length > 3 || RESERVED_SLUGS.has(segments[0])) return null;

  if (segments.length === 3 && segments[1] === "page") {
    const page = Number(segments[2]);
    if (!Number.isInteger(page) || page < 2 || page > 500) return null;
    const category = await getCategoryBySlug(segments[0]);
    return category ? { kind: "category", category, page } : null;
  }
  if (segments.length === 1) {
    const category = await getCategoryBySlug(segments[0]);
    if (category) return { kind: "category", category, page: 1 };
  }
  if (segments.length <= 2) {
    const article = await getArticleByPath(path);
    if (article) return { kind: "article", article };
  }
  return null;
}

async function redirectIfMoved(segments: string[]) {
  const from = segments.join("/");
  const r = await db.redirect.findUnique({ where: { fromPath: from } });
  if (r) permanentRedirect(toHref(r.toPath));
  if (HUBLESS_CATEGORIES[from]) permanentRedirect(HUBLESS_CATEGORIES[from]);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { path } = await params;
  const r = await resolve(path);
  if (!r) return { title: "Page not found", robots: { index: false } };

  if (r.kind === "category") {
    const c = r.category;
    const base = toHref(c.slug);
    const href = r.page > 1 ? `${base}page/${r.page}/` : base;
    const hub = HUBS[c.slug];
    if (hub && r.page === 1) {
      return buildMetadata({ title: hub.seoTitle, absoluteTitle: true, description: hub.seoDescription, path: href, image: c.imageUrl ?? hub.image?.src, section: c.navLabel || c.name });
    }
    return buildMetadata({
      title: r.page > 1 ? `${c.seoTitle || c.name} — page ${r.page}` : c.seoTitle || `${c.name}: ${SITE.shortName}`,
      absoluteTitle: !!c.seoTitle && r.page === 1,
      description: c.seoDescription || c.description || SITE.description,
      path: href,
      image: c.imageUrl,
      section: c.navLabel || c.name,
    });
  }

  const a = r.article;
  return buildMetadata({
    title: a.seoTitle || a.title,
    absoluteTitle: !!a.seoTitle,
    description: a.seoDescription || a.excerpt,
    path: toHref(a.path),
    canonical: a.canonicalUrl,
    image: a.ogImageUrl || (a.featuredImageUrl && variantAt(a.featuredImageUrl, 1200)),
    imageAlt: a.featuredImageAlt,
    type: "article",
    publishedTime: a.publishedAt,
    modifiedTime: a.contentUpdatedAt,
    section: a.category.navLabel || a.category.name,
    tags: a.tags.map((t) => t.name),
    authors: a.author ? [a.author.name] : undefined,
    noIndex: a.noIndex,
  });
}

export default async function ContentPage({ params }: { params: Promise<Params> }) {
  const { path } = await params;
  const r = await resolve(path);
  if (!r) {
    await redirectIfMoved(path);
    notFound();
  }

  if (r.kind === "category") {
    const c = r.category;
    // Sections without a hub page (Tickets): the articles stay, the section page goes to its replacement.
    if (HUBLESS_CATEGORIES[c.slug]) permanentRedirect(HUBLESS_CATEGORIES[c.slug]);
    const { items, total, pages } = await getCategoryArticles(c.id, r.page);
    if (r.page > pages) notFound();
    const productHub = c.slug === "pompeii-tickets" || c.slug === "tours";
    const [affiliates, products, bookUrls] = await Promise.all([getAffiliateMap(), productHub && r.page === 1 ? getPublishedProducts() : Promise.resolve([]), getBookingUrls()]);
    const introHtml = renderIntroHtml(c.intro, affiliates, bookUrls);
    const ctaCfg = CATEGORY_CTA[c.slug];
    const cta = ctaCfg && affiliates.get(ctaCfg.key)?.active ? ctaCfg : null;
    const crumbs = [
      { name: "Home", href: "/" },
      { name: c.navLabel || c.name, href: toHref(c.slug) },
      ...(r.page > 1 ? [{ name: `Page ${r.page}`, href: `${toHref(c.slug)}page/${r.page}/` }] : []),
    ];
    const hub = HUBS[c.slug] && liveHub(HUBS[c.slug], await getLiveLink());
    if (hub && r.page === 1) {
      const groupPaths = hub.groups.flatMap((g) => g.guides.map((x) => x.path));
      const grouped = await getArticlesByPaths(groupPaths);
      const listed = groupPaths.flatMap((p) => (grouped.has(p) ? [grouped.get(p)!] : []));
      const inGroups = new Set([...grouped.values()].map((a) => a.path));
      const others = items.filter((i) => !inGroups.has(i.path));
      return (
        <>
          <JsonLd
            data={graph(
              webPageSchema({ name: hub.h1, description: hub.seoDescription, href: crumbs[crumbs.length - 1].href, type: "CollectionPage" }),
              breadcrumbSchema(crumbs),
              itemListSchema([...listed, ...others].map((i) => ({ name: i.title, href: toHref(i.path) }))),
              hub.faqs.length > 0 && faqSchema(hub.faqs),
            )}
          />
          <HubView
            hub={hub}
            category={c}
            crumbs={crumbs}
            grouped={grouped}
            others={others}
            total={total}
            pages={pages}
            products={products}
            showAllProducts={c.slug === "tours"}
            booking={{
              primary: { label: "Book an entry ticket", href: directBooking(ENTRY_TICKET_BOOKING, bookUrls) },
              secondary: { label: "Book a guided tour", href: directBooking("/book/guided-tour/", bookUrls) },
            }}
          />
        </>
      );
    }
    return (
      <>
        <JsonLd
          data={graph(
            webPageSchema({ name: c.name, description: c.seoDescription || c.description || "", href: crumbs[crumbs.length - 1].href, type: "CollectionPage" }),
            breadcrumbSchema(crumbs),
            itemListSchema(items.map((i) => ({ name: i.title, href: toHref(i.path) }))),
          )}
        />
        <CategoryView category={c} introHtml={introHtml} items={items} page={r.page} pages={pages} total={total} crumbs={crumbs} cta={cta} products={products} showAllProducts={c.slug === "tours"} />
      </>
    );
  }

  const a = r.article;
  const props = await buildArticleProps(a);
  const faqs = readFaqs(a.faqs);
  const href = toHref(a.path);
  return (
    <>
      <JsonLd
        data={graph(
          articleSchema({
            title: a.title,
            description: a.seoDescription || a.excerpt,
            href,
            image: a.ogImageUrl || (a.featuredImageUrl && variantAt(a.featuredImageUrl, 1200)) || `/og/?title=${encodeURIComponent(a.title)}`,
            publishedAt: a.publishedAt,
            updatedAt: a.contentUpdatedAt,
            authorName: a.author?.name || SITE.editorialTeam,
            authorHref: a.author ? `/authors/${a.author.slug}/` : null,
            authorIsPerson: !!a.author && a.author.slug !== "editorial-team",
            authorImage: a.author?.photoUrl,
            authorSameAs: [
              ...((Array.isArray(a.author?.socials) ? a.author.socials : []) as { url?: string }[]).map((s) => s.url),
              a.author?.website,
            ].filter((u): u is string => !!u),
            section: a.category.name,
            keywords: [a.focusKeyword, ...(a.secondaryKeywords?.split(",") ?? [])].map((k) => k?.trim()).filter((k): k is string => !!k),
            schemaType: a.schemaType,
            bodyHtml: props.html,
          }),
          pompeiiPlaceNode(),
          // The section link above the title is the visible part of this trail.
          breadcrumbSchema(props.crumbs),
          faqs.length > 0 && faqSchema(faqs),
        )}
      />
      <ArticleView {...props} />
    </>
  );
}
