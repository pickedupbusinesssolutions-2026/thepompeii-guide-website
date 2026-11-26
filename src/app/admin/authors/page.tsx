import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guard";
import { deleteAuthor } from "@/server/actions/taxonomy.actions";
import { AuthorForm, type AuthorValues } from "@/components/admin/EntityForms";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Panel, adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Authors" };

export default async function AuthorsAdmin({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const authors = await db.author.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { articles: true } } } });
  const editing = authors.find((a) => a.id === sp.edit);
  const values = (a?: (typeof authors)[number]): AuthorValues =>
    a
      ? { id: a.id, name: a.name, slug: a.slug, role: a.role ?? "", bio: a.bio ?? "", photoUrl: a.photoUrl ?? "", website: a.website ?? "", socials: (Array.isArray(a.socials) ? a.socials : []) as { label: string; url: string }[], isDefault: a.isDefault }
      : { name: "", slug: "", role: "", bio: "", photoUrl: "", website: "", socials: [], isDefault: false };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Authors</h1>
        <Link href="/admin/authors/?edit=new" className={adminBtn.primary}>＋ New author</Link>
      </div>
      <p className="max-w-2xl text-sm text-stone-600">Public bylines. Use real people with real experience, or the transparent “Editorial Team” identity — never invented experts.</p>
      {(sp.edit === "new" || editing) && (
        <Panel title={editing ? `Edit ${editing.name}` : "New author"} actions={<Link href="/admin/authors/" className={adminBtn.link}>Close</Link>}>
          <AuthorForm key={sp.edit} initial={values(editing)} />
        </Panel>
      )}
      <ul className="divide-y divide-stone-100 rounded-md border border-stone-200 bg-white">
        {authors.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <span>
              <span className="font-semibold">{a.name}</span> {a.isDefault && <span className="ml-1 rounded bg-ochre-soft px-1.5 text-xs">default</span>}
              <span className="block text-xs text-stone-500">{a.role} · {a._count.articles} articles · /authors/{a.slug}/</span>
            </span>
            <span className="flex gap-3 text-xs font-semibold">
              <Link href={`/admin/authors/?edit=${a.id}`} className="text-pompeian hover:underline">Edit</Link>
              <ConfirmButton action={deleteAuthor.bind(null, a.id)} confirm={`Delete ${a.name}? Their articles will have no byline.`} className="text-red-700 hover:underline">Delete</ConfirmButton>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
