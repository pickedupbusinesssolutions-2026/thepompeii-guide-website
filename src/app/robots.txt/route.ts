import { SITE } from "@/lib/site";
import { isSitePublic } from "@/lib/site-mode";

// Read SITE_PUBLIC when requested, not at build time: switching the site public must not need a rebuild.
export const dynamic = "force-dynamic";

/**
 * Written by hand (not Next's robots.ts) so it can carry a Content-Signal line (https://contentsignals.org):
 * search engines and AI answer tools may use the guides (with a link back); training AI models on them is not allowed.
 */
export function GET() {
  const disallow = ["/admin", "/admin/", "/login", "/login/", "/go/", "/book/"];
  const lines = isSitePublic()
    ? [
        "User-agent: *",
        "Content-Signal: search=yes, ai-input=yes, ai-train=no",
        "Allow: /",
        // /search/ stays crawlable so Google can see its noindex tag; /go/ and /book/ are affiliate redirects.
        ...[...disallow, "/api/private/"].map((p) => `Disallow: ${p}`),
        "",
        `Sitemap: ${SITE.url}/sitemap.xml`,
      ]
    : // Private mode: crawling stays allowed so search engines read the noindex on every page and drop anything already indexed; no sitemap.
      ["User-agent: *", "Allow: /", ...disallow.map((p) => `Disallow: ${p}`)];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
}
