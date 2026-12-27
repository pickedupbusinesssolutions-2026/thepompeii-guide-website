import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { StaticPage } from "@/components/layout/StaticPage";

const description = "How The Pompeii Guide uses affiliate links, how we may earn commission and how that is kept separate from our recommendations.";
export const metadata = buildMetadata({ title: "Affiliate disclosure", description, path: "/affiliate-disclosure/" });

export default function AffiliateDisclosurePage() {
  return (
    <StaticPage title="Affiliate disclosure" href="/affiliate-disclosure/" description={description} intro="How this site is funded, in plain language." updated="26 November 2026">
      <h2>Some links are affiliate links</h2>
      <p>
        The Pompeii Guide is free to read. To pay for it, some links on the site are <strong>affiliate links</strong> to booking platforms that sell
        tickets, tours and day trips. If you click one and make a booking, the platform may pay us a commission.
      </p>

      <h2>Does it cost you more?</h2>
      <p>
        Normally no — the price you pay is set by the platform and is generally the same whether or not you arrive through our link. We cannot guarantee
        how a third-party platform prices its products, so always compare the final price, including any fees, before you book.
      </p>

      <h2>How to recognise them</h2>
      <ul>
        <li>Booking buttons and boxes are labelled as partner links.</li>
        <li>Affiliate links pass through an address on our site beginning with <code>/go/</code>, and are marked <code>rel=&quot;sponsored&quot;</code> for search engines.</li>
        <li>In our articles, a short “we may earn a commission” line sits under the booking links.</li>
      </ul>

      <h2>Our recommendations stay independent</h2>
      <p>
        We decide what to recommend before we look at whether a link earns money. When buying directly from the official park ticket office is the best
        option, we say so, even though we earn nothing from it. We do not accept payment for positive coverage, and we do not publish fake reviews or
        ratings.
      </p>

      <h2>No official partnerships</h2>
      <p>
        Unless a page states otherwise, we have no official relationship with Pompeii Archaeological Park, the Italian Ministry of Culture or any tour
        operator. Booking platforms we link to are independent businesses with their own terms and cancellation policies.
      </p>

      <p>
        Questions? <Link href="/contact/">Contact us</Link>. See also our <Link href="/editorial-policy/">editorial policy</Link>.
      </p>
    </StaticPage>
  );
}
