import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { isSafeAffiliateUrl, productGoHref } from "@/lib/tickets/meta";
import { currentPaths, visibleWhere } from "@/lib/content/queries";
import { variantAt } from "@/lib/images/variants";

export const ticketCardSelect = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  shortDescription: true,
  imageUrl: true,
  imageAlt: true,
  categories: true,
  badge: true,
  rating: true,
  reviewCount: true,
  ratingSource: true,
  priceFrom: true,
  currency: true,
  priceUnit: true,
  priceNote: true,
  duration: true,
  cancellation: true,
  mobileVoucher: true,
  groupSize: true,
  entryType: true,
  guide: true,
  bestFor: true,
  inclusions: true,
  provider: true,
  affiliateUrl: true,
  ctaLabel: true,
  articlePath: true,
  featured: true,
  lastVerifiedAt: true,
} satisfies Prisma.TicketProductSelect;

type Row = Prisma.TicketProductGetPayload<{ select: typeof ticketCardSelect }>;

/** What the cards receive. `bookHref` is the partner booking page itself (clicks counted by components/analytics/BookingClicks). */
export type TicketCardData = Omit<Row, "affiliateUrl" | "inclusions"> & { inclusions: string[]; bookable: boolean; bookHref: string };

function toCard({ affiliateUrl, inclusions, ...p }: Row): TicketCardData {
  return {
    ...p,
    inclusions: Array.isArray(inclusions) ? inclusions.filter((x): x is string => typeof x === "string" && !!x.trim()) : [],
    bookable: isSafeAffiliateUrl(affiliateUrl),
    bookHref: isSafeAffiliateUrl(affiliateUrl) ? affiliateUrl : productGoHref(p.slug),
  };
}

const order: Prisma.TicketProductOrderByWithRelationInput[] = [{ displayOrder: "asc" }, { title: "asc" }];

export const getPublishedProducts = cache(async () => {
  const found = await db.ticketProduct.findMany({ where: { published: true }, select: ticketCardSelect, orderBy: order });
  // A guide moved to another section in Admin: follow it to its new path (photo, links, booking box).
  const moved = await currentPaths(found.flatMap((r) => (r.articlePath ? [r.articlePath] : [])));
  const rows = found.map((r) => (r.articlePath ? { ...r, articlePath: moved.get(r.articlePath) ?? r.articlePath } : r));
  // A product without its own photo shows its guide article's featured photo (Admin → Article photos), not the drawing.
  const paths = rows.filter((r) => !r.imageUrl && r.articlePath).map((r) => r.articlePath!);
  const photos = paths.length
    ? await db.article.findMany({
        where: { ...visibleWhere(), path: { in: paths }, featuredImageUrl: { not: null } },
        select: { path: true, featuredImageUrl: true, featuredImageAlt: true },
      })
    : [];
  const byPath = new Map(photos.map((a) => [a.path, a]));
  return rows.map((r) => {
    const photo = !r.imageUrl && r.articlePath ? byPath.get(r.articlePath) : undefined;
    // Cards are at most ~600px wide: an uploaded WebP set uses its 800px file.
    return toCard(photo?.featuredImageUrl ? { ...r, imageUrl: variantAt(photo.featuredImageUrl, 800), imageAlt: r.imageAlt || photo.featuredImageAlt || "" } : r);
  });
});

/** Products for in-article blocks, in the order the slugs were given ("all" = every published product). */
export async function getProductsForBlocks(slugs: string[]) {
  const all = await getPublishedProducts();
  if (slugs.includes("all")) return all;
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter((p): p is TicketCardData => !!p);
}

/** The product whose own guide is this article (e.g. the guided tour on /tours/guided-tour/). */
export async function getProductForArticle(path: string) {
  const all = await getPublishedProducts();
  return all.find((p) => p.articlePath === path) ?? null;
}
