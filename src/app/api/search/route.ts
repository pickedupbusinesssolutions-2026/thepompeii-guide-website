import { NextResponse } from "next/server";
import { searchArticles } from "@/lib/content/queries";
import { absoluteUrl, toHref } from "@/lib/utils";

/** JSON search over the published guides, for the in-browser agent tool (components/analytics/AgentTools.tsx). */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 120);
  const { items, total } = await searchArticles(q, 1);
  return NextResponse.json(
    {
      query: q,
      total,
      results: items.slice(0, 10).map((a) => ({
        title: a.title,
        url: absoluteUrl(toHref(a.path)),
        markdown: absoluteUrl(`/md${toHref(a.path)}`),
        summary: a.excerpt,
        section: a.category.navLabel || a.category.name,
      })),
    },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=600", "X-Robots-Tag": "noindex" } },
  );
}
