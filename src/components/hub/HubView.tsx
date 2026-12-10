import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import type { Hub } from "@/lib/content/hubs";
import type { TicketCardData } from "@/lib/tickets/queries";
import { toHref } from "@/lib/utils";
import { Breadcrumbs, type Crumb } from "@/components/navigation/Breadcrumbs";
import { ArticleCard } from "@/components/article/ArticleCard";
import { FAQ } from "@/components/article/FAQ";
import { TicketExplorer } from "@/components/tickets/TicketExplorer";
import { AffiliateNote } from "@/components/tickets/AffiliateNote";
import { Photo } from "@/components/ui/Photo";
import { Cover } from "@/components/ui/Cover";
import { BookingBand, FactGrid, GuideGroup, HubBlockView, RelatedHubs } from "@/components/hub/HubBlocks";

/**
 * Section page (first page) with editorial content: quick facts, grouped guides with our own descriptions,
 * practical blocks, FAQs and links to the other sections. Every guide in the section is still listed at the end.
 */
export function HubView({
  hub,
  category,
  crumbs,
  grouped,
  others,
  total,
  pages,
  products = [],
  showAllProducts = false,
  booking,
}: {
  hub: Hub;
  category: { name: string; navLabel: string | null; slug: string; imageUrl: string | null; imageAlt: string | null };
  crumbs: Crumb[];
  grouped: Map<string, ArticleCardData>;
  /** Guides in this section that are not in any group (and the rest of page 1). */
  others: ArticleCardData[];
  total: number;
  pages: number;
  products?: TicketCardData[];
  showAllProducts?: boolean;
  booking: { primary: { label: string; href: string }; secondary?: { label: string; href: string } };
}) {
  const label = category.navLabel || category.name;
  const base = toHref(category.slug);
  const photo = category.imageUrl ? { src: category.imageUrl, alt: category.imageAlt || hub.h1 } : hub.image;
  const jump = hub.groups.filter((g) => g.guides.some((x) => grouped.has(x.path)));

  return (
    <>
      <header className="border-b border-line bg-parchment/70">
        <div className="container-site pb-10 pt-6 sm:pt-8">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
            <div>
              <p className="inline-block rounded-[3px] bg-pompeian px-3 py-1 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ivory">{label}</p>
              <h1 className="mt-4 text-[2.2rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.2rem]">{hub.h1}</h1>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.12rem]">{hub.lead}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {jump[0] && (
                  <a href={`#${jump[0].id}`} className="btn-primary">
                    Start exploring <span aria-hidden="true">→</span>
                  </a>
                )}
                {hub.faqs.length > 0 && (
                  <a href="#faq" className="btn-secondary">
                    Read FAQs
                  </a>
                )}
              </div>
            </div>
            {/* Section photo (Admin → Categories → Category image URL); the section's drawing until one is set. */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-parchment shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)]">
              {photo ? (
                <Photo src={photo.src} alt={photo.alt} sizes="(min-width: 1024px) 560px, calc(100vw - 2rem)" priority fill className="object-cover" />
              ) : (
                <Cover category={category.slug} label={label} size="lg" className="h-full w-full" />
              )}
            </div>
          </div>
          <FactGrid facts={hub.facts} className="mt-9" />
          {jump.length > 1 && (
            <nav aria-label="In this section" className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-[0.9rem]">
              <span className="mr-1 font-semibold text-ink-muted">Jump to:</span>
              {jump.map((g) => (
                <a key={g.id} href={`#${g.id}`} className="rounded-full border border-line bg-paper px-3 py-1 font-semibold text-ink-soft hover:border-pompeian hover:text-pompeian">
                  {g.title}
                </a>
              ))}
              {hub.faqs.length > 0 && (
                <a href="#faq" className="rounded-full border border-line bg-paper px-3 py-1 font-semibold text-ink-soft hover:border-pompeian hover:text-pompeian">
                  FAQs
                </a>
              )}
            </nav>
          )}
        </div>
      </header>

      <div className="container-site space-y-16 py-14 sm:space-y-20">
        {products.length > 0 && (
          <section aria-labelledby="hub-products">
            <div className="mb-7 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <h2 id="hub-products" className="text-[1.6rem] font-semibold leading-tight sm:text-[1.9rem]">{showAllProducts ? "Compare Pompeii tours and tickets" : "Top Pompeii tickets & tours"}</h2>
                <p className="mt-2 text-ink-soft">Filter by the kind of visit you want. Every option includes Pompeii entry, and most can be cancelled free up to 24 hours before.</p>
              </div>
              <Link href="/tickets-and-tours/" className="shrink-0 text-sm font-semibold text-pompeian hover:underline">Compare all side by side →</Link>
            </div>
            <TicketExplorer products={products} showEverything={showAllProducts} />
            <AffiliateNote className="mt-6 max-w-3xl" />
          </section>
        )}

        {hub.blocksBefore?.map((b) => <HubBlockView key={b.id} block={b} />)}

        {hub.groups.map((g) => (
          <GuideGroup key={g.id} group={g} articles={grouped} />
        ))}

        {hub.blocks.map((b) => (
          <HubBlockView key={b.id} block={b} />
        ))}

        <BookingBand
          title="Ready to book your Pompeii visit?"
          text="Booking ahead secures your time slot — entry is capped each day and summer slots sell out. The options we list can be cancelled free up to 24 hours before."
          primary={booking.primary}
          secondary={booking.secondary}
        />

        {hub.faqs.length > 0 && (
          <div className="max-w-3xl [&>section]:mt-0">
            <FAQ items={hub.faqs} title={hub.faqTitle} collapsible />
          </div>
        )}

        {others.length > 0 && (
          <section aria-labelledby="guides-list">
            <h2 id="guides-list" className="border-b border-line pb-4 text-[1.6rem] font-semibold sm:text-[1.9rem]">
              More guides in {label}
              <span className="ml-2 align-middle font-sans text-sm font-semibold text-ink-muted">({total})</span>
            </h2>
            <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((a) => (
                <ArticleCard key={a.id} article={a} showDate />
              ))}
            </div>
            {pages > 1 && (
              <p className="mt-10 text-center">
                <Link href={`${base}page/2/`} className="btn-secondary">
                  More guides in {label}
                </Link>
              </p>
            )}
          </section>
        )}

        <RelatedHubs items={hub.related} />
      </div>
    </>
  );
}
