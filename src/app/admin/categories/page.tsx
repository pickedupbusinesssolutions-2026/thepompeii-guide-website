import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guard";
import { deleteCategory } from "@/server/actions/taxonomy.actions";
import { loadArticleFormOptions } from "@/lib/admin/article-form-data";
import { CategoryForm, type CategoryValues } from "@/components/admin/EntityForms";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Notice, Panel, adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Categories" };

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<{ edit?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [cats, opts] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { articles: true } } } }),
    loadArticleFormOptions(),
  ]);
  const editing = sp.edit === "new" ? null : cats.find((c) => c.id === sp.edit);
  const internalLinks = opts.articles.map((a) => ({ value: `/${a.path}/`, label: a.title }));
  const values = (c?: (typeof cats)[number]): CategoryValues =>
    c
      ? { id: c.id, name: c.name, navLabel: c.navLabel ?? "", slug: c.slug, description: c.description ?? "", intro: c.intro ?? "", seoTitle: c.seoTitle ?? "", seoDescription: c.seoDescription ?? "", imageUrl: c.imageUrl ?? "", imageAlt: c.imageAlt ?? "", sortOrder: c.sortOrder, showInNav: c.showInNav }
      : { name: "", navLabel: "", slug: "", description: "", intro: "", seoTitle: "", seoDescription: "", imageUrl: "", imageAlt: "", sortOrder: cats.length * 10, showInNav: true };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Categories</h1>
        <Link href="/admin/categories/?edit=new" className={adminBtn.primary}>＋ New category</Link>
      </div>
      {sp.error && <Notice ok={false}>{sp.error}</Notice>}
      {(sp.edit === "new" || editing) && (
        <Panel title={editing ? `Edit “${editing.name}”` : "New category"} actions={<Link href="/admin/categories/" className={adminBtn.link}>Close</Link>}>
          <CategoryForm key={sp.edit} initial={values(editing ?? undefined)} internalLinks={internalLinks} affiliateKeys={opts.affiliateKeys} />
        </Panel>
      )}
      <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
            <tr><th className="px-4 py-2.5">Name</th><th className="px-4 py-2.5">URL</th><th className="px-4 py-2.5">Articles</th><th className="px-4 py-2.5">Order</th><th className="px-4 py-2.5 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {cats.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-semibold">{c.name}</td>
                <td className="px-4 py-3 text-stone-600">/{c.slug}/</td>
                <td className="px-4 py-3"><Link href={`/admin/articles/?category=${c.id}`} className="hover:underline">{c._count.articles}</Link></td>
                <td className="px-4 py-3 text-stone-600">{c.sortOrder}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-3 text-xs font-semibold">
                    <Link href={`/admin/categories/?edit=${c.id}`} className="text-pompeian hover:underline">Edit</Link>
                    <Link href={`/${c.slug}/`} target="_blank" className="text-stone-600 hover:underline">View ↗</Link>
                    <ConfirmButton action={deleteCategory.bind(null, c.id)} confirm={`Delete category “${c.name}”? Only possible when it has no articles.`} className="text-red-700 hover:underline">Delete</ConfirmButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
