import Link from "next/link";
import { db } from "@/lib/db";
import { BADGE_LABEL, CATEGORY_LABEL, formatPrice, isSafeAffiliateUrl, type TicketBadgeKey, type TicketCategoryKey } from "@/lib/tickets/meta";
import { formatDate } from "@/lib/utils";
import { setTicketPublished } from "@/server/actions/ticket.actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { adminBtn } from "@/components/admin/fields";

export const metadata = { title: "Tickets & tours" };

export default async function TicketsAdmin() {
  const rows = await db.ticketProduct.findMany({ orderBy: [{ displayOrder: "asc" }, { title: "asc" }] });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">
          Tickets &amp; tours <span className="text-lg text-stone-500">({rows.length})</span>
        </h1>
        <Link href="/admin/tickets/new/" className={adminBtn.primary}>＋ New product</Link>
      </div>
      <p className="max-w-3xl text-sm text-stone-600">
        These products power the ticket cards on the homepage, the Tickets and Tours hubs, <code>/tickets-and-tours/</code> and the product blocks inside guides (
        <code>&lt;aside data-products=&quot;slug,slug&quot;&gt;</code>). Booking buttons go through <code>/go/p/&lt;slug&gt;/</code>, which counts the click.
      </p>

      <div className="overflow-x-auto rounded-md border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Price from</th>
              <th className="px-3 py-2">Checked</th>
              <th className="px-3 py-2">Clicks</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((p) => (
              <tr key={p.id} className="align-top">
                <td className="px-3 py-2.5 tabular-nums text-stone-500">{p.displayOrder}</td>
                <td className="px-3 py-2.5">
                  <Link href={`/admin/tickets/${p.id}/edit/`} className="font-semibold text-ink hover:text-pompeian hover:underline">{p.title}</Link>
                  <div className="mt-0.5 flex flex-wrap gap-1.5 text-xs text-stone-500">
                    <span>/go/p/{p.slug}/</span>
                    {p.featured && <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">Featured</span>}
                    {p.badge && <span className="rounded bg-stone-100 px-1.5 py-0.5">{BADGE_LABEL[p.badge as TicketBadgeKey]}</span>}
                    {!isSafeAffiliateUrl(p.affiliateUrl) && <span className="rounded bg-red-50 px-1.5 py-0.5 font-semibold text-red-700">No booking URL</span>}
                  </div>
                </td>
                <td className="px-3 py-2.5 text-stone-600">{p.categories.map((c) => CATEGORY_LABEL[c as TicketCategoryKey].one).join(", ")}</td>
                <td className="whitespace-nowrap px-3 py-2.5">{p.priceFrom != null ? `${formatPrice(p.priceFrom, p.currency || "EUR")}${p.priceUnit ? ` / ${p.priceUnit}` : ""}` : "—"}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-stone-500">{p.lastVerifiedAt ? formatDate(p.lastVerifiedAt) : "—"}</td>
                <td className="px-3 py-2.5 tabular-nums">{p.clicks}</td>
                <td className="px-3 py-2.5">
                  <span className={p.published ? "font-semibold text-green-700" : "font-semibold text-stone-500"}>{p.published ? "Published" : "Hidden"}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <ConfirmButton action={setTicketPublished.bind(null, p.id, !p.published)} className="text-xs font-semibold text-pompeian hover:underline">
                    {p.published ? "Hide" : "Publish"}
                  </ConfirmButton>
                  <Link href={`/admin/tickets/${p.id}/edit/`} className="ml-3 text-xs font-semibold text-stone-700 hover:underline">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-4 text-sm text-stone-500">No products yet.</p>}
      </div>
    </div>
  );
}
