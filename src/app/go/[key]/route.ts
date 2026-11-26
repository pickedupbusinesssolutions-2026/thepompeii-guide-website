import { db } from "@/lib/db";

/**
 * Affiliate redirect: /go/<key>/ → partner URL.
 * Counts the click (no cookies, no personal data), never indexed (X-Robots-Tag + robots.txt), 302 so it is not cached as permanent.
 */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(key)) return new Response("Not found", { status: 404 });

  const link = await db.affiliateLink.findUnique({ where: { key }, select: { url: true, isActive: true } });
  if (!link?.isActive || !/^https?:\/\//.test(link.url)) {
    return new Response(null, { status: 302, headers: { Location: "/pompeii-tickets/", "X-Robots-Tag": "noindex, nofollow" } });
  }
  await db.affiliateLink.update({ where: { key }, data: { clicks: { increment: 1 } } }).catch(() => null);
  return new Response(null, {
    status: 302,
    headers: { Location: link.url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "strict-origin-when-cross-origin" },
  });
}
