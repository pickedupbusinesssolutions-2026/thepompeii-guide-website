import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

/**
 * First line of defence for /admin: no valid signed cookie → login page.
 * Pages and server actions check again against the database (lib/auth/guard.ts).
 */
export async function proxy(req: NextRequest) {
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (session) return NextResponse.next();
  // Behind a reverse proxy the request host can be internal (0.0.0.0:3000), so prefer the public site URL.
  const base = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  const target = new URL("/login/", base);
  target.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  const res = NextResponse.redirect(target, 307);
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
