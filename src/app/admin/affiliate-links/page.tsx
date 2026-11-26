import { db } from "@/lib/db";
import { deleteAffiliateLink } from "@/server/actions/taxonomy.actions";
import { AffiliateForm } from "@/components/admin/EntityForms";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Panel } from "@/components/admin/fields";

export const metadata = { title: "Affiliate links" };

export default async function AffiliateLinksAdmin() {
  const links = await db.affiliateLink.findMany({ orderBy: { key: "asc" } });
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Affiliate links</h1>
      <div className="max-w-3xl space-y-1 text-sm text-stone-600">
        <p>
          Articles never contain partner URLs directly. They reference a <strong>key</strong>; readers go through <code>/go/&lt;key&gt;/</code>, which counts the click and
          redirects. Change a partner URL here once and every button updates.
        </p>
        <p>Only add programmes you have actually joined. Links marked inactive — or still pointing at a placeholder — are hidden from the site.</p>
      </div>

      <Panel title="Add a link">
        <AffiliateForm initial={{ key: "", label: "", url: "", partner: "", description: "", isActive: true }} />
      </Panel>

      {links.map((l) => (
        <Panel
          key={l.id}
          title={`${l.label}`}
          description={`/go/${l.key}/ · ${l.clicks} clicks${l.isActive ? "" : " · inactive"}`}
          actions={<ConfirmButton action={deleteAffiliateLink.bind(null, l.id)} confirm={`Delete “${l.key}”? Buttons using it will disappear.`} className="text-xs font-semibold text-red-700 hover:underline">Delete</ConfirmButton>}
        >
          <AffiliateForm initial={{ id: l.id, key: l.key, label: l.label, url: l.url, partner: l.partner ?? "", description: l.description ?? "", isActive: l.isActive }} />
        </Panel>
      ))}
    </div>
  );
}
