import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { getArticleForPreview } from "@/lib/content/queries";
import { buildArticleProps } from "@/lib/content/article-props";
import { ArticleView } from "@/components/article/ArticleView";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata = { title: "Preview", robots: { index: false, follow: false } };

/** Renders any article (draft, scheduled, archived) exactly like the public page. Staff only, never indexed. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const a = await getArticleForPreview((await params).id);
  if (!a) notFound();
  const props = await buildArticleProps(a, { preview: true });
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ivory">
      <Header />
      <main>
        <ArticleView {...props} />
      </main>
      <Footer />
    </div>
  );
}
