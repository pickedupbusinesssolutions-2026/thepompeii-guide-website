import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { getAffiliateMap, getCategoryPreview, getFeatured, getLatest, getSettings } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { graph, organizationSchema, pompeiiPlaceNode, webPageSchema, websiteSchema } from "@/lib/seo/schema";
import { toHref } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleCard } from "@/components/article/ArticleCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AffiliateCTA } from "@/components/affiliate/AffiliateCTA";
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

const START_HERE = [
  { q: "Which ticket do I need?", href: "/pompeii-tickets/", text: "Standard entry, guided tours and combined passes explained." },
  { q: "How do I get there?", href: "/plan-your-visit/how-to-get-there/", text: "Train, car and day-trip options from Naples, Sorrento and Rome." },
  { q: "How long should I stay?", href: "/plan-your-visit/how-long-to-spend/", text: "What you can realistically see in three hours, or a full day." },
  { q: "When is it open?", href: "/plan-your-visit/opening-hours/", text: "How seasonal hours work, last entry and closing days." },
];

export default async function HomePage() {
  const [featured, latest, tickets, plan, sights, travel, beyond, affiliates, settings] = await Promise.all([
    getFeatured(5),
    getLatest(6),
    getCategoryPreview("pompeii-tickets", 4),
    getCategoryPreview("plan-your-visit", 6),
    getCategoryPreview("what-to-see", 6),
    getCategoryPreview("travel-guide", 3),
    getCategoryPreview("pompeii-and-beyond", 4),
    getAffiliateMap(),
    getSettings(),
  ]);
  const [lead, ...restFeatured] = featured;
  const ticketCta = affiliates.get("pompeii-tickets")?.active;

  return (
    <>
      <JsonLd
        data={graph(
          websiteSchema(),
          organizationSchema(settings.socials),
          webPageSchema({ name: SITE.name, description: SITE.description, href: "/" }),
          pompeiiPlaceNode(),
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
              <Link href="/pompeii-tickets/" className="btn-light">Find tickets</Link>
            </div>
          </div>
          <HeroArt className="-mb-14 w-full max-w-[36rem] justify-self-end text-ivory/90 sm:-mb-20 lg:-mb-24" />
        </div>
      </section>

      {/* ───────────── Start here ───────────── */}
      <section aria-labelledby="start-here" className="border-b border-line bg-paper">
        <div className="container-site py-10">
          <h2 id="start-here" className="sr-only">Start planning</h2>
          <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {START_HERE.map((s) => (
              <li key={s.href} className="bg-paper">
                <Link href={s.href} className="group flex h-full flex-col p-5 hover:bg-ivory">
                  <span className="font-serif text-lg font-semibold group-hover:text-pompeian">{s.q}</span>
                  <span className="mt-1 text-[0.93rem] leading-relaxed text-ink-soft">{s.text}</span>
                  <span className="mt-3 text-sm font-semibold text-pompeian">Read the guide →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Popular / featured ───────────── */}
      {lead && (
        <section aria-labelledby="popular-guides" className="container-site py-16 sm:py-20">
          <SectionHeading id="popular-guides" eyebrow="Editors’ picks" title="Popular Pompeii guides" intro="The questions most visitors ask before they go, answered properly." />
          <div className="grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
            <div className="md:col-span-2 lg:row-span-2">
              <ArticleCard article={lead} variant="lead" priority />
            </div>
            {restFeatured.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}

      {/* ───────────── Tickets ───────────── */}
      <section aria-labelledby="ticket-guide" className="border-y border-line bg-parchment/60">
        <div className="container-site grid gap-12 py-16 sm:py-20 lg:grid-cols-[1fr_22rem]">
          <div>
            <SectionHeading id="ticket-guide" eyebrow="Ticket guide" title="Pompeii tickets, explained" href="/pompeii-tickets/" linkLabel="All ticket guides" />
            <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2">
              {tickets.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </div>
          <div className="space-y-6 lg:pt-24">
            {ticketCta ? (
              <AffiliateCTA linkKey="pompeii-tickets" title="Check ticket options" text="See current entry options, time slots and availability for your date." label="View ticket options" tone="dark" />
            ) : null}
            <div className="border border-line bg-paper p-5 text-[0.95rem] leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">Buying direct is always an option.</p>
              <p className="mt-1">
                The park sells tickets through its own official channels. We explain when that is the best choice — and when a guided or combined ticket is worth it — in our{" "}
                <Link href="/pompeii-tickets/official-tickets/" className="link">official tickets guide</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Plan your visit ───────────── */}
      <section aria-labelledby="plan" className="container-site py-16 sm:py-20">
        <SectionHeading id="plan" eyebrow="Plan your visit" title="Practical planning" intro="Hours, transport, timing and facilities — the logistics that make or break a day at Pompeii." href="/plan-your-visit/" linkLabel="Plan your visit" />
        <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {plan.map((a) => (
            <ArticleCard key={a.id} article={a} variant="compact" />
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

      {/* ───────────── Travel guide ───────────── */}
      <section aria-labelledby="travel" className="container-site py-16 sm:py-20">
        <SectionHeading id="travel" eyebrow="Travel guide" title="Getting to Pompeii and making the most of it" href="/travel-guide/" linkLabel="All travel guides" />
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {travel.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      </section>

      {/* ───────────── Pompeii & beyond ───────────── */}
      <section aria-labelledby="beyond" className="border-y border-line bg-sea text-ivory">
        <div className="container-site grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-ivory/70">Pompeii &amp; beyond</p>
            <h2 id="beyond" className="mt-2 text-[1.9rem] font-semibold leading-tight text-ivory sm:text-[2.4rem]">Vesuvius, Herculaneum and the coast</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ivory/80">
              Pompeii is one piece of a bigger story. Combine it with the volcano that buried it, the better-preserved town across the bay, or a few days on the Amalfi Coast.
            </p>
            <Link href="/pompeii-and-beyond/" className="btn-light mt-7">Explore beyond Pompeii</Link>
          </div>
          <ul className="divide-y divide-ivory/15 border-y border-ivory/15">
            {beyond.map((a) => (
              <li key={a.id}>
                <Link href={toHref(a.path)} className="group flex items-start justify-between gap-6 py-5">
                  <span>
                    <span className="block font-serif text-xl font-semibold group-hover:underline">{a.title}</span>
                    <span className="mt-1 line-clamp-2 block text-[0.95rem] text-ivory/70">{a.excerpt}</span>
                  </span>
                  <span aria-hidden="true" className="mt-1 text-xl text-ivory/60 group-hover:translate-x-1 group-hover:text-ivory">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Latest ───────────── */}
      <section aria-labelledby="latest" className="container-site py-16 sm:py-20">
        <SectionHeading id="latest" eyebrow="Latest" title="Recently published and updated" />
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((a) => (
            <ArticleCard key={a.id} article={a} showDate />
          ))}
        </div>
      </section>

      {/* ───────────── About ───────────── */}
      <section aria-labelledby="about-guide" className="border-t border-line bg-paper">
        <div className="container-site grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="eyebrow">About this guide</p>
            <h2 id="about-guide" className="mt-2 text-[1.9rem] font-semibold leading-tight sm:text-[2.3rem]">Independent, practical and carefully checked</h2>
          </div>
          <div className="space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
            <p>
              The Pompeii Guide is an independent publication for travellers planning a visit to the archaeological park. We are not the park, a ticket office or a tour operator: our job is to explain how things work so you can decide for yourself.
            </p>
            <p>
              Where facts change — hours, prices, closures — we point you to the official source and say clearly when something needs checking. Some links earn us a commission, which keeps the guide free; it never decides what we recommend.
            </p>
            <p className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-[0.95rem]">
              <Link href="/about/" className="link">About us</Link>
              <Link href="/editorial-policy/" className="link">Editorial policy</Link>
              <Link href="/affiliate-disclosure/" className="link">Affiliate disclosure</Link>
            </p>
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
