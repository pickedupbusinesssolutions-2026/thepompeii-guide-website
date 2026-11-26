import type { Metadata } from "next";
import Link from "next/link";
import { searchArticles } from "@/lib/content/queries";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Pagination } from "@/components/ui/Pagination";

// Search results are never indexed (thin, near-duplicate pages); links on them are still followed.
export const metadata: Metadata = {
  title: "Search the guide",
  description: "Search The Pompeii Guide for tickets, tours, sights and travel advice.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/search/" },
};

const SUGGESTIONS = ["tickets", "opening hours", "from Naples", "Vesuvius", "with kids", "Villa of the Mysteries"];

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 100).trim();
  const page = Math.max(1, Math.min(50, Number(sp.page) || 1));
  const { items, total, pages } = q ? await searchArticles(q, page) : { items: [], total: 0, pages: 1 };

  return (
    <div className="container-site py-8">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Search", href: "/search/" }]} />
      <h1 className="mt-8 text-4xl font-semibold sm:text-5xl">{q ? <>Results for “{q}”</> : "Search the guide"}</h1>

      <form action="/search/" method="get" role="search" className="mt-6 flex max-w-2xl gap-2">
        <label htmlFor="q" className="sr-only">Search</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="e.g. skip-the-line tickets, Herculaneum, opening hours"
          className="min-h-12 flex-1 rounded-[3px] border border-line bg-paper px-4 text-base focus:border-ink focus:outline-none"
          autoComplete="off"
          maxLength={100}
        />
        <button type="submit" className="btn-primary min-h-12">Search</button>
      </form>

      {q ? (
        <p className="mt-4 text-sm text-ink-muted" role="status">
          {total === 0 ? "No guides matched your search." : `${total} guide${total === 1 ? "" : "s"} found${pages > 1 ? ` · page ${page} of ${pages}` : ""}`}
        </p>
      ) : null}

      {items.length > 0 ? (
        <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <ArticleCard key={a.id} article={a} headingLevel="h2" showDate />
          ))}
        </div>
      ) : (
        <div className="mt-10 max-w-2xl border border-line bg-paper p-6">
          <p className="font-semibold">{q ? "Try a different word, or start from one of these:" : "Popular searches"}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <Link href={`/search/?q=${encodeURIComponent(s)}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm hover:border-ink">{s}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            Or browse by section: <Link href="/pompeii-tickets/" className="link">Tickets</Link>, <Link href="/plan-your-visit/" className="link">Plan your visit</Link>,{" "}
            <Link href="/what-to-see/" className="link">What to see</Link>, <Link href="/travel-guide/" className="link">Travel guide</Link>.
          </p>
        </div>
      )}

      <Pagination page={page} pages={pages} hrefFor={(n) => `/search/?q=${encodeURIComponent(q)}${n > 1 ? `&page=${n}` : ""}`} />
    </div>
  );
}
