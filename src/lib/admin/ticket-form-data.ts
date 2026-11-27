import "server-only";
import { db } from "@/lib/db";
import type { TicketProductValues } from "@/components/admin/TicketProductForm";

export const EMPTY_TICKET: TicketProductValues = {
  title: "", slug: "", subtitle: "", shortDescription: "", description: "", imageUrl: "", imageAlt: "",
  categories: [], badge: "", rating: "", reviewCount: "", ratingSource: "",
  priceFrom: "", currency: "EUR", priceUnit: "", priceNote: "",
  duration: "", cancellation: "", mobileVoucher: false, groupSize: "", entryType: "", guide: "", bestFor: "", languages: "",
  inclusions: "", provider: "", externalId: "", affiliateUrl: "", ctaLabel: "", articlePath: "",
  featured: false, displayOrder: "100", published: true, lastVerifiedAt: "",
};

export async function loadTicketValues(id: string): Promise<TicketProductValues | null> {
  const p = await db.ticketProduct.findUnique({ where: { id } });
  if (!p) return null;
  const s = (v: string | number | null | undefined) => (v == null ? "" : String(v));
  return {
    id: p.id,
    title: p.title, slug: p.slug, subtitle: s(p.subtitle), shortDescription: p.shortDescription, description: s(p.description),
    imageUrl: s(p.imageUrl), imageAlt: s(p.imageAlt),
    categories: p.categories, badge: s(p.badge),
    rating: s(p.rating), reviewCount: s(p.reviewCount), ratingSource: s(p.ratingSource),
    priceFrom: s(p.priceFrom), currency: p.currency || "EUR", priceUnit: s(p.priceUnit), priceNote: s(p.priceNote),
    duration: s(p.duration), cancellation: s(p.cancellation), mobileVoucher: p.mobileVoucher, groupSize: s(p.groupSize), entryType: s(p.entryType),
    guide: s(p.guide), bestFor: s(p.bestFor), languages: s(p.languages),
    inclusions: Array.isArray(p.inclusions) ? p.inclusions.filter((x): x is string => typeof x === "string").join("\n") : "",
    provider: s(p.provider), externalId: s(p.externalId), affiliateUrl: s(p.affiliateUrl), ctaLabel: s(p.ctaLabel), articlePath: s(p.articlePath),
    featured: p.featured, displayOrder: s(p.displayOrder), published: p.published,
    lastVerifiedAt: p.lastVerifiedAt ? p.lastVerifiedAt.toISOString().slice(0, 10) : "",
  };
}

export function loadArticlePaths() {
  return db.article.findMany({ where: { status: "PUBLISHED" }, select: { path: true, title: true }, orderBy: { path: "asc" } });
}
