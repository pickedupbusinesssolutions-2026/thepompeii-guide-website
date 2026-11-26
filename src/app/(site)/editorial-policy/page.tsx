import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { StaticPage } from "@/components/layout/StaticPage";

const description = "How The Pompeii Guide researches, writes, fact-checks and updates its guides, and how we keep commercial links separate from editorial decisions.";
export const metadata = buildMetadata({ title: "Editorial policy", description, path: "/editorial-policy/" });

export default function EditorialPolicyPage() {
  return (
    <StaticPage title="Editorial policy" href="/editorial-policy/" description={description} intro="The standards behind every guide on this site." updated="26 November 2026">
      <h2>Accuracy first</h2>
      <p>
        Our guides are meant to be used: a wrong opening time or a missed last train costs readers real money. We therefore separate two kinds of
        information:
      </p>
      <ul>
        <li>
          <strong>Stable facts</strong> — history, archaeology, the layout of the site, how the train network fits together. We research these from
          reputable published sources and the park’s own material, and write them in our own words.
        </li>
        <li>
          <strong>Changeable facts</strong> — prices, hours, timetables, closures, booking rules. We link these to their official source and mark them with a
          “check before you go” note rather than repeating figures that may be out of date.
        </li>
      </ul>

      <h2>Sources we rely on</h2>
      <ol>
        <li>Pompeii Archaeological Park (Parco Archeologico di Pompei) and the Italian Ministry of Culture.</li>
        <li>Official transport operators and regional tourism authorities.</li>
        <li>Museums, universities and peer-reviewed or well-established published research.</li>
        <li>Reputable travel and news sources, used only to point us to something we then verify.</li>
      </ol>
      <p>Where it helps the reader, a guide lists its key sources at the end.</p>

      <h2>What we never do</h2>
      <ul>
        <li>Publish invented prices, timetables, visitor numbers, reviews or ratings.</li>
        <li>Claim an official status or partnership we do not have.</li>
        <li>Accept payment to recommend a product or change a verdict.</li>
        <li>Hide commercial links or disguise them as editorial ones.</li>
      </ul>

      <h2>Dates and updates</h2>
      <p>
        Each guide shows the date it was first published and, when we have revised it meaningfully, the date of the latest update. We review guides on
        tickets, hours and transport more often than history pages.
      </p>

      <h2>Affiliate links and independence</h2>
      <p>
        Commercial links are marked as partner links and use <code>rel=&quot;sponsored&quot;</code>. Editorial choices are made first; links are added afterwards
        where a booking option genuinely fits. More in our <Link href="/affiliate-disclosure/">affiliate disclosure</Link>.
      </p>

      <h2>Use of AI tools</h2>
      <p>
        We may use software tools to help with research and drafting. Every guide is reviewed, edited and fact-checked by a person before it is
        published, and a person is responsible for what appears on the site.
      </p>

      <h2>Corrections</h2>
      <p>
        If we get something wrong, we fix it promptly and update the page date. Report an error through our <Link href="/contact/">contact page</Link>.
      </p>
    </StaticPage>
  );
}
