import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import { toHref } from "@/lib/utils";
import { ArticleCard } from "@/components/article/ArticleCard";

export function RelatedArticles({ items, title = "Related guides" }: { items: ArticleCardData[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="related" className="border-t border-line bg-parchment/60 py-14">
      <div className="container-site">
        <h2 id="related" className="text-[1.75rem] font-semibold">{title}</h2>
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Text list of editor-picked popular guides (sidebar / footer of articles). */
export function PopularArticles({ items, title = "Popular guides" }: { items: { title: string; path: string }[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="popular">
      <h2 id="popular" className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">{title}</h2>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {items.map((a, i) => (
          <li key={a.path} className="flex gap-3 py-3">
            <span className="font-serif text-xl font-semibold leading-none text-pompeian/70" aria-hidden="true">{i + 1}</span>
            <Link href={toHref(a.path)} className="text-[0.95rem] font-semibold leading-snug hover:text-pompeian hover:underline">{a.title}</Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PrevNext({ prev, next }: { prev: { title: string; path: string } | null; next: { title: string; path: string } | null }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="More in this section" className="mt-12 grid gap-4 sm:grid-cols-2">
      {prev ? (
        <Link href={toHref(prev.path)} rel="prev" className="group border border-line p-4 hover:border-ink">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">← Previous guide</span>
          <span className="mt-1 block font-serif font-semibold leading-snug group-hover:text-pompeian">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={toHref(next.path)} rel="next" className="group border border-line p-4 text-right hover:border-ink">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink-muted">Next guide →</span>
          <span className="mt-1 block font-serif font-semibold leading-snug group-hover:text-pompeian">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
