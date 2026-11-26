import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /search/ stays crawlable so Google can see its noindex tag; /go/ are affiliate redirects.
        disallow: ["/admin", "/admin/", "/login", "/login/", "/api/private/", "/go/"],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
