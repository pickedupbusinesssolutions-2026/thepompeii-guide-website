import { db } from "@/lib/db";

/**
 * Counts a click on a booking button that links straight to the partner site (sent with navigator.sendBeacon).
 * Only the clicked URL is received — no cookies, no personal data. Unknown URLs are ignored.
 */
export const dynamic = "force-dynamic";

// The page adds its own campaign code (cmp=…-home, …-tours), so a click is matched on the booking page itself.
const norm = (u: string) => {
  try {
    const x = new URL(u);
    return x.origin + x.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
};

export async function POST(req: Request) {
  const body = (await req.text().catch(() => "")).slice(0, 4000);
  let url: string | null = null;
  try {
    const v = JSON.parse(body) as { url?: unknown };
    url = typeof v.url === "string" ? norm(v.url) : null;
  } catch {}
  if (url) {
    const products = await db.ticketProduct.findMany({ where: { published: true, affiliateUrl: { not: null } }, select: { id: true, affiliateUrl: true } });
    const hit = products.find((p) => p.affiliateUrl && norm(p.affiliateUrl) === url);
    if (hit) await db.ticketProduct.update({ where: { id: hit.id }, data: { clicks: { increment: 1 } } }).catch(() => null);
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
