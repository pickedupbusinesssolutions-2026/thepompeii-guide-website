import Link from "next/link";
import type { ReactNode } from "react";
import type { TicketCardData } from "@/lib/tickets/queries";
import { formatPrice, productGoHref, shortCancellation } from "@/lib/tickets/meta";
import { cn, formatDate, toHref } from "@/lib/utils";
import { categoryLabel } from "@/components/tickets/parts";

type Col = { key: string; label: string; get: (p: TicketCardData) => ReactNode | null | undefined };

const price = (p: TicketCardData) =>
  p.priceFrom == null ? null : (
    <span className="whitespace-nowrap">
      <span className="font-serif text-[1.05rem] font-semibold text-ink">{formatPrice(p.priceFrom, p.currency || "EUR")}</span>
      {p.priceUnit && <span className="text-ink-muted"> / {p.priceUnit}</span>}
    </span>
  );

/** Only the columns at least one product has data for are shown, so no cell has to be made up. */
const COLUMNS: Col[] = [
  { key: "type", label: "Type", get: (p) => categoryLabel(p) },
  { key: "duration", label: "Duration", get: (p) => p.duration },
  { key: "guide", label: "Guide", get: (p) => p.guide },
  { key: "group", label: "Group size", get: (p) => p.groupSize },
  { key: "entry", label: "Entry", get: (p) => p.entryType },
  { key: "cancel", label: "Cancellation", get: (p) => shortCancellation(p.cancellation) },
  { key: "best", label: "Best for", get: (p) => p.bestFor },
  { key: "price", label: "Price from", get: price },
];

/** Columns for narrow placements (inside an article column). */
export const COMPACT_COLUMNS = ["type", "duration", "best", "price"];

export function TicketComparisonTable({ products, caption = "Compare Pompeii tickets and tours", currentPath, columns, className }: { products: TicketCardData[]; caption?: string; currentPath?: string; columns?: string[]; className?: string }) {
  if (!products.length) return null;
  const cols = COLUMNS.filter((c) => (!columns || columns.includes(c.key)) && products.some((p) => c.get(p) != null && c.get(p) !== ""));
  const checked = products.map((p) => p.lastVerifiedAt).filter((d): d is Date => !!d).sort((a, b) => b.getTime() - a.getTime())[0];

  const name = (p: TicketCardData) => {
    const href = p.articlePath && p.articlePath !== currentPath ? toHref(p.articlePath) : null;
    return href ? (
      <Link href={href} className="font-serif text-[1.02rem] font-semibold leading-snug text-ink underline decoration-line underline-offset-4 hover:text-pompeian hover:decoration-pompeian">
        {p.title}
      </Link>
    ) : (
      <span className="font-serif text-[1.02rem] font-semibold leading-snug text-ink">{p.title}</span>
    );
  };

  const book = (p: TicketCardData, full = false) =>
    p.bookable ? (
      <a
        href={productGoHref(p.slug)}
        rel="sponsored nofollow noopener"
        target="_blank"
        className={cn("inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-[4px] bg-pompeian px-4 text-[0.88rem] font-semibold text-white transition-colors hover:bg-pompeian-dark", full && "w-full")}
      >
        {p.ctaLabel || "Check availability"} →<span className="sr-only"> for {p.title} (opens in a new tab)</span>
      </a>
    ) : null;

  return (
    <div className={cn("not-prose", className)}>
      {/* Desktop / tablet: real table */}
      <div className={cn("hidden overflow-x-auto rounded-[6px] border border-line bg-paper", columns ? "xl:block" : "md:block")}>
        <table className="w-full border-collapse text-left text-[0.92rem] leading-snug">
          <caption className="border-b border-line px-5 py-3.5 text-left font-sans text-[0.95rem] font-bold text-ink">{caption}</caption>
          <thead>
            <tr className="bg-parchment text-[0.72rem] font-bold uppercase tracking-[0.08em] text-ink-soft">
              <th scope="col" className="px-5 py-3">Experience</th>
              {cols.map((c) => (
                <th key={c.key} scope="col" className="px-4 py-3">{c.label}</th>
              ))}
              <th scope="col" className="px-5 py-3"><span className="sr-only">Book</span></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-line align-top transition-colors hover:bg-ivory/70">
                <th scope="row" className="min-w-[12rem] px-5 py-4 font-normal">{name(p)}</th>
                {cols.map((c) => (
                  <td key={c.key} className="px-4 py-4 text-ink-soft">{c.get(p) ?? <span className="text-ink-muted">—</span>}</td>
                ))}
                <td className="px-5 py-4 text-right">{book(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards with the same data */}
      <div className={columns ? "xl:hidden" : "md:hidden"}>
        <p className="mb-3 font-sans text-[0.95rem] font-bold text-ink">{caption}</p>
        <ul className="space-y-3">
          {products.map((p) => (
            <li key={p.id} className="rounded-[6px] border border-line bg-paper p-4">
              {name(p)}
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[0.9rem]">
                {cols.map((c) => {
                  const v = c.get(p);
                  if (v == null || v === "") return null;
                  return (
                    <div key={c.key} className="contents">
                      <dt className="text-ink-muted">{c.label}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  );
                })}
              </dl>
              {p.bookable && <div className="mt-4">{book(p, true)}</div>}
            </li>
          ))}
        </ul>
      </div>

      {checked && <p className="mt-2.5 text-[0.75rem] text-ink-muted">Prices are “from” prices checked on {formatDate(checked)} and can change. Confirm the final price on the booking page.</p>}
    </div>
  );
}
