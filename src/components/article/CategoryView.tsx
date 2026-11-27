import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import { toHref } from "@/lib/utils";
import { Breadcrumbs, type Crumb } from "@/components/navigation/Breadcrumbs";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Pagination } from "@/components/ui/Pagination";
import { AffiliateCTA } from "@/components/affiliate/AffiliateCTA";
import type { TicketCardData } from "@/lib/tickets/queries";
import { TicketExplorer } from "@/components/tickets/TicketExplorer";
import { AffiliateNote } from "@/components/tickets/AffiliateNote";

export function CategoryView({
  category,
  introHtml,
  items,
  page,
  pages,
  total,
  crumbs,
  cta,
  products = [],
  showAllProducts = false,
}: {
  category: { name: string; slug: string; description: string | null };
  introHtml: string;
  items: ArticleCardData[];
  page: number;
  pages: number;
  total: number;
  crumbs: Crumb[];
  cta: { key: string; title: string; text: string; label: string } | null;
  products?: TicketCardData[];
  showAllProducts?: boolean;
}) {
  const base = toHref(category.slug);
  return (
    <>
      <header className="border-b border-line bg-parchment/70">
        <div className="container-site pb-12 pt-6 sm:pt-8">
          <Breadcrumbs items={crumbs} />
          <div className="mt-10 max-w-3xl">
            <p className="eyebrow">Guide section</p>
            <h1 className="mt-3 text-[2.3rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              {category.name}
              {page > 1 && <span className="block pt-2 font-sans text-base font-semibold tracking-normal text-ink-muted">Page {page} of {pages}</span>}
            </h1>
            {category.description && <p className="mt-5 text-[1.15rem] leading-relaxed text-ink-soft sm:text-xl">{category.description}</p>}
          </div>
        </div>
      </header>

      <div className="container-site py-12">
        {page === 1 && introHtml && (
          <div className="mb-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="article-body max-w-prose" dangerouslySetInnerHTML={{ __html: introHtml }} />
            {cta && (
              <div className="lg:pt-2">
                <AffiliateCTA linkKey={cta.key} title={cta.title} text={cta.text} label={cta.label} className="lg:sticky lg:top-28" />
              </div>
            )}
          </div>
        )}

        {page === 1 && products.length > 0 && (
          <section aria-labelledby="hub-products" className="mb-16">
            <div className="mb-7 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <h2 id="hub-products" className="text-2xl font-semibold sm:text-3xl">{showAllProducts ? "Compare Pompeii tours" : "Top Pompeii tickets & tours"}</h2>
                <p className="mt-2 text-ink-soft">Filter by the kind of visit you want. Every option includes Pompeii entry.</p>
              </div>
              <Link href="/tickets-and-tours/" className="shrink-0 text-sm font-semibold text-pompeian hover:underline">Compare all side by side →</Link>
            </div>
            <TicketExplorer products={products} showEverything={showAllProducts} />
            <AffiliateNote className="mt-6 max-w-3xl" />
          </section>
        )}

        <section aria-labelledby="guides-list">
          <h2 id="guides-list" className="border-b border-line pb-4 text-2xl font-semibold sm:text-3xl">
            {page === 1 ? `All ${category.name.toLowerCase()} guides` : `More ${category.name.toLowerCase()} guides`}
            <span className="ml-2 align-middle font-sans text-sm font-semibold text-ink-muted">({total})</span>
          </h2>
          {items.length ? (
            <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a, i) => (
                <ArticleCard key={a.id} article={a} priority={i < 3 && !introHtml} showDate />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-ink-soft">New guides for this section are on their way.</p>
          )}
          <Pagination page={page} pages={pages} hrefFor={(n) => (n === 1 ? base : `${base}page/${n}/`)} />
        </section>
      </div>
    </>
  );
}
