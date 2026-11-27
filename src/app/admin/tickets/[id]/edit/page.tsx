import Link from "next/link";
import { notFound } from "next/navigation";
import { loadArticlePaths, loadTicketValues } from "@/lib/admin/ticket-form-data";
import { deleteTicketProduct } from "@/server/actions/ticket.actions";
import { TicketProductForm } from "@/components/admin/TicketProductForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Edit ticket / tour" };

export default async function EditTicketPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const [initial, articlePaths] = await Promise.all([loadTicketValues(id), loadArticlePaths()]);
  if (!initial) notFound();
  return (
    <div className="space-y-5">
      <p className="text-sm"><Link href="/admin/tickets/" className="text-stone-600 hover:underline">← Tickets &amp; tours</Link></p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{initial.title}</h1>
        <div className="flex items-center gap-3">
          {initial.published && initial.articlePath && (
            <Link href={`/${initial.articlePath}/`} target="_blank" className={adminBtn.secondary}>View guide ↗</Link>
          )}
          <ConfirmButton
            action={deleteTicketProduct.bind(null, id)}
            confirm={`Delete “${initial.title}”? Its cards and booking buttons disappear from the site.`}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Delete
          </ConfirmButton>
        </div>
      </div>
      <TicketProductForm key={id} initial={initial} articlePaths={articlePaths} notice={sp.created ? "Product created." : undefined} />
    </div>
  );
}
