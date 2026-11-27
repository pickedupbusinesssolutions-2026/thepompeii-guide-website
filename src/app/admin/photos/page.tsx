import Link from "next/link";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth/guard";
import { PlanAllButton } from "@/components/admin/PlanAllButton";
import { adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Article photos" };

export default async function PhotosOverview() {
  await requireStaff();
  const articles = await db.article.findMany({
    where: { status: { not: "ARCHIVED" } },
    orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }],
    select: { id: true, title: true, path: true, status: true, featuredImageUrl: true, category: { select: { name: true } }, images: { select: { url: true } } },
  });
  const planned = articles.reduce((n, a) => n + a.images.filter((i) => !i.url).length, 0);
  const ready = articles.reduce((n, a) => n + a.images.filter((i) => i.url).length, 0);
  const unplanned = articles.filter((a) => a.images.length === 0).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Article photos</h1>
        <div className="flex flex-wrap gap-2">
          {unplanned > 0 && <PlanAllButton count={unplanned} />}
          {planned > 0 && <a href="/admin/photos/briefs/" download className={adminBtn.secondary}>Download all open briefs (.md)</a>}
        </div>
      </div>
      <p className="max-w-3xl text-sm text-stone-600">
        Editorial photography for each article: a featured photo for the top of the page and the article cards, plus photos placed in the sections they illustrate.
        {" "}{ready} on the site, {planned} planned{unplanned ? `, ${unplanned} articles without a plan` : ""}. Ticket and tour pictures are managed separately under Tickets &amp; tours.
      </p>
      <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-3 py-2">Article</th>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">Featured</th>
              <th className="px-3 py-2">On the page</th>
              <th className="px-3 py-2">Planned</th>
              <th className="px-3 py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {articles.map((a) => {
              const done = a.images.filter((i) => i.url).length;
              return (
                <tr key={a.id}>
                  <td className="px-3 py-2 font-medium text-stone-900">{a.title}{a.status !== "PUBLISHED" && <span className="ml-2 text-xs text-stone-500">({a.status.toLowerCase()})</span>}</td>
                  <td className="px-3 py-2 text-stone-600">{a.category.name}</td>
                  <td className="px-3 py-2">{a.featuredImageUrl ? "✓" : <span className="text-amber-700">missing</span>}</td>
                  <td className="px-3 py-2">{done}</td>
                  <td className="px-3 py-2">{a.images.length - done || "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <Link href={`/admin/articles/${a.id}/photos/`} className={adminBtn.link}>Manage photos</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
