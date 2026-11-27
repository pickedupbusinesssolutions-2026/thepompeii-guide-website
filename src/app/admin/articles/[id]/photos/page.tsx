import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth/guard";
import { headingSections } from "@/lib/content/headings";
import { PhotoManager } from "@/components/admin/PhotoManager";
import { adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Article photos" };

export default async function ArticlePhotosPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const a = await db.article.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      path: true,
      status: true,
      content: true,
      images: { orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!a) notFound();
  const sections = headingSections(a.content).map((s) => ({ id: s.id, text: s.text, level: s.level }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">
            <Link href={`/admin/articles/${a.id}/edit/`} className={adminBtn.link}>← Edit article</Link>
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Photos: {a.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/articles/${a.id}/preview/`} target="_blank" className={adminBtn.secondary}>Preview ↗</Link>
          {a.status === "PUBLISHED" && <Link href={`/${a.path}/`} target="_blank" className={adminBtn.secondary}>View live ↗</Link>}
        </div>
      </div>
      <PhotoManager
        articleId={a.id}
        sections={sections}
        slots={a.images.map((i) => ({
          id: i.id,
          role: i.role,
          sectionId: i.sectionId,
          subject: i.subject,
          shape: i.shape,
          brief: i.brief,
          url: i.url,
          width: i.width,
          height: i.height,
          alt: i.alt,
          caption: i.caption,
          credit: i.credit,
          source: i.source,
        }))}
      />
    </div>
  );
}
