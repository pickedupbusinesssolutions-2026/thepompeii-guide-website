import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guard";
import { SettingsForm } from "@/components/admin/EntityForms";
import { Panel } from "@/components/admin/fields";

export const metadata = { title: "Settings" };

export default async function SettingsAdmin() {
  await requireAdmin();
  const s = await db.siteSettings.findUnique({ where: { id: 1 } });
  const env = [
    ["NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL],
    ["NEXT_PUBLIC_GA_ID (Google Analytics 4)", process.env.NEXT_PUBLIC_GA_ID],
    ["NEXT_PUBLIC_GSC_VERIFICATION (Search Console)", process.env.NEXT_PUBLIC_GSC_VERIFICATION],
    ["NEXT_PUBLIC_NEWSLETTER_URL", process.env.NEXT_PUBLIC_NEWSLETTER_URL],
    ["UPLOAD_DIR", process.env.UPLOAD_DIR],
  ] as const;
  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-semibold">Settings</h1>
      <Panel title="Site details" description="Used on the contact page, legal pages, footer and Organization schema.">
        <SettingsForm
          initial={{
            contactEmail: s?.contactEmail ?? "",
            legalName: s?.legalName ?? "",
            legalAddress: s?.legalAddress ?? "",
            socials: (Array.isArray(s?.socials) ? s.socials : []) as { label: string; url: string }[],
          }}
        />
      </Panel>
      <Panel title="Environment" description="Set in Hostinger hPanel → Node.js → Environment variables, then redeploy. Values are not shown.">
        <ul className="space-y-1.5 text-sm">
          {env.map(([k, v]) => (
            <li key={k} className="flex justify-between gap-3">
              <code className="text-stone-700">{k}</code>
              <span className={v ? "font-semibold text-green-700" : "text-stone-400"}>{v ? "set" : "not set"}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
