import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { StaticPage } from "@/components/layout/StaticPage";
import { PUBLISHER, SITE } from "@/lib/site";
import { getEditor, getSettings } from "@/lib/content/queries";

export const revalidate = 3600;

const description = "What The Pompeii Guide is, who writes it, how we research our guides and how the site is funded.";
export const metadata = buildMetadata({ title: "About The Pompeii Guide", description, path: "/about/" });

export default async function AboutPage() {
  const [writer, { contactEmail, legalName, legalAddress }] = await Promise.all([getEditor(), getSettings()]);
  return (
    <StaticPage
      title="About The Pompeii Guide"
      href="/about/"
      type="AboutPage"
      description={description}
      intro="An independent guide for people planning a visit to the ruins of Pompeii — what to book, how to get there and what you are actually looking at once you are inside."
    >
      <h2>What this site is</h2>
      <p>
        The Pompeii Guide is an independent travel publication. We write practical guides to visiting Pompeii Archaeological Park and the sites around
        the Bay of Naples: how tickets and tours work, how to reach the ruins by train or car, how much time to allow, and what each major house, temple
        and public building was used for.
      </p>
      <p>
        We are <strong>not</strong> the archaeological park, the Italian Ministry of Culture, a ticket office or a tour operator. Official information —
        including current opening hours, prices and closures — is published by the park at{" "}
        <a href={SITE.officialParkUrl}>pompeiisites.org</a>, and we link to it whenever a detail is likely to change.
      </p>

      <h2>Who publishes it</h2>
      <p>
        The site is published by <a href={PUBLISHER.url}>{legalName}</a>, a software and business solutions company in {legalAddress}.
        {writer && (
          <>
            {" "}Its editor is <Link href={`/authors/${writer.slug}/`}>{writer.name}</Link>, who is responsible for what appears here.
          </>
        )}
      </p>

      <h2>Who it helps</h2>
      <ul>
        <li>First-time visitors who want to understand the options before spending money.</li>
        <li>Travellers coming on a day trip from Naples, Sorrento, the Amalfi Coast or Rome.</li>
        <li>Families, visitors with reduced mobility and anyone who needs to plan around heat, distance and uneven ground.</li>
        <li>Readers who want the history behind what they will see, not just a list of sights.</li>
      </ul>

      <h2>How we write and check our guides</h2>
      <p>
        Our guides are researched and written by{" "}
        <Link href={`/authors/${writer?.slug ?? "editorial-team"}/`}>{writer?.name ?? "The Pompeii Guide Editorial Team"}</Link>. We use official sources first — the park,
        the Ministry of Culture, transport operators — and reputable published research for history and archaeology. Facts that change often are either
        linked to their official source or clearly flagged with a “check before you go” note, and each guide shows when it was last updated.
      </p>
      <p>
        We do not invent prices, timetables, reviews or visitor statistics. If we are not sure, we say so. Read our full{" "}
        <Link href="/editorial-policy/">editorial policy</Link>.
      </p>

      <h2>How the site is funded</h2>
      <p>
        Some links on the site are affiliate links to booking platforms. If you book through them we may earn a commission, usually at no extra cost to
        you. These links are clearly marked, and they never decide what we write: where buying directly from the park is the better choice, we say so.
        Details are in our <Link href="/affiliate-disclosure/">affiliate disclosure</Link>.
      </p>

      <h2>Corrections and feedback</h2>
      <p>
        Found something out of date? Rules at Pompeii do change, and readers who have just visited are often the first to notice. Please{" "}
        <Link href="/contact/">get in touch</Link> or write to{" "}
        <a href={`mailto:${contactEmail}`} className="break-words">{contactEmail}</a> — we review every correction we receive.
      </p>
    </StaticPage>
  );
}
