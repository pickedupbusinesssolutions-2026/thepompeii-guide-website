import Link from "next/link";
import type { TicketCardData } from "@/lib/tickets/queries";
import { cn, toHref } from "@/lib/utils";
import { CheckIcon } from "@/components/tickets/icons";
import { Badge, BookButton, MetaChips, PartnerLine, Price, Rating, TicketMedia, Verified, categoryLabel } from "@/components/tickets/parts";

type Props = {
  product: TicketCardData;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
  /** Narrower card for two-up grids inside an article column. */
  compact?: boolean;
  /** Hide the "More info" link when the card sits on its own guide page. */
  currentPath?: string;
  className?: string;
};

/**
 * Ticket / tour product card. The whole card opens the internal guide; the booking button
 * (z-10, above the stretched link) goes out through /go/<slug>/ as a sponsored link.
 */
export function TicketProductCard({ product: p, headingLevel = "h3", priority, compact, currentPath, className }: Props) {
  const H = headingLevel;
  const internal = p.articlePath && p.articlePath !== currentPath ? toHref(p.articlePath) : null;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[6px] border border-line bg-paper shadow-[0_1px_2px_rgba(29,25,21,0.05)] transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-sand hover:shadow-[0_14px_30px_-18px_rgba(29,25,21,0.45)] motion-reduce:transform-none motion-reduce:transition-none",
        className,
      )}
    >
      <div className="relative">
        <TicketMedia
          p={p}
          priority={priority}
          className="aspect-[16/10]"
          sizes={compact ? "(min-width: 640px) 340px, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
        />
        <Badge badge={p.badge} className="absolute left-3 top-3" />
      </div>

      <div className={cn("flex flex-1 flex-col", compact ? "p-4" : "p-5")}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="eyebrow !text-[0.68rem]">{categoryLabel(p)}</p>
          <Rating p={p} />
        </div>

        <H className={cn("mt-1.5 font-serif font-semibold leading-snug text-ink", compact ? "text-[1.12rem]" : "text-[1.25rem]")}>
          {internal ? (
            <Link href={internal} className="after:absolute after:inset-0 after:z-0 focus-visible:outline-none group-hover:text-pompeian [&:focus-visible]:after:outline [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-offset-[-2px] [&:focus-visible]:after:outline-pompeian">
              {p.title}
            </Link>
          ) : (
            p.title
          )}
        </H>

        <p className={cn("mt-2 text-[0.95rem] leading-relaxed text-ink-soft", compact ? "line-clamp-2" : "line-clamp-3")}>{p.shortDescription}</p>

        {p.inclusions.length > 0 && (
          <ul className="mt-3.5 space-y-1.5 text-[0.9rem] text-ink" aria-label="Included">
            {p.inclusions.slice(0, compact ? 2 : 3).map((item) => (
              <li key={item} className="flex gap-2">
                <CheckIcon className="mt-[0.2rem] shrink-0 text-olive" width={15} height={15} />
                <span className="line-clamp-1">{item}</span>
              </li>
            ))}
          </ul>
        )}

        <MetaChips p={p} className="mt-4" />

        <div className="mt-auto pt-5">
          <div className="border-t border-line pt-4">
            <div className="flex items-end justify-between gap-3">
              <Price p={p} size={compact ? "sm" : "md"} />
            </div>
            <Verified p={p} className="mt-1.5" />
            <div className="mt-4 flex flex-col gap-2.5">
              <BookButton p={p} className="w-full" size={compact ? "sm" : "md"} />
              {internal && (
                <Link href={internal} className="relative z-10 inline-flex min-h-10 items-center justify-center rounded-[4px] border border-line text-[0.9rem] font-semibold text-ink transition-colors hover:border-ink hover:bg-ivory">
                  More info &amp; details
                  <span className="sr-only">: {p.title}</span>
                </Link>
              )}
            </div>
            <PartnerLine p={p} className="mt-3 w-full justify-center" />
          </div>
        </div>
      </div>
    </article>
  );
}
