import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Crawlable numbered pagination with real <a> links.
 * `hrefFor(n)` builds the URL of page n (page 1 must be the base URL, never /page/1/).
 */
export function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (n: number) => string }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2);
  const cls = "flex h-11 min-w-11 items-center justify-center rounded-[2px] border px-3 text-sm font-semibold";

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} rel="prev" className={cn(cls, "border-line hover:border-ink")}>← Previous</Link>
      )}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - nums[i - 1] > 1 && <span className="text-ink-muted" aria-hidden="true">…</span>}
          {n === page ? (
            <span aria-current="page" className={cn(cls, "border-ink bg-ink text-ivory")}>{n}</span>
          ) : (
            <Link href={hrefFor(n)} className={cn(cls, "border-line hover:border-ink")} aria-label={`Page ${n}`}>{n}</Link>
          )}
        </span>
      ))}
      {page < pages && (
        <Link href={hrefFor(page + 1)} rel="next" className={cn(cls, "border-line hover:border-ink")}>Next →</Link>
      )}
    </nav>
  );
}
