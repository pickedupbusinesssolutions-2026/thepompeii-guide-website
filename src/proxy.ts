import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";
import { isSitePublic } from "@/lib/site-mode";
import { RESERVED_SLUGS } from "@/lib/site";

/**
 * 1. /admin: no valid signed cookie → login page. Pages and server actions check again against the database (lib/auth/guard.ts).
 * 2. Private mode (until SITE_PUBLIC=true): visitors who are not logged in get the "coming soon" page;
 *    every response carries noindex and is never cached, so nothing leaks into search engines or a CDN.
 */

// Always reachable, even in private mode: login, the coming-soon page itself, robots.txt, the icon, and uploaded
// images (Next's image optimiser fetches them without the visitor's cookie; they still get noindex headers).
const OPEN = [/^\/login\/?$/, /^\/coming-soon\/?$/, /^\/robots\.txt$/, /^\/icon\.svg$/, /^\/uploads\/[\w/.-]+$/];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (session) return isSitePublic() ? NextResponse.next() : privateHeaders(NextResponse.next());
    // Behind a reverse proxy the request host can be internal (0.0.0.0:3000), so prefer the public site URL.
    const base = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    const target = new URL("/login/", base);
    target.searchParams.set("next", pathname + req.nextUrl.search);
    const res = NextResponse.redirect(target, 307);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  if (isSitePublic()) return agentAware(req);
  if (session || OPEN.some((re) => re.test(pathname))) return privateHeaders(NextResponse.next());

  const url = req.nextUrl.clone();
  url.pathname = "/coming-soon/";
  url.search = "";
  return privateHeaders(NextResponse.rewrite(url));
}

/** Content pages that also have a Markdown version: the homepage, the comparison page, sections and articles. */
function markdownPath(pathname: string): string | null {
  if (!/^\/([\w-]+\/)*$/.test(pathname)) return null; // page URLs end in "/" and have no file extension
  const first = pathname.split("/")[1];
  if (first && RESERVED_SLUGS.has(first)) return null;
  return `/md${pathname}`;
}

/**
 * For AI agents: a page requested with `Accept: text/markdown` gets its Markdown version (same URL, so links keep
 * working), and every content page advertises that version and /llms.txt in a Link header (RFC 8288).
 */
function agentAware(req: NextRequest) {
  const md = req.method === "GET" || req.method === "HEAD" ? markdownPath(req.nextUrl.pathname) : null;
  if (!md) return NextResponse.next();
  const accept = req.headers.get("accept") ?? "";
  if (/text\/markdown/i.test(accept) && !/^\s*text\/html/i.test(accept)) {
    const url = req.nextUrl.clone();
    url.pathname = md;
    return NextResponse.rewrite(url);
  }
  const res = NextResponse.next();
  res.headers.set("Link", `<${md}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"`);
  res.headers.set("Vary", "Accept");
  return res;
}

function privateHeaders(res: NextResponse) {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "private, no-store, max-age=0");
  return res;
}

export const config = {
  // Everything except Next's build assets and image optimiser.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
