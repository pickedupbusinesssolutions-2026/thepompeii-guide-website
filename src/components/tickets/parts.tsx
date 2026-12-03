import Image from "next/image";
import type { TicketCardData } from "@/lib/tickets/queries";
import { BADGE_LABEL, CATEGORY_LABEL, formatPrice, productGoHref, shortCancellation, type TicketBadgeKey, type TicketCategoryKey } from "@/lib/tickets/meta";
import { cn, formatDate } from "@/lib/utils";
import { TicketArt, sceneFor } from "@/components/tickets/TicketArt";
import { ArrowIcon, ClockIcon, ExternalIcon, GroupIcon, PhoneIcon, RefundIcon, StarIcon } from "@/components/tickets/icons";

export const primaryCategory = (p: Pick<TicketCardData, "categories">) => (p.categories[0] as TicketCategoryKey | undefined) ?? null;

export function categoryLabel(p: Pick<TicketCardData, "categories">) {
  const c = primaryCategory(p);
  return c ? CATEGORY_LABEL[c].one : "Experience";
}

/** Product photo if the admin added one, otherwise the matching original illustration. */
export function TicketMedia({ p, sizes, priority, className }: { p: TicketCardData; sizes: string; priority?: boolean; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-parchment", className)}>
      {p.imageUrl ? (
        <Image src={p.imageUrl} alt={p.imageAlt || ""} fill sizes={sizes} priority={priority} unoptimized={p.imageUrl.startsWith("/uploads/")} className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      ) : (
        <TicketArt scene={sceneFor(p.slug, p.categories)} className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      )}
    </div>
  );
}

export function Badge({ badge, className }: { badge: TicketCardData["badge"]; className?: string }) {
  if (!badge) return null;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-[3px] bg-ink/90 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ivory shadow-sm backdrop-blur-[2px]", className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-ochre" aria-hidden="true" />
      {BADGE_LABEL[badge as TicketBadgeKey]}
    </span>
  );
}

/** Rating only when it comes from the booking provider — nothing is shown otherwise. */
export function Rating({ p, className }: { p: TicketCardData; className?: string }) {
  if (p.rating == null || p.rating <= 0) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <StarIcon className="text-ochre" />
      <span className="font-bold text-ink">{p.rating.toFixed(1)}</span>
      {p.reviewCount ? <span className="text-ink-muted">({new Intl.NumberFormat("en-GB").format(p.reviewCount)} reviews{p.ratingSource ? ` on ${p.ratingSource}` : ""})</span> : null}
    </span>
  );
}

export function Price({ p, size = "md", className }: { p: TicketCardData; size?: "sm" | "md" | "lg"; className?: string }) {
  if (p.priceFrom == null) {
    return <p className={cn("text-sm font-semibold text-ink-soft", className)}>Check current price</p>;
  }
  return (
    <p className={cn("leading-none", className)}>
      <span className="mr-1 text-[0.8rem] font-semibold text-ink-muted">From</span>
      <span className={cn("font-serif font-semibold tracking-tight text-ink", size === "lg" ? "text-[2.1rem]" : size === "sm" ? "text-xl" : "text-[1.75rem]")}>
        {formatPrice(p.priceFrom, p.currency || "EUR")}
      </span>
      {p.priceUnit && <span className="ml-1 text-[0.85rem] text-ink-muted">/ {p.priceUnit}</span>}
    </p>
  );
}

export function Verified({ p, className }: { p: TicketCardData; className?: string }) {
  if (!p.lastVerifiedAt || p.priceFrom == null) return null;
  return (
    <p className={cn("text-[0.72rem] text-ink-muted", className)}>
      Price checked {formatDate(p.lastVerifiedAt)} · may change
    </p>
  );
}

export function MetaChips({ p, className, max = 3 }: { p: TicketCardData; className?: string; max?: number }) {
  const chips = [
    p.duration && { icon: ClockIcon, text: p.duration },
    shortCancellation(p.cancellation) && { icon: RefundIcon, text: shortCancellation(p.cancellation)!, title: p.cancellation ?? undefined },
    p.mobileVoucher && { icon: PhoneIcon, text: "Mobile voucher" },
    p.groupSize && { icon: GroupIcon, text: p.groupSize },
  ].filter(Boolean) as { icon: typeof ClockIcon; text: string; title?: string }[];
  if (!chips.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-[0.83rem] text-ink-soft", className)}>
      {chips.slice(0, max).map((c) => (
        <li key={c.text} className="inline-flex items-center gap-1.5" title={c.title}>
          <c.icon className="shrink-0 text-sea" />
          {c.text}
        </li>
      ))}
    </ul>
  );
}

/** The booking button: always through /go/<slug>/ (click counted, rel="sponsored"), clearly labelled as leaving the site. */
export function BookButton({ p, className, size = "md" }: { p: TicketCardData; className?: string; size?: "sm" | "md" }) {
  if (!p.bookable) return null;
  const label = p.ctaLabel || "Check availability";
  return (
    <a
      href={productGoHref(p.slug)}
      rel="sponsored nofollow noopener"
      target="_blank"
      className={cn(
        "group/btn relative z-10 inline-flex items-center justify-center gap-2 rounded-[4px] bg-pompeian font-sans font-semibold text-white shadow-[0_1px_0_rgba(0,0,0,0.08)] transition-colors hover:bg-pompeian-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pompeian",
        size === "sm" ? "min-h-10 px-4 text-[0.88rem]" : "min-h-12 px-5 text-[0.97rem]",
        className,
      )}
    >
      {label}
      <ArrowIcon className="transition-transform group-hover/btn:translate-x-0.5" />
      <span className="sr-only"> for {p.title} on {p.provider || "the partner site"} (opens in a new tab)</span>
    </a>
  );
}

export function PartnerLine({ p, className }: { p: TicketCardData; className?: string }) {
  if (!p.bookable) return null;
  return (
    <p className={cn("inline-flex items-center gap-1 text-[0.72rem] text-ink-muted", className)}>
      <ExternalIcon width={12} height={12} />
      Book on {p.provider || "partner site"} · affiliate link
    </p>
  );
}
