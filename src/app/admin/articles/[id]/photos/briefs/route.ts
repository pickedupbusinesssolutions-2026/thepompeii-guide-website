import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/guard";
import { headingSections } from "@/lib/content/headings";
import { briefsMarkdown } from "@/lib/images/briefs";
import { SITE } from "@/lib/site";

/** Downloads the open photo briefs of one article as Markdown (for Antigravity / Gemini or a photographer). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return new Response("Not found", { status: 404 });
  const { id } = await params;
  const a = await db.article.findUnique({
    where: { id },
    select: { title: true, path: true, slug: true, content: true, images: { orderBy: [{ position: "asc" }, { createdAt: "asc" }] } },
  });
  if (!a) return new Response("Not found", { status: 404 });
  const md = briefsMarkdown([{ title: a.title, path: a.path, sections: new Map(headingSections(a.content).map((s) => [s.id, s.text])), slots: a.images }], SITE.url);
  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="photo-briefs-${a.slug}.md"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
