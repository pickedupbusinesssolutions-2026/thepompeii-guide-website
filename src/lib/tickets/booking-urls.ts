import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { isSafeAffiliateUrl } from "@/lib/tickets/meta";
import type { NavItem } from "@/lib/site";

/** Product slug → its partner booking page, for published products with a valid https URL. */
export type BookingUrls = Map<string, string>;

export const getBookingUrls = cache(async (): Promise<BookingUrls> => {
  const rows = await db.ticketProduct.findMany({ where: { published: true }, select: { slug: true, affiliateUrl: true } });
  const urls: BookingUrls = new Map();
  for (const r of rows) if (isSafeAffiliateUrl(r.affiliateUrl)) urls.set(r.slug, r.affiliateUrl);
  return urls;
});

/**
 * /book/<slug>/ (or the older /go/p/<slug>/) → the partner page itself, so the visitor sees where the button goes.
 * Clicks are counted in the background (components/analytics/BookingClicks.tsx). Unknown or unbookable: unchanged.
 */
export function directBooking(href: string, urls: BookingUrls) {
  const slug = /^\/(?:book|go\/p)\/([a-z0-9-]+)\/$/.exec(href)?.[1];
  return (slug && urls.get(slug)) || href;
}

export function withDirectBooking(items: NavItem[], urls: BookingUrls): NavItem[] {
  return items.map((i) => ({ ...i, children: i.children?.map((c) => (c.bookHref ? { ...c, bookHref: directBooking(c.bookHref, urls) } : c)) }));
}
