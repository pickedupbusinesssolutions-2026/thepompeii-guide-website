import Link from "next/link";
import type { TicketCardData } from "@/lib/tickets/queries";
import { cn, toHref } from "@/lib/utils";
import { CheckIcon } from "@/components/tickets/icons";
import { BookButton, PartnerLine, Price, categoryLabel } from "@/components/tickets/parts";

/** "Our top picks" box near the top of an article: the products the guide recommends, ready to book. */
export function TopPicks({ products, currentPath, className }: { products: TicketCardData[]; currentPath: string; className?: string }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="top-picks" className={cn("rounded-[6px] border border-pompeian/25 bg-pompeian-soft/60 p-5 sm:p-6", className)}>
      <h2 id="top-picks" className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.16em] text-pompeian">
        <CheckIcon width={15} height={15} />
        Our top picks
      </h2>
      <ol className="mt-3 divide-y divide-pompeian/15">
        {products.map((p, i) => {
          const guide = p.articlePath && p.articlePath !== currentPath ? toHref(p.articlePath) : null;
          return (
            <li key={p.id} className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-pompeian font-serif text-sm font-semibold text-white" aria-hidden="true">{i + 1}</span>
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-muted">{categoryLabel(p)}</p>
                  <p className="font-serif text-[1.05rem] font-semibold leading-snug text-ink">
                    {guide ? <Link href={guide} className="hover:text-pompeian hover:underline">{p.title}</Link> : p.title}
                  </p>
                  <Price p={p} size="sm" className="mt-1 !text-base [&>span:nth-child(2)]:!text-lg" />
                </div>
              </div>
              <BookButton p={p} size="sm" className="ml-10 shrink-0 self-start sm:ml-4 sm:self-auto" />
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
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3">
              <Price p={p} size="sm" className="[&>span:nth-child(2)]:!text-lg" />
              <span className="hidden md:inline"><PartnerLine p={p} /></span>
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
