import type { TocItem } from "@/lib/content/render";
import type { TicketCardData } from "@/lib/tickets/queries";
import { PartnerLine } from "@/components/affiliate/PartnerLine";
import { cn } from "@/lib/utils";

export type TopTicket = { product: TicketCardData; label: string };

/**
 * The article's guide box, placed where the doc puts its "Top Tickets" box:
 * "In this guide" (the article's H2 sections, then FAQ and related guides) and the doc's Top Tickets links,
 * each going straight to that product's booking page.
 */
export function InThisGuide({
  items,
  hasFaq,
  hasRelated,
  tickets = [],
  className,
}: {
  items: TocItem[];
  hasFaq?: boolean;
  hasRelated?: boolean;
  tickets?: TopTicket[];
  className?: string;
}) {
  const h2s = items.filter((i) => i.level === 2);
  const list = [
    ...h2s,
    ...(hasFaq ? [{ id: "faq", text: "Frequently Asked Questions", level: 2 as const }] : []),
    ...(hasRelated ? [{ id: "related", text: "Related Guides", level: 2 as const }] : []),
  ];
  const showContents = h2s.length >= 3;
  if (!showContents && !tickets.length) return null;
  return (
    <aside className={cn("rounded-[6px] border border-line bg-paper px-5 py-5 sm:px-6", className)}>
      {showContents && (
        <nav aria-labelledby="in-this-guide">
          <p id="in-this-guide" className="font-sans text-[0.8rem] font-bold uppercase tracking-[0.14em] text-ink-soft">
            In this guide
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-[0.95rem] marker:font-semibold marker:text-pompeian">
            {list.map((it) => (
              <li key={it.id}>
                <a href={`#${it.id}`} className="text-ink-soft hover:text-pompeian hover:underline">{it.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {tickets.length > 0 && (
        <section aria-labelledby="top-tickets" className={cn(showContents && "mt-5 border-t border-line pt-4")}>
          <p id="top-tickets" className="font-sans text-[0.8rem] font-bold uppercase tracking-[0.14em] text-ink-soft">
            Top Tickets
          </p>
          <ul className="mt-2 space-y-1 text-[0.95rem]">
            {tickets.map(({ product, label }) => (
              <li key={product.slug}>
                <a href={product.bookHref} rel="sponsored nofollow noopener" target="_blank" className="font-semibold text-pompeian hover:underline">
                  → {label}
                  <span className="sr-only"> (opens the booking page in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <PartnerLine plural={tickets.length > 1} className="mt-3" />
        </section>
      )}
    </aside>
  );
}
