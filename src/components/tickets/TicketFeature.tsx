import Link from "next/link";
import type { TicketCardData } from "@/lib/tickets/queries";
import { cn, toHref } from "@/lib/utils";
import { CheckIcon } from "@/components/tickets/icons";
import { Badge, BookButton, MetaChips, PartnerLine, Price, Rating, TicketMedia, Verified, categoryLabel } from "@/components/tickets/parts";

/** Wide booking box used inside guides and as the closing "ready to book" block. */
export function TicketFeature({ product: p, currentPath, eyebrow, className, headingLevel = "h3" }: { product: TicketCardData; currentPath?: string; eyebrow?: string; className?: string; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const internal = p.articlePath && p.articlePath !== currentPath ? toHref(p.articlePath) : null;
  return (
    <article className={cn("group not-prose overflow-hidden rounded-[6px] border border-line border-t-[3px] border-t-pompeian bg-paper shadow-[0_1px_2px_rgba(29,25,21,0.05)] sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", className)}>
      <div className="relative">
        <TicketMedia p={p} sizes="(min-width: 640px) 300px, 100vw" className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[15rem]" />
        <Badge badge={p.badge} className="absolute left-3 top-3" />
      </div>
      <div className="flex flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="eyebrow !text-[0.68rem]">{eyebrow || categoryLabel(p)}</p>
          <Rating p={p} />
        </div>
        <H className="mt-1.5 font-serif text-[1.35rem] font-semibold leading-snug text-ink">{p.title}</H>
        <p className="mt-2 text-[0.97rem] leading-relaxed text-ink-soft">{p.shortDescription}</p>
        {p.inclusions.length > 0 && (
          <ul className="mt-3.5 grid gap-x-5 gap-y-1.5 text-[0.9rem] text-ink lg:grid-cols-2" aria-label="Included">
            {p.inclusions.slice(0, 6).map((item) => (
              <li key={item} className="flex gap-2">
                <CheckIcon className="mt-[0.2rem] shrink-0 text-olive" width={15} height={15} />
                {item}
              </li>
            ))}
          </ul>
        )}
        <MetaChips p={p} className="mt-4" max={4} />
        <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Price p={p} />
            <Verified p={p} className="mt-1.5" />
          </div>
          <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
            <BookButton p={p} />
            <PartnerLine p={p} className="justify-center sm:justify-end" />
          </div>
        </div>
        {internal && (
          <Link href={internal} className="mt-3 self-start text-[0.9rem] font-semibold text-pompeian hover:underline">
            More info &amp; details<span className="sr-only">: {p.title}</span> →
          </Link>
        )}
      </div>
    </article>
  );
}
