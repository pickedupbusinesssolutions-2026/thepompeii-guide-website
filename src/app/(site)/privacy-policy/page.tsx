import Link from "next/link";
import { getSettings } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { StaticPage } from "@/components/layout/StaticPage";
import { Placeholder } from "@/components/content/Boxes";

export const revalidate = 3600;

const description = "How The Pompeii Guide handles personal data, cookies and analytics.";
export const metadata = buildMetadata({ title: "Privacy policy", description, path: "/privacy-policy/" });

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <StaticPage title="Privacy policy" href="/privacy-policy/" description={description} updated="26 November 2026">
      <aside data-box="verify">
        <p>
          This is a template written for this site’s actual setup. The site owner must complete the bracketed details and should have it reviewed for
          their jurisdiction (GDPR applies to visitors in the EU and UK).
        </p>
      </aside>

      <h2>Who we are</h2>
      <p>
        The data controller for this website is {s.legalName || <Placeholder>Owner to complete: legal name of the person or business</Placeholder>},{" "}
        {s.legalAddress || <Placeholder>Owner to complete: postal address</Placeholder>}. Contact:{" "}
        {s.contactEmail ? <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a> : <Placeholder>Owner to complete: contact email</Placeholder>}.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Server logs.</strong> Our hosting provider records technical data such as IP address, browser type and the page requested, to keep the
          site secure and running. These logs are kept for a limited period. <Placeholder>Owner to confirm retention period with the host</Placeholder>
        </li>
        <li>
          <strong>Analytics (only with your consent).</strong> If you accept analytics cookies, we use Google Analytics 4 to understand which pages are
          useful. IP addresses are anonymised. If you decline, no analytics script is loaded.
        </li>
        <li>
          <strong>Affiliate clicks.</strong> When you click a partner link we count the click on our server. We store only the link and a counter — no
          personal data.
        </li>
        <li>
          <strong>Emails you send us.</strong> If you contact us, we keep your message and address only as long as needed to reply.
        </li>
      </ul>
      <p>We do not sell personal data, and this site does not use advertising cookies.</p>

      <h2>Cookies</h2>
      <ul>
        <li><code>tpg-analytics-consent</code> (local storage) — remembers your analytics choice.</li>
        <li><code>_ga</code>, <code>_ga_*</code> — Google Analytics, set only if you accept.</li>
        <li>An essential session cookie is used only by site administrators when signed in.</li>
      </ul>
      <p>To change your analytics choice, clear this site’s data in your browser and you will be asked again.</p>

      <h2>Partner sites</h2>
      <p>
        When you follow a link to a booking platform, that platform’s own privacy policy and cookies apply. Please read them before you book.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct or delete your personal data, to object to processing and to complain to a
        supervisory authority. <Placeholder>Owner to complete: name of the relevant supervisory authority</Placeholder>. To exercise your rights, use the
        contact details above.
      </p>

      <p>
        See also our <Link href="/terms-and-conditions/">terms and conditions</Link>.
      </p>
    </StaticPage>
  );
}
