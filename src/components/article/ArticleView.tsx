import { Photo } from "@/components/ui/Photo";
import { PHOTO_SIZES } from "@/lib/images/variants";
import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import type { GygWidgetRef, ProductBlockVariant, TocItem } from "@/lib/content/render";
import type { TicketCardData } from "@/lib/tickets/queries";
import { readingMinutes, toHref } from "@/lib/utils";
import { HUBLESS_CATEGORIES } from "@/lib/site";
import type { Crumb } from "@/components/navigation/Breadcrumbs";
import { QuickFacts, type Fact } from "@/components/article/QuickFacts";
import { InThisGuide, type TopTicket } from "@/components/article/InThisGuide";
import { FAQ, type FaqItem } from "@/components/article/FAQ";
import { Sources, type SourceItem } from "@/components/article/Sources";
import { AuthorBox } from "@/components/article/AuthorBox";
import { LastUpdated } from "@/components/article/LastUpdated";
import { RelatedArticles } from "@/components/article/RelatedArticles";
import { BookingBar } from "@/components/article/ArticleBooking";
import { GygWidget } from "@/components/article/GygWidget";
import { AffiliateCTA, AffiliateNote } from "@/components/affiliate/AffiliateCTA";
import { AdSlot } from "@/components/content/AdSlot";
import { ProductBlock } from "@/components/tickets/ProductBlock";
import { TicketArt, sceneFor } from "@/components/tickets/TicketArt";

export type ArticleViewProps = {
  title: string;
  summary: string | null;
  excerpt: string;
  html: string;
  /** Body split at product placeholders; html segments are trusted, sanitized markup. */
  segments: ({ kind: "html"; html: string } | { kind: "products"; variant: ProductBlockVariant; products: TicketCardData[]; labels?: string[]; gyg?: GygWidgetRef })[];
  path: string;
  /** The product this article is the guide for (bottom booking bar). */
  ownProduct: TicketCardData | null;
  /** Featured products for articles that have none of their own (same top picks + booking bar on every article). */
  suggested: TicketCardData[];
  /** Closing "ready to book" box. */
  finalProduct: TicketCardData | null;
  toc: TocItem[];
  showToc: boolean;
  category: { name: string; navLabel: string | null; slug: string };
  crumbs: Crumb[];
  author: { name: string; slug: string; role: string | null; bio: string | null; photoUrl: string | null } | null;
  publishedAt: Date | null;
  updatedAt: Date | null;
  image: { url: string; alt: string; caption: string | null; credit: string | null; width: number | null; height: number | null } | null;
  facts: Fact[];
  faqs: FaqItem[];
  sources: SourceItem[];
  cta: { key: string; title: string; text?: string; label: string } | null;
  hasAffiliateLinks: boolean;
  related: ArticleCardData[];
  popular: { title: string; path: string }[];
  prev: { title: string; path: string } | null;
  next: { title: string; path: string } | null;
  tags: { name: string }[];
  preview?: boolean;
};

/** Products the guide recommends: its own product first, then those placed in the body (no duplicates). */
function pickProducts(p: ArticleViewProps, max: number) {
  const seen = new Set<string>();
  const out: TicketCardData[] = [];
  const add = (x: TicketCardData | null | undefined) => {
    if (x && x.bookable && !seen.has(x.slug)) {
      seen.add(x.slug);
      out.push(x);
    }
  };
  add(p.ownProduct);
  for (const s of p.segments) if (s.kind === "products" && s.variant !== "table") s.products.forEach(add);
  if (!out.length) p.suggested.forEach(add);
  return out.slice(0, max);
}

export function ArticleView(p: ArticleViewProps) {
  const catLabel = p.category.navLabel || p.category.name;
  const minutes = readingMinutes(p.html);
  // The article's first Products block is the doc's "Top Tickets" box (editable in the admin): its products,
  // with the doc's own wording, go in the guide box at that exact spot. Articles without one get the box above the body.
  const placedBlock = p.segments.find((s) => s.kind === "products" && s.variant === "grid");
  const placedTickets: TopTicket[] =
    placedBlock?.kind === "products"
      ? placedBlock.products.map((product, i) => ({ product, label: placedBlock.labels?.[i] || product.title })).filter((t) => t.product.bookable)
      : [];
  const picks = placedTickets.length ? placedTickets.map((t) => t.product) : pickProducts(p, 5);
  // Body in the doc's order: text, the guide box, GetYourGuide widgets and tables where the doc has them.
  // Other product-card blocks are not repeated; neighbouring text is merged back together.
  type BodyPart = ArticleViewProps["segments"][number] | { kind: "guide" };
  const body: BodyPart[] = [];
  let guidePlaced = false;
  for (const s of p.segments) {
    if (s.kind === "products" && s.variant === "grid" && !guidePlaced && placedTickets.length) {
      body.push({ kind: "guide" });
      guidePlaced = true;
      continue;
    }
    if (s.kind === "products" && s.variant !== "table" && !(s.variant === "widget" && s.gyg)) continue;
    const last = body[body.length - 1];
    if (s.kind === "html" && last?.kind === "html") body[body.length - 1] = { kind: "html", html: last.html + s.html };
    else body.push(s);
  }
  const hasRelated = p.related.length > 0;
  const booking = p.ownProduct?.bookable ? p.ownProduct : picks[0] ?? null;
  const slug = p.path.split("/").pop() || p.path;
  const scene = sceneFor(p.ownProduct?.slug ?? slug, p.ownProduct?.categories ?? (p.category.slug === "pompeii-tickets" ? ["ENTRY_TICKET"] : []));
  const showContents = p.showToc && p.toc.filter((t) => t.level === 2).length >= 3;

  return (
    <>
      {p.preview && (
        <p className="bg-ochre px-4 py-2 text-center text-sm font-semibold text-ink">Preview — this is how the article will look. It may not be public yet.</p>
      )}
      <article className="pb-4" data-booking-section={p.category.slug}>
        {/* No breadcrumb trail on articles: the category link above the title leads back to the section. */}
        <div className="container-site pt-8 sm:pt-10 lg:pt-12">
          {/* Single centred column: nothing beside the article. */}
          <div className="mx-auto min-w-0 max-w-[52rem]">
            <header>
              <p className="eyebrow inline-flex items-center gap-2">
                <span className="h-px w-6 bg-pompeian" aria-hidden="true" />
                {HUBLESS_CATEGORIES[p.category.slug] ? catLabel : <Link href={toHref(p.category.slug)} className="hover:underline">{catLabel}</Link>}
              </p>
              <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.1] tracking-tight sm:text-[2.9rem] lg:text-[3.1rem]">{p.title}</h1>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-3 text-sm text-ink-muted">
                {/* The writer is introduced in the author box at the end of the article. */}
                <LastUpdated published={p.publishedAt} updated={p.updatedAt} />
                <span aria-hidden="true">·</span>
                <span>{minutes} min read</span>
              </div>
            </header>

            <figure className="mt-7">
              {p.image ? (
                <>
                  <Photo
                    src={p.image.url}
                    alt={p.image.alt}
                    width={p.image.width}
                    height={p.image.height}
                    priority
                    sizes={PHOTO_SIZES.hero}
                    className="aspect-[16/9] h-auto w-full rounded-[6px] bg-parchment object-cover"
                  />
                  {(p.image.caption || p.image.credit) && (
                    <figcaption className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm text-ink-muted">
                      {p.image.caption && <span>{p.image.caption}</span>}
                      {p.image.credit && <span className="text-[0.75rem] text-ink-muted/80">{p.image.credit}</span>}
                    </figcaption>
                  )}
                </>
              ) : (
                <div className="aspect-[16/7] w-full overflow-hidden rounded-[6px] bg-parchment">
                  <TicketArt scene={scene} />
                </div>
              )}
            </figure>

            {p.summary && (
              <section aria-label="Quick answer" className="mt-8 rounded-[6px] bg-ink px-5 py-5 text-ivory sm:px-7 sm:py-6">
                <p className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.16em] text-ochre">
                  <span className="h-1.5 w-1.5 rounded-full bg-ochre" aria-hidden="true" />
                  Quick answer
                </p>
                <p className="mt-2.5 text-[1.08rem] leading-relaxed text-ivory/90">{p.summary}</p>
              </section>
            )}

            {p.facts.length > 0 && <QuickFacts facts={p.facts} variant="grid" title="At a glance" className="mt-6" />}

            {p.hasAffiliateLinks && (
              <div className="mt-6">
                <AffiliateNote />
              </div>
            )}

            {!guidePlaced && (
              <InThisGuide
                items={showContents ? p.toc : []}
                hasFaq={p.faqs.length > 0}
                hasRelated={hasRelated}
                tickets={picks.map((product) => ({ product, label: product.title }))}
                className="mt-6"
              />
            )}

            <div className="mt-10">
              {body.map((s, i) =>
                s.kind === "html" ? (
                  <div key={i} className="article-body" dangerouslySetInnerHTML={{ __html: s.html }} />
                ) : s.kind === "guide" ? (
                  <InThisGuide key={i} items={showContents ? p.toc : []} hasFaq={p.faqs.length > 0} hasRelated={hasRelated} tickets={placedTickets} className="my-8" />
                ) : s.variant === "widget" && s.gyg ? (
                  <GygWidget key={i} tour={s.gyg.tour} cmp={s.gyg.cmp} />
                ) : (
                  <ProductBlock key={i} products={s.products} variant={s.variant} currentPath={p.path} />
                ),
              )}
            </div>

            <AdSlot name="article-end" />

            {p.cta && <AffiliateCTA className="mt-12" linkKey={p.cta.key} title={p.cta.title} text={p.cta.text} label={p.cta.label} />}

            <FAQ items={p.faqs} title="Frequently Asked Questions" />


            <Sources items={p.sources} />

            {p.tags.length > 0 && (
              <p className="mt-10 flex flex-wrap gap-2 text-sm">
                <span className="sr-only">Topics:</span>
                {p.tags.map((t) => (
                  <span key={t.name} className="rounded-full border border-line px-3 py-1 text-ink-muted">{t.name}</span>
                ))}
              </p>
            )}


          </div>
        </div>
      </article>

      <div className="mt-16">
        <RelatedArticles items={p.related} title="Related Guides" />
        {p.author && (
          <div className="container-site">
            <div className="mx-auto max-w-[52rem]">
              <AuthorBox author={p.author} />
            </div>
          </div>
        )}
      </div>

      {booking && <BookingBar product={booking} />}
    </>
  );
}
