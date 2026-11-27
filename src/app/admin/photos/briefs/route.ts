import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/guard";
import { headingSections } from "@/lib/content/headings";
import { briefsMarkdown } from "@/lib/images/briefs";
import { SITE } from "@/lib/site";

/** Downloads every open photo brief on the site as one Markdown file. */
export async function GET() {
  if (!(await getCurrentUser())) return new Response("Not found", { status: 404 });
  const articles = await db.article.findMany({
    where: { status: { not: "ARCHIVED" }, images: { some: { url: null } } },
    orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }],
    select: { title: true, path: true, content: true, images: { orderBy: [{ position: "asc" }, { createdAt: "asc" }] } },
  });
  const md = briefsMarkdown(
    articles.map((a) => ({ title: a.title, path: a.path, sections: new Map(headingSections(a.content).map((s) => [s.id, s.text])), slots: a.images })),
    SITE.url,
  );
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pompeii-photo-briefs.md"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
