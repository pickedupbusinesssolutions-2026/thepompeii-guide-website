import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { isSitePublic } from "@/lib/site-mode";

// Read SITE_PUBLIC when requested, not at build time: switching the site public must not need a rebuild.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // Private mode: crawling stays allowed so search engines read the noindex on every page and drop anything already indexed; no sitemap.
  if (!isSitePublic()) return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/admin/", "/login", "/login/", "/go/", "/book/"] }] };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /search/ stays crawlable so Google can see its noindex tag; /go/ and /book/ are affiliate redirects.
        disallow: ["/admin", "/admin/", "/login", "/login/", "/api/private/", "/go/", "/book/"],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
