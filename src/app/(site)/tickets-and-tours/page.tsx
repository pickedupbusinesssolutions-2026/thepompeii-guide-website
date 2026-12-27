import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, faqSchema, graph, itemListSchema, webPageSchema } from "@/lib/seo/schema";
import { getArticlesByPaths } from "@/lib/content/queries";
import { TICKET_BLOCKS, TICKET_GUIDES } from "@/lib/content/tickets-page";
import { getTicketFaqs } from "@/lib/content/ticket-faqs";
import { getPublishedProducts } from "@/lib/tickets/queries";
import { toHref } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { FAQ } from "@/components/article/FAQ";
import { GuideGroup, HubBlockView } from "@/components/hub/HubBlocks";
import { AffiliateNote } from "@/components/tickets/AffiliateNote";
import { TicketExplorer } from "@/components/tickets/TicketExplorer";
import { TicketComparisonTable } from "@/components/tickets/TicketComparisonTable";

export const revalidate = 3600;

const PATH = "/tickets-and-tours/";
const TITLE = "Pompeii Tickets 2027: Prices, Types & Tours Compared";
const DESCRIPTION =
  "Pompeii tickets for 2027: the new €26 single ticket, what replaced Express and Plus, where to buy, and every entry ticket and guided tour we recommend compared side by side.";

export const metadata = buildMetadata({ title: TITLE, absoluteTitle: true, description: DESCRIPTION, path: PATH });

const JUMPS = [
  { href: "#compare-options", label: "Tickets & tours" },
  ...TICKET_BLOCKS.map((b) => ({ href: `#${b.id}`, label: b.title.replace(" 2027", "").replace(/^Official Pompeii/, "Official") })),
  { href: "#faq", label: "FAQs" },
];

export default async function TicketsAndToursPage() {
  const [products, guides, faqs] = await Promise.all([getPublishedProducts(), getArticlesByPaths(TICKET_GUIDES.guides.map((g) => g.path)), getTicketFaqs()]);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Tickets & tours", href: PATH },
  ];
  const listed = products.filter((p) => p.articlePath);

  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({ name: TITLE, description: DESCRIPTION, href: PATH, type: "CollectionPage" }),
          breadcrumbSchema(crumbs),
          listed.length > 0 && { ...itemListSchema(listed.map((p) => ({ name: p.title, href: toHref(p.articlePath!) }))), name: TITLE },
          faqs.length > 0 && faqSchema(faqs),
        )}
      />

      <header className="border-b border-line bg-parchment/70">
        <div className="container-site pb-12 pt-6 sm:pt-8">
          <Breadcrumbs items={crumbs} />
          <div className="mt-10 max-w-3xl">
            <p className="eyebrow">Tickets &amp; tours</p>
            <h1 className="mt-3 text-[2.3rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl">{TITLE}</h1>
            <p className="mt-5 text-[1.12rem] leading-relaxed text-ink-soft sm:text-xl">
              From 1 January 2027 Pompeii has one official ticket: €26, valid for 30 days, with one entry to each of the park&rsquo;s sites. It replaces Pompeii Express and Pompeii Plus. Add an audio guide or an archaeologist and you pay more, with entry already included. Compare your options here, then check availability for your date.
            </p>
            <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2 text-[0.9rem]">
              {JUMPS.filter((j) => j.href !== "#faq" || faqs.length > 0).map((j) => (
                <a key={j.href} href={j.href} className="rounded-full border border-line bg-paper px-3 py-1 font-semibold text-ink-soft hover:border-pompeian hover:text-pompeian">
                  {j.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <div className="container-site py-12 sm:py-14">
        <h2 id="compare-options" className="mb-2 scroll-mt-28 text-[1.6rem] font-semibold leading-tight sm:text-[1.9rem]">Pompeii tickets and tours to book</h2>
        <p className="mb-7 max-w-2xl text-ink-soft">Every option below includes Pompeii entry. Filter by the kind of visit you want, or open a card for our full guide to it.</p>
        <TicketExplorer products={products} showEverything />
        <AffiliateNote className="mt-8 max-w-3xl" />

        <div className="mt-16 space-y-16 sm:mt-20 sm:space-y-20">
          {TICKET_BLOCKS.map((b) => (
            <HubBlockView key={b.id} block={b} />
          ))}
        </div>

        <section aria-labelledby="compare" className="mt-16 sm:mt-20">
          <h2 id="compare" className="mb-6 text-[1.75rem] font-semibold leading-tight sm:text-[2.1rem]">Side-by-side comparison</h2>
          <TicketComparisonTable products={products} caption="Pompeii tickets and tours at a glance" />
        </section>

        <div className="mt-16 sm:mt-20">
          <GuideGroup group={TICKET_GUIDES} articles={guides} />
        </div>

        {faqs.length > 0 && (
          <div className="mt-16 max-w-3xl [&>section]:mt-0">
            <FAQ items={faqs} title="Pompeii tickets: frequently asked questions" collapsible />
          </div>
        )}
      </div>
    </>
  );
}
