import { db } from "@/lib/db";
import { isSafeAffiliateUrl } from "@/lib/tickets/meta";

/**
 * Product booking redirect: /go/p/<product-slug>/ → the product's affiliate URL (https only).
 * Counts the click (no cookies, no personal data), never indexed, 302 so it is not cached as permanent.
 * Unpublished products, or ones without a valid URL, fall back to their guide page.
 */
export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "strict-origin-when-cross-origin" };

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9][a-z0-9-]{0,89}$/.test(slug)) return new Response("Not found", { status: 404, headers: HEADERS });

  const product = await db.ticketProduct.findUnique({ where: { slug }, select: { affiliateUrl: true, published: true, articlePath: true } });
  if (!product) return new Response(null, { status: 302, headers: { ...HEADERS, Location: "/tickets-and-tours/" } });
  if (!product.published || !isSafeAffiliateUrl(product.affiliateUrl)) {
    const to = product.published && product.articlePath ? `/${product.articlePath}/` : "/tickets-and-tours/";
    return new Response(null, { status: 302, headers: { ...HEADERS, Location: to } });
  }
  await db.ticketProduct.update({ where: { slug }, data: { clicks: { increment: 1 } } }).catch(() => null);
  return new Response(null, { status: 302, headers: { ...HEADERS, Location: product.affiliateUrl } });
}
