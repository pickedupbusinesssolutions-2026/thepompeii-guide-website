import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { formatDate, toHref } from "@/lib/utils";
import { deleteArticle, duplicateArticle, setArticleStatus } from "@/server/actions/article.actions";
import { adminBtn, inputCls, Notice } from "@/components/admin/fields";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/ui/Pagination";

export const metadata = { title: "Articles" };

const PER = 25;
const STATUSES = ["PUBLISHED", "DRAFT", "SCHEDULED", "ARCHIVED"] as const;

export default async function ArticlesAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const status = STATUSES.find((s) => s === sp.status);
  const q = (sp.q ?? "").trim().slice(0, 100);
  const where: Prisma.ArticleWhereInput = {
    ...(status && { status }),
    ...(sp.category && { categoryId: sp.category }),
    ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { path: { contains: q, mode: "insensitive" } }] }),
  };
  const [rows, total, categories] = await Promise.all([
    db.article.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      skip: (page - 1) * PER,
      take: PER,
      select: { id: true, title: true, path: true, status: true, featured: true, noIndex: true, publishedAt: true, updatedAt: true, category: { select: { name: true } } },
    }),
    db.article.count({ where }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const qs = (n: number) => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (sp.category) p.set("category", sp.category);
    if (q) p.set("q", q);
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return `/admin/articles/${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Articles <span className="text-lg text-stone-500">({total})</span></h1>
        <Link href="/admin/articles/new/" className={adminBtn.primary}>＋ New article</Link>
      </div>
      {sp.deleted && <Notice ok>Article deleted.</Notice>}

      <form className="flex flex-wrap gap-2 rounded-md border border-stone-200 bg-white p-3" method="get">
        <input name="q" defaultValue={q} placeholder="Search title or URL…" className={`${inputCls} max-w-xs`} aria-label="Search articles" />
        <select name="status" defaultValue={status ?? ""} className={`${inputCls} max-w-[11rem]`} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.toLowerCase()}</option>
          ))}
        </select>
        <select name="category" defaultValue={sp.category ?? ""} className={`${inputCls} max-w-[14rem]`} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button className={adminBtn.secondary}>Filter</button>
        {(q || status || sp.category) && <Link href="/admin/articles/" className={`${adminBtn.link} self-center`}>Clear</Link>}
      </form>

      <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-2.5">Title</th>
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Updated</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((a) => (
              <tr key={a.id} className="align-top hover:bg-stone-50/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/articles/${a.id}/edit/`} className="font-semibold text-ink hover:text-pompeian">{a.title}</Link>
                  <div className="mt-0.5 text-xs text-stone-500">
                    {toHref(a.path)}
                    {a.featured && <span className="ml-2 rounded bg-ochre-soft px-1.5 text-ochre">featured</span>}
                    {a.noIndex && <span className="ml-2 rounded bg-stone-100 px-1.5">noindex</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-stone-600">{a.category.name}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={a.status} />
                  {a.status === "SCHEDULED" && a.publishedAt && <div className="mt-1 text-xs text-stone-500">{formatDate(a.publishedAt)}</div>}
                </td>
                <td className="px-4 py-3 text-stone-600">{formatDate(a.updatedAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-xs font-semibold">
                    <Link href={`/admin/articles/${a.id}/edit/`} className="text-pompeian hover:underline">Edit</Link>
                    {a.status === "PUBLISHED" ? (
                      <>
                        <Link href={toHref(a.path)} target="_blank" className="text-stone-600 hover:underline">View ↗</Link>
                        <ConfirmButton action={setArticleStatus.bind(null, a.id, "DRAFT")} confirm="Unpublish this article? It will disappear from the site." className="text-stone-600 hover:underline">Unpublish</ConfirmButton>
                      </>
                    ) : (
                      <>
                        <Link href={`/admin/articles/${a.id}/preview/`} target="_blank" className="text-stone-600 hover:underline">Preview ↗</Link>
                        <ConfirmButton action={setArticleStatus.bind(null, a.id, "PUBLISHED")} confirm="Publish this article now?" className="text-green-700 hover:underline">Publish</ConfirmButton>
                      </>
                    )}
                    <ConfirmButton action={duplicateArticle.bind(null, a.id)} className="text-stone-600 hover:underline">Duplicate</ConfirmButton>
                    {a.status !== "ARCHIVED" && (
                      <ConfirmButton action={setArticleStatus.bind(null, a.id, "ARCHIVED")} confirm="Archive this article? It will be removed from the site but kept here." className="text-stone-600 hover:underline">Archive</ConfirmButton>
                    )}
                    <ConfirmButton action={deleteArticle.bind(null, a.id)} confirm={`Permanently delete “${a.title}”? This cannot be undone.`} className="text-red-700 hover:underline">Delete</ConfirmButton>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-stone-500">No articles match.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} hrefFor={qs} />
    </div>
  );
}
