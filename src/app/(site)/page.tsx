import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { getArticlesByPaths, getCategoryPreview, getFeatured, getSettings } from "@/lib/content/queries";
import { BEFORE_YOU_BOOK, ESSENTIALS, HOME_FACTS, IN_BRIEF, TICKET_CHOICES } from "@/lib/content/home";
import { getLiveLink, liveBlock, liveList } from "@/lib/content/live-links";
import { CardImage, FactGrid, HubBlockView } from "@/components/hub/HubBlocks";
import { getPublishedProducts } from "@/lib/tickets/queries";
import DRIVE_ARTICLES from "../../../prisma/content/drive-articles.json";
import { with2027Tickets } from "../../../prisma/content/ticket-update-2027";
import { buildMetadata } from "@/lib/seo/metadata";
import { faqSchema, graph, itemListSchema, organizationSchema, pompeiiPlaceNode, webPageSchema, websiteSchema } from "@/lib/seo/schema";
import { toHref } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleCard } from "@/components/article/ArticleCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FAQ, type FaqItem } from "@/components/article/FAQ";
import { TicketExplorer } from "@/components/tickets/TicketExplorer";
import { NewsletterBox } from "@/components/content/NewsletterBox";
import { HeroArt } from "@/components/home/HeroArt";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Pompeii Tickets, Tours & Visitor Guide 2027 | The Pompeii Guide",
  absoluteTitle: true,
  description:
    "Plan your Pompeii visit for 2027: the new €26 single ticket, guided tours with an archaeologist, opening hours, getting there and the sights not to miss.",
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
  ["opening-hours", "What time does Pompeii open? "],
  ["how-long-to-spend", "How long should you spend at Pompeii? "],
  ["how-to-get-there", "What is the easiest way to get to Pompeii? "],
  ["best-time-to-visit", "When is the best time to visit Pompeii? "],
];

const FAQ_LINKS = [
  { href: "/pompeii-tickets/ticket-prices/", label: "Pompeii ticket prices" },
  { href: "/pompeii-tickets/how-to-buy-tickets/", label: "How to buy tickets" },
  { href: "/tours/best-pompeii-tours/", label: "Best Pompeii tours" },
  { href: "/plan-your-visit/faqs/", label: "All Pompeii FAQs" },
];

const HOME_GUIDE_PATHS = [...new Set([...TICKET_CHOICES.map((c) => c.path), ...ESSENTIALS.map((e) => e.path)])];

function homeFaqs(): FaqItem[] {
  const docs = (DRIVE_ARTICLES as { slug: string; faqs?: FaqItem[] }[]).map(({ slug, faqs }) => with2027Tickets(slug, { slug, faqs }));
  return HOME_FAQ_PICKS.map(([slug, q]) => docs.find((d) => d.slug === slug)?.faqs?.find((f) => f.q.trim() === q.trim()))
    .filter((f): f is FaqItem => !!f)
    .map((f) => ({ q: f.q.trim(), a: f.a.trim() }));
}

export default async function HomePage() {
  const [featured, sights, products, settings, guides, live] = await Promise.all([
    getFeatured(5),
    getCategoryPreview("what-to-see", 6),
    getPublishedProducts(),
    getSettings(),
    getArticlesByPaths(HOME_GUIDE_PATHS),
    getLiveLink(),
  ]);
  const choices = TICKET_CHOICES.filter((c) => guides.has(c.path));
  const essentials = ESSENTIALS.filter((e) => guides.has(e.path));
  const [lead, ...restFeatured] = featured;
  const faqs = homeFaqs();
  const listed = products.filter((p) => p.featured && p.articlePath);

  return (
    <>
      <JsonLd
        data={graph(
          websiteSchema(),
          organizationSchema(settings.socials, { email: settings.contactEmail, legalName: settings.legalName, legalAddress: settings.legalAddress }),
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
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-ivory/75">Pompeii, Italy · Independent visitor guide</p>
            <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.04] tracking-tight text-ivory sm:text-[3.4rem] lg:text-[3.9rem]">
              Pompeii Tickets, Tours &amp; Visitor Guide 2027
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85 sm:text-xl">
              Walk the streets of the Roman city Vesuvius buried in AD 79. Compare skip-the-line tickets and tours with an archaeologist, then plan the practical side — opening hours, the right train, the best entrance and how long to stay.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={products.length > 0 ? "#tickets" : "#choose-ticket"} className="btn bg-ivory text-ink hover:bg-white">Find tickets</a>
              <a href="#planning" className="btn-light">Plan your visit</a>
            </div>
          </div>
          <HeroArt className="-mb-14 w-full max-w-[36rem] justify-self-end text-ivory/90 sm:-mb-20 lg:-mb-24" />
        </div>
      </section>

      {/* ───────────── Quick facts ───────────── */}
      <section aria-label="Pompeii at a glance" className="border-b border-line bg-parchment/70">
        <div className="container-site py-8">
          <FactGrid facts={HOME_FACTS} />
        </div>
      </section>

      {/* ───────────── Top tickets & tours ───────────── */}
      {products.length > 0 && (
        <section id="tickets" aria-labelledby="top-tickets" className="scroll-mt-24 border-b border-line bg-paper">
          <div className="container-site py-16 sm:py-20">
            <div className="mb-8 max-w-2xl">
              <p className="eyebrow">Tickets &amp; tours</p>
              <h2 id="top-tickets" className="mt-1 text-[1.9rem] font-semibold leading-tight sm:text-[2.4rem]">Top Pompeii Tickets &amp; Tours</h2>
              <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-soft">Compare popular Pompeii ticket and tour options and choose the experience that best fits your visit.</p>
            </div>
            <TicketExplorer products={products} />
            <div className="mt-10 flex flex-col items-center gap-4 text-center">
              <Link href="/tickets-and-tours/" className="btn-secondary min-w-[16rem]">View All Pompeii Tickets &amp; Tours</Link>
            </div>
          </div>
        </section>
      )}

      {/* ───────────── Which ticket? ───────────── */}
      {choices.length > 0 && (
        <section id="choose-ticket" aria-labelledby="which-ticket" className="scroll-mt-24 container-site py-16 sm:py-20">
          <SectionHeading id="which-ticket" eyebrow="Choosing a ticket" title="Which Pompeii ticket is right for you?" intro="Six ways to visit, from the new €26 official ticket to a private archaeologist. Official prices apply from 1 January 2027; the other prices are the lowest rates we last checked." href="/tickets-and-tours/" linkLabel="Compare side by side" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {choices.map((c) => (
              <li key={c.name} className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-paper">
                <Link href={toHref(guides.get(c.path)!.path)} tabIndex={-1} aria-hidden="true"><CardImage article={guides.get(c.path)!} /></Link>
                <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">{c.name}</h3>
                  <p className="shrink-0 text-right leading-none">
                    <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-ink-muted">From</span>
                    <span className="font-serif text-[1.5rem] font-semibold text-pompeian">{c.price}</span>
                    {c.unit && <span className="block text-[0.72rem] text-ink-muted">{c.unit}</span>}
                  </p>
                </div>
                <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-ink-soft">{c.text}</p>
                <p className="mt-4 border-t border-line pt-3 text-[0.85rem] text-ink-soft"><span className="font-semibold text-ink">Best for:</span> {c.bestFor}</p>
                <Link href={toHref(guides.get(c.path)!.path)} className="mt-3 text-[0.9rem] font-semibold text-pompeian hover:underline">{c.linkLabel} <span aria-hidden="true">→</span></Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────────── Planning essentials ───────────── */}
      <section id="planning" aria-labelledby="plan" className="scroll-mt-24 border-y border-line bg-paper">
        <div className="container-site py-16 sm:py-20">
          <SectionHeading id="plan" eyebrow="Plan your visit" title="Planning your Pompeii visit: the essentials" intro="The six practical things that decide how good your day is. Each one links to the full guide." href="/plan-your-visit/" linkLabel="All planning guides" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {essentials.map((e) => (
              <li key={e.title}>
                <Link href={toHref(guides.get(e.path)!.path)} className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-line bg-paper transition-colors hover:border-pompeian/50 hover:bg-white">
                  <CardImage article={guides.get(e.path)!} />
                  <span className="flex flex-1 flex-col p-6">
                  <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-pompeian">{e.title}</span>
                  <span className="mt-1.5 font-serif text-[1.35rem] font-semibold leading-snug text-ink group-hover:text-pompeian">{e.fact}</span>
                  <span className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-ink-soft">{e.text}</span>
                  <span className="mt-4 text-[0.88rem] font-semibold text-pompeian">Read the guide <span aria-hidden="true">→</span></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Before you book ───────────── */}
      <div className="container-site py-16 sm:py-20">
        <HubBlockView block={liveBlock(BEFORE_YOU_BOOK, live)} />
      </div>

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

      {/* ───────────── Pompeii in brief ───────────── */}
      <section aria-labelledby="in-brief" className="container-site py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow">Background</p>
            <h2 id="in-brief" className="mt-1 text-[1.75rem] font-semibold leading-tight sm:text-[2.1rem]">{IN_BRIEF.title}</h2>
            {IN_BRIEF.paragraphs.map((p, i) => (
              <p key={i} className="mt-4 max-w-prose text-[1.05rem] leading-relaxed text-ink-soft">{p}</p>
            ))}
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem]">
              {liveList(IN_BRIEF.links, live).map((l) => (
                <Link key={l.href} href={l.href} className="link">{l.label}</Link>
              ))}
            </p>
          </div>
          <dl className="self-start divide-y divide-line rounded-[4px] border border-line bg-paper">
            {IN_BRIEF.facts.map((f) => (
              <div key={f.label} className="flex items-baseline justify-between gap-4 px-5 py-4">
                <dt className="text-[0.78rem] font-bold uppercase tracking-[0.12em] text-ink-muted">{f.label}</dt>
                <dd className="text-right font-serif text-[1.1rem] font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────── Travel guides (most read) ───────────── */}
      {lead && (
        <section aria-labelledby="popular-guides" className="container-site py-16 sm:py-20">
          <SectionHeading id="popular-guides" className="border-t-0" eyebrow="Travel guides" title="Pompeii Travel Guides" intro="Our most-read guides: getting there, tours, Vesuvius and the questions visitors ask before they go." href="/plan-your-visit/" linkLabel="All planning guides" />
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
              <p className="eyebrow">Quick answers</p>
              <p className="mt-2 text-[1.02rem] leading-relaxed text-ink-soft">Short answers on tickets, tours, hours and getting there, taken from our full guides.</p>
              <p className="mt-4 flex flex-col items-start gap-2 text-[0.95rem]">
                {liveList(FAQ_LINKS, live).map((l) => (
                  <Link key={l.href} href={l.href} className="link">{l.label}</Link>
                ))}
              </p>
            </div>
            <FAQ items={faqs} title="Frequently asked questions about visiting Pompeii" collapsible />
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
