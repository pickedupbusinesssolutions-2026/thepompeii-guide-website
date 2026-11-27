import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph, itemListSchema, webPageSchema } from "@/lib/seo/schema";
import { getPublishedProducts } from "@/lib/tickets/queries";
import { toHref } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { TicketExplorer } from "@/components/tickets/TicketExplorer";
import { TicketComparisonTable } from "@/components/tickets/TicketComparisonTable";
import { AffiliateNote } from "@/components/tickets/AffiliateNote";

export const revalidate = 3600;

const PATH = "/tickets-and-tours/";
const TITLE = "Pompeii Tickets & Tours Compared";
const DESCRIPTION =
  "Compare every Pompeii ticket and tour we recommend — entry tickets with audio guide, guided and private tours, Herculaneum combos and day trips from Naples, Sorrento, Rome and the Amalfi Coast.";

export const metadata = buildMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const GUIDES = [
  { href: "/pompeii-tickets/ticket-prices/", label: "Pompeii ticket prices" },
  { href: "/pompeii-tickets/how-to-buy-tickets/", label: "How to buy Pompeii tickets" },
  { href: "/pompeii-tickets/skip-the-line/", label: "Skip-the-line tickets explained" },
  { href: "/pompeii-tours/best-pompeii-tours/", label: "The best Pompeii tours" },
];

export default async function TicketsAndToursPage() {
  const products = await getPublishedProducts();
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
        )}
      />

      <header className="border-b border-line bg-parchment/70">
        <div className="container-site pb-12 pt-6 sm:pt-8">
          <Breadcrumbs items={crumbs} />
          <div className="mt-10 max-w-3xl">
            <p className="eyebrow">Tickets &amp; tours</p>
            <h1 className="mt-3 text-[2.3rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl">{TITLE}</h1>
            <p className="mt-5 text-[1.12rem] leading-relaxed text-ink-soft sm:text-xl">
              Every option below includes Pompeii entry. Filter by the kind of visit you want, open a card for our full guide to that experience, or check live availability with the booking partner.
            </p>
          </div>
        </div>
      </header>

      <div className="container-site py-12 sm:py-14">
        <h2 className="sr-only">All Pompeii tickets and tours</h2>
        <TicketExplorer products={products} showEverything />
        <AffiliateNote className="mt-8 max-w-3xl" />

        <section aria-labelledby="compare" className="mt-16 sm:mt-20">
          <h2 id="compare" className="mb-6 text-[1.75rem] font-semibold leading-tight sm:text-[2.1rem]">Side-by-side comparison</h2>
          <TicketComparisonTable products={products} caption="Pompeii tickets and tours at a glance" />
        </section>

        <section aria-labelledby="ticket-guides" className="mt-16 grid gap-8 border-t border-line pt-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="ticket-guides" className="text-2xl font-semibold">Not sure which to choose?</h2>
            <p className="mt-3 text-[1.02rem] leading-relaxed text-ink-soft">
              Official tickets are also sold directly by the archaeological park. Our guides explain the ticket types, prices and when a tour is worth paying for.
            </p>
          </div>
          <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
            {GUIDES.map((g) => (
              <li key={g.href} className="bg-paper">
                <Link href={g.href} className="group flex h-full items-center justify-between gap-4 p-5 font-serif text-[1.08rem] font-semibold hover:bg-ivory hover:text-pompeian">
                  {g.label}
                  <span aria-hidden="true" className="text-pompeian transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
