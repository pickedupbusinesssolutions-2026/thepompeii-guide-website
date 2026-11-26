import Link from "next/link";
import { getSettings } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { StaticPage } from "@/components/layout/StaticPage";
import { Placeholder } from "@/components/content/Boxes";

export const revalidate = 3600;

const description = "Terms of use for The Pompeii Guide website, including the limits of the travel information we publish.";
export const metadata = buildMetadata({ title: "Terms and conditions", description, path: "/terms-and-conditions/" });

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <StaticPage title="Terms and conditions" href="/terms-and-conditions/" description={description} updated="26 November 2026">
      <aside data-box="verify">
        <p>Template terms — the site owner must complete the bracketed details and should have them reviewed for their jurisdiction.</p>
      </aside>

      <h2>About these terms</h2>
      <p>
        This website is operated by {s.legalName || <Placeholder>Owner to complete: legal name</Placeholder>}. By using it you agree to these terms. If
        you do not agree, please do not use the site.
      </p>

      <h2>Travel information</h2>
      <p>
        Our guides are general information to help you plan. Opening hours, prices, transport services and access rules are set by third parties and can
        change without notice. Always confirm important details with the official source before you travel. We are not responsible for losses caused by
        changes, closures, strikes or errors in third-party information.
      </p>

      <h2>Bookings with third parties</h2>
      <p>
        We do not sell tickets or tours. Bookings made through links on this site are contracts between you and the provider. Their terms, prices,
        cancellation rules and customer service apply. See our <Link href="/affiliate-disclosure/">affiliate disclosure</Link>.
      </p>

      <h2>Intellectual property</h2>
      <p>
        Text, illustrations and design on this site are owned by us or used with permission. You may share links and short quotations with credit. Do not
        republish our content in full without written permission. Photographs remain the property of their credited owners.
      </p>

      <h2>External links</h2>
      <p>We link to other websites for convenience. We do not control them and are not responsible for their content or availability.</p>

      <h2>Liability</h2>
      <p>
        To the extent permitted by law, we exclude liability for indirect or consequential loss arising from use of this site. Nothing in these terms limits
        liability that cannot be limited by law.
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of <Placeholder>Owner to complete: country / jurisdiction</Placeholder>.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The date at the top of the page shows when they last changed.</p>

      <p>
        Questions? <Link href="/contact/">Contact us</Link>.
      </p>
    </StaticPage>
  );
}
