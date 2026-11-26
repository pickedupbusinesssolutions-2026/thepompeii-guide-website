import Link from "next/link";
import { getSettings } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { StaticPage } from "@/components/layout/StaticPage";
import { Placeholder } from "@/components/content/Boxes";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

const description = "How to contact The Pompeii Guide editorial team with corrections, questions or partnership enquiries.";
export const metadata = buildMetadata({ title: "Contact us", description, path: "/contact/" });

export default async function ContactPage() {
  const { contactEmail } = await getSettings();
  return (
    <StaticPage title="Contact us" href="/contact/" type="ContactPage" description={description} intro="Corrections, questions about our guides and partnership enquiries are all welcome.">
      <h2>Email</h2>
      <p>
        {contactEmail ? (
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        ) : (
          <Placeholder>Owner to complete: add a contact email in Admin → Settings</Placeholder>
        )}
      </p>
      <p>We aim to reply within a few working days. Please don’t send passport, payment or booking reference details by email.</p>

      <aside data-box="warning">
        <p>
          <strong>We can’t help with existing bookings.</strong> We don’t sell tickets or run tours. For a booking made through a partner, contact that
          provider directly using the details in your confirmation email. For questions about the site itself — opening hours, rules, lost property —
          contact Pompeii Archaeological Park via <a href={SITE.officialParkUrl}>its official website</a>.
        </p>
      </aside>

      <h2>Reporting a correction</h2>
      <p>
        Tell us the page address, what is wrong and, if possible, a link to the official source. Corrections are reviewed under our{" "}
        <Link href="/editorial-policy/">editorial policy</Link>.
      </p>

      <h2>Partnerships</h2>
      <p>
        We work with booking platforms through standard affiliate programmes. We don’t accept payment for positive coverage. See our{" "}
        <Link href="/affiliate-disclosure/">affiliate disclosure</Link>.
      </p>
    </StaticPage>
  );
}
