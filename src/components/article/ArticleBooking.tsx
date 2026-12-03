import Link from "next/link";
import type { TicketCardData } from "@/lib/tickets/queries";
import { cn, toHref } from "@/lib/utils";
import { CheckIcon } from "@/components/tickets/icons";
import { BookButton, Price } from "@/components/tickets/parts";
import { formatPrice, productGoHref } from "@/lib/tickets/meta";

/**
 * "Our top picks": a compact list of the products the article recommends, each with its booking link.
 * The list is the article's first Products block (Admin → article editor → Products block: product slugs, in order).
 */
export function TopPicks({ products, currentPath, className }: { products: TicketCardData[]; currentPath: string; className?: string }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="top-picks" className={cn("rounded-[6px] border border-line bg-paper px-4 py-3 sm:px-5", className)}>
      <h2 id="top-picks" className="flex items-center gap-1.5 font-sans text-[0.7rem] font-bold uppercase tracking-[0.16em] text-pompeian">
        <CheckIcon width={13} height={13} />
        Our top picks
      </h2>
      <ol className="mt-1.5 divide-y divide-line">
        {products.map((p, i) => {
          const guide = p.articlePath && p.articlePath !== currentPath ? toHref(p.articlePath) : null;
          return (
            <li key={p.id} className="flex items-center gap-3 py-2">
              <span className="w-4 shrink-0 text-sm font-semibold text-pompeian" aria-hidden="true">{i + 1}.</span>
              <p className="min-w-0 flex-1 text-[0.95rem] leading-snug">
                <span className="font-semibold text-ink">
                  {guide ? <Link href={guide} className="hover:text-pompeian hover:underline">{p.title}</Link> : p.title}
                </span>
                {p.priceFrom != null && (
                  <span className="block whitespace-nowrap text-[0.88rem] text-ink-muted sm:inline sm:text-[0.95rem]">
                    <span className="hidden sm:inline"> · </span>from {formatPrice(p.priceFrom, p.currency || "EUR")}
                  </span>
                )}
              </p>
              {p.bookable && (
                <a
                  href={productGoHref(p.slug)}
                  rel="sponsored nofollow noopener"
                  target="_blank"
                  className="shrink-0 whitespace-nowrap rounded-[4px] bg-pompeian px-3 py-1.5 text-[0.8rem] font-semibold text-white hover:bg-pompeian-dark"
                >
                  Check availability<span className="sr-only"> for {p.title} (opens in a new tab)</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Booking bar fixed to the bottom of the screen on every screen size. Only real product data. */
export function BookingBar({ product: p }: { product: TicketCardData }) {
  if (!p.bookable) return null;
  return (
    <>
      <div className="h-20 sm:h-24" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 py-2.5 shadow-[0_-4px_16px_rgba(29,25,21,0.08)] backdrop-blur sm:py-3">
        <div className="container-site flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[0.8rem] font-semibold text-ink sm:text-[0.95rem]">{p.title}</p>
            <div className="mt-0.5">
              <Price p={p} size="sm" className="[&>span:nth-child(2)]:!text-lg" />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/tickets-and-tours/" className="hidden min-h-10 items-center rounded-[4px] border border-pompeian/40 px-4 text-[0.88rem] font-semibold text-pompeian hover:border-pompeian hover:bg-pompeian-soft md:inline-flex">
              Compare all
            </Link>
            <BookButton p={p} size="sm" />
          </div>
        </div>
      </div>
    </>
  );
}
