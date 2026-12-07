import type { Metadata } from "next";
import Link from "next/link";
import { ENTRY_TICKET_BOOKING, SITE } from "@/lib/site";
import { directBooking, getBookingUrls } from "@/lib/tickets/booking-urls";
import { getCategoryPreview, getFeatured, getSettings } from "@/lib/content/queries";
import { getPublishedProducts } from "@/lib/tickets/queries";
import DRIVE_ARTICLES from "../../../prisma/content/drive-articles.json";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqSchema, graph, itemListSchema, organizationSchema, pompeiiPlaceNode, webPageSchema, websiteSchema } from "@/lib/seo/schema";
import { toHref } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleCard } from "@/components/article/ArticleCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FAQ, type FaqItem } from "@/components/article/FAQ";
import { TicketExplorer } from "@/components/tickets/TicketExplorer";
import { AffiliateNote } from "@/components/tickets/AffiliateNote";
import { NewsletterBox } from "@/components/content/NewsletterBox";
import { HeroArt } from "@/components/home/HeroArt";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "The Pompeii Guide — Tickets, Tours & How to Visit Pompeii",
  absoluteTitle: true,
  description:
    "Plan your visit to Pompeii with an independent guide: how tickets and tours work, opening hours, getting there from Naples, Rome and Sorrento, and the sights not to miss.",
  path: "/",
});

/** Homepage FAQs, taken word for word from the ticket and tour guides (Google Drive source docs). */
const HOME_FAQ_PICKS: [slug: string, question: string][] = [
  ["best-pompeii-tours", "What is the best Pompeii tour?"],
  ["how-to-buy-tickets", "Do you need to book Pompeii tickets in advance?"],
  ["ticket-prices", "How much is a ticket to Pompeii?"],
  ["ticket-prices", "Is Pompeii free for children?"],
  ["skip-the-line", "Do you really skip the line at Pompeii?"],
  ["best-pompeii-tours", "Do Pompeii tours include the entry ticket?"],
  ["how-to-buy-tickets", "Are Pompeii tickets refundable?"],
];

function homeFaqs(): FaqItem[] {
  const docs = DRIVE_ARTICLES as { slug: string; faqs?: FaqItem[] }[];
  return HOME_FAQ_PICKS.map(([slug, q]) => docs.find((d) => d.slug === slug)?.faqs?.find((f) => f.q === q)).filter((f): f is FaqItem => !!f);
}

export default async function HomePage() {
  const findTickets = directBooking(ENTRY_TICKET_BOOKING, await getBookingUrls());
  const [featured, planning, sights, products, settings] = await Promise.all([
    getFeatured(5),
    getCategoryPreview("plan-your-visit", 3),
    getCategoryPreview("what-to-see", 6),
    getPublishedProducts(),
    getSettings(),
  ]);
  const [lead, ...restFeatured] = featured;
  const faqs = homeFaqs();
  const listed = products.filter((p) => p.featured && p.articlePath);

  return (
    <>
      <JsonLd
        data={graph(
          websiteSchema(),
          organizationSchema(settings.socials),
          webPageSchema({ name: SITE.name, description: SITE.description, href: "/" }),
          pompeiiPlaceNode(),
          listed.length > 0 && { ...itemListSchema(listed.map((p) => ({ name: p.title, href: toHref(p.articlePath!) }))), name: "Top Pompeii Tickets & Tours" },
          faqs.length > 0 && faqSchema(faqs),
        )}
      />

      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden bg-pompeian text-ivory">
        <div className="container-site grid items-center gap-8 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-ivory/75">The Pompeii Guide</p>
            <h1 className="mt-4 text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-ivory sm:text-6xl lg:text-[4.3rem]">
              Explore Pompeii with confidence.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85 sm:text-xl">
              Tickets, tours, travel advice and everything you need to plan your visit — written by editors who care about getting the details right.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/what-to-see/" className="btn bg-ivory text-ink hover:bg-white">Explore Pompeii</Link>
              <a href={findTickets} rel="sponsored nofollow noopener" target="_blank" className="btn-light">Find tickets</a>
            </div>
          </div>
          <HeroArt className="-mb-14 w-full max-w-[36rem] justify-self-end text-ivory/90 sm:-mb-20 lg:-mb-24" />
        </div>
      </section>

      {/* ───────────── Top tickets & tours ───────────── */}
      {products.length > 0 && (
        <section aria-labelledby="top-tickets" className="border-b border-line bg-paper">
          <div className="container-site py-16 sm:py-20">
            <div className="mb-8 max-w-2xl">
              <p className="eyebrow">Tickets &amp; tours</p>
              <h2 id="top-tickets" className="mt-1 text-[1.9rem] font-semibold leading-tight sm:text-[2.4rem]">Top Pompeii Tickets &amp; Tours</h2>
              <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-soft">Compare popular Pompeii ticket and tour options and choose the experience that best fits your visit.</p>
            </div>
            <TicketExplorer products={products} />
            <div className="mt-10 flex flex-col items-center gap-4 text-center">
              <Link href="/tickets-and-tours/" className="btn-secondary min-w-[16rem]">View All Pompeii Tickets &amp; Tours</Link>
              <AffiliateNote className="max-w-2xl" />
            </div>
          </div>
        </section>
      )}

      {/* ───────────── Planning your visit ───────────── */}
      <section aria-labelledby="plan" className="container-site py-16 sm:py-20">
        <SectionHeading id="plan" eyebrow="Plan your visit" title="Planning Your Pompeii Visit" intro="Hours, transport and timing — the practical decisions that shape a good day at Pompeii." href="/plan-your-visit/" linkLabel="All planning guides" />
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {planning.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      </section>

      {/* ───────────── What to see ───────────── */}
      <section aria-labelledby="what-to-see" className="bg-ink py-16 text-ivory sm:py-20">
        <div className="container-site">
          <div className="mb-10 flex flex-col gap-3 border-b border-ivory/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ochre">What to see</p>
              <h2 id="what-to-see" className="mt-1 text-[1.75rem] font-semibold leading-tight text-ivory sm:text-[2.1rem]">Inside the ancient city</h2>
              <p className="mt-2 text-ivory/70">Houses, temples, theatres and the haunting plaster casts — what each place is, why it matters and how to find it.</p>
            </div>
            <Link href="/what-to-see/" className="shrink-0 text-sm font-semibold text-ochre hover:underline">All sights →</Link>
          </div>
          <ul className="grid gap-px overflow-hidden bg-ivory/10 sm:grid-cols-2 lg:grid-cols-3">
            {sights.map((a, i) => (
              <li key={a.id} className="bg-ink">
                <Link href={toHref(a.path)} className="group flex h-full gap-4 p-6 hover:bg-white/[0.04]">
                  <span className="font-serif text-3xl font-semibold leading-none text-ochre/80" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-serif text-xl font-semibold text-ivory group-hover:text-ochre">{a.title}</span>
                    <span className="mt-2 line-clamp-3 block text-[0.95rem] leading-relaxed text-ivory/65">{a.excerpt}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Travel guides (most read) ───────────── */}
      {lead && (
        <section aria-labelledby="popular-guides" className="container-site py-16 sm:py-20">
          <SectionHeading id="popular-guides" eyebrow="Travel guides" title="Pompeii Travel Guides" intro="Our most-read guides: getting there, tours, Vesuvius and the questions visitors ask before they go." href="/travel-guide/" linkLabel="All travel guides" />
          <div className="grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
            <div className="md:col-span-2 lg:row-span-2">
              <ArticleCard article={lead} variant="lead" />
            </div>
            {restFeatured.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}

      {/* ───────────── FAQ ───────────── */}
      {faqs.length > 0 && (
        <section className="border-t border-line bg-parchment/60">
          <div className="container-site grid gap-x-12 pb-16 sm:pb-20 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="pt-14">
              <p className="eyebrow">Before you book</p>
              <p className="mt-2 text-[1.02rem] leading-relaxed text-ink-soft">Short answers from our ticket and tour guides. Follow the links for the full detail.</p>
              <p className="mt-4 flex flex-col items-start gap-2 text-[0.95rem]">
                <Link href="/pompeii-tickets/ticket-prices/" className="link">Pompeii ticket prices</Link>
                <Link href="/pompeii-tickets/how-to-buy-tickets/" className="link">How to buy tickets</Link>
                <Link href="/tours/best-pompeii-tours/" className="link">Best Pompeii tours</Link>
              </p>
            </div>
            <FAQ items={faqs} title="Pompeii tickets & tours: FAQs" collapsible />
          </div>
        </section>
      )}

      {/* ───────────── Final CTA ───────────── */}
      <section aria-labelledby="final-cta" className="bg-pompeian text-ivory">
        <div className="container-site grid items-center gap-8 py-14 sm:py-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="final-cta" className="text-[1.9rem] font-semibold leading-tight text-ivory sm:text-[2.4rem]">Ready to plan your day at Pompeii?</h2>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-ivory/85">
              Pick the ticket or tour that suits how you like to travel, then use our guides to get there and make the most of every hour inside the walls.
            </p>
            <p className="mt-4 max-w-xl text-[0.9rem] leading-relaxed text-ivory/70">
              The Pompeii Guide is independent — not the archaeological park or a tour operator. Official tickets are also sold directly by the park.{" "}
              <Link href="/about/" className="underline underline-offset-2 hover:text-ivory">About us</Link>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/tickets-and-tours/" className="btn bg-ivory text-ink hover:bg-white">Compare tickets &amp; tours</Link>
            <Link href="/plan-your-visit/" className="btn-light">Plan your visit</Link>
          </div>
        </div>
      </section>

      {process.env.NEXT_PUBLIC_NEWSLETTER_URL && (
        <div className="container-site pb-16">
          <NewsletterBox />
        </div>
      )}
    </>
  );
}
