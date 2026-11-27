import Link from "next/link";
import { notFound } from "next/navigation";
import { loadArticleFormOptions, loadArticleValues } from "@/lib/admin/article-form-data";
import { SITE } from "@/lib/site";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Edit article" };

export default async function EditArticlePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; duplicated?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const [initial, opts] = await Promise.all([loadArticleValues(id), loadArticleFormOptions()]);
  if (!initial) notFound();
  const path = opts.articles.find((a) => a.id === id)?.path;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Edit article</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/articles/${id}/photos/`} className={adminBtn.secondary}>Photos</Link>
          {initial.status === "PUBLISHED" && path && (
            <Link href={`/${path}/`} target="_blank" className={adminBtn.secondary}>View live ↗</Link>
          )}
        </div>
      </div>
      <ArticleForm
        key={id}
        id={id}
        initial={initial}
        siteUrl={SITE.url}
        notice={sp.saved ? "Article created." : sp.duplicated ? "Copy created as a draft — change the title and slug." : undefined}
        {...opts}
      />
    </div>
  );
}
