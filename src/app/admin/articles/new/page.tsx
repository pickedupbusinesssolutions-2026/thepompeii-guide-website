import { emptyArticle, loadArticleFormOptions } from "@/lib/admin/article-form-data";
import { SITE } from "@/lib/site";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata = { title: "New article" };

export default async function NewArticlePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const opts = await loadArticleFormOptions();
  const { category } = await searchParams;
  const defaultAuthor = opts.authors.find((a) => a.isDefault)?.id;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">New article</h1>
      <ArticleForm id={null} initial={emptyArticle({ categoryId: category, authorId: defaultAuthor })} siteUrl={SITE.url} {...opts} />
    </div>
  );
}
