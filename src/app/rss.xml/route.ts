import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/content/queries";
import { SITE } from "@/lib/site";
import { absoluteUrl, toHref } from "@/lib/utils";

export const revalidate = 3600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const items = await db.article.findMany({
    where: { ...visibleWhere(), noIndex: false },
    select: { title: true, path: true, excerpt: true, publishedAt: true, category: { select: { name: true } } },
    orderBy: { publishedAt: "desc" },
    take: 30,
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(SITE.name)}</title>
<link>${SITE.url}/</link>
<description>${esc(SITE.description)}</description>
<language>en-gb</language>
<atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items
  .map(
    (a) => `<item>
<title>${esc(a.title)}</title>
<link>${absoluteUrl(toHref(a.path))}</link>
<guid isPermaLink="true">${absoluteUrl(toHref(a.path))}</guid>
<description>${esc(a.excerpt)}</description>
<category>${esc(a.category.name)}</category>
${a.publishedAt ? `<pubDate>${a.publishedAt.toUTCString()}</pubDate>` : ""}
</item>`,
  )
  .join("\n")}
</channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
