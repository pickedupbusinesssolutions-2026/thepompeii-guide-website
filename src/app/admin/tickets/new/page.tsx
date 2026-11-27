import Link from "next/link";
import { EMPTY_TICKET, loadArticlePaths } from "@/lib/admin/ticket-form-data";
import { TicketProductForm } from "@/components/admin/TicketProductForm";

export const metadata = { title: "New ticket / tour" };

export default async function NewTicketPage() {
  const articlePaths = await loadArticlePaths();
  return (
    <div className="space-y-5">
      <p className="text-sm"><Link href="/admin/tickets/" className="text-stone-600 hover:underline">← Tickets &amp; tours</Link></p>
      <h1 className="text-3xl font-semibold">New ticket / tour</h1>
      <TicketProductForm initial={EMPTY_TICKET} articlePaths={articlePaths} />
    </div>
  );
}
