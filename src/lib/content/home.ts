import type { HubBlock, HubFact } from "@/lib/content/hubs";

/** Homepage editorial content (facts taken from our own guides, checked for 2026). */

export const HOME_FACTS: HubFact[] = [
  { label: "Open", value: "Daily 9:00", note: "Except 25 December and 1 January" },
  { label: "Tickets", value: "€26", note: "From 1 January 2027 · Under 18s free" },
  { label: "From Naples", value: "35 min", note: "By Circumvesuviana train" },
  { label: "Time needed", value: "2–3 hours", note: "For the highlights" },
];

export type TicketChoice = { name: string; price: string; unit?: string; text: string; bestFor: string; path: string; linkLabel: string };

/** "Which ticket is right for you?" — links go to our guides (published ones only). */
export const TICKET_CHOICES: TicketChoice[] = [
  {
    name: "Official single ticket",
    price: "€26",
    text: "From 1 January 2027: one entry to Pompeii and to each of the park's other sites within 30 days. No guide, no audio guide.",
    bestFor: "Independent visitors who have done their reading",
    path: "pompeii-tickets/ticket-prices",
    linkLabel: "Official ticket prices",
  },
  {
    name: "Reduced ticket, EU 18 to 24",
    price: "€2",
    text: "The same ticket for EU citizens aged 18 to 24, with ID. Under 18s of any nationality enter free.",
    bestFor: "Young EU visitors and families",
    path: "pompeii-tickets/free-entry-discounts",
    linkLabel: "Who pays less",
  },
  {
    name: "Entry ticket + audio guide",
    price: "€34",
    text: "Reserved entry at your chosen time and an audio guide on your phone. Free cancellation up to 24 hours before.",
    bestFor: "Exploring at your own pace, with the story",
    path: "pompeii-tickets/entry-ticket-audio-guide",
    linkLabel: "See what is included",
  },
  {
    name: "Guided tour with an archaeologist",
    price: "€49",
    text: "Two hours on the highlights with an expert guide, entry ticket included, in groups of up to 20.",
    bestFor: "First-time visitors short on time",
    path: "tours/guided-tour",
    linkLabel: "The guided tour route",
  },
  {
    name: "Private or family tour",
    price: "€300",
    unit: "per group",
    text: "Your own archaeologist for up to five people, at your pace. Family guides specialise in children.",
    bestFor: "Families, couples and special interests",
    path: "tours/private-family-tour",
    linkLabel: "How private tours work",
  },
  {
    name: "Day trip with Vesuvius",
    price: "€97",
    text: "Transport, a guided tour of Pompeii and the climb to the Vesuvius crater, from Rome, Naples or Sorrento.",
    bestFor: "Seeing the ruins and the volcano without planning",
    path: "tours/pompeii-from-naples",
    linkLabel: "Pompeii + Vesuvius from Naples",
  },
];

export type Essential = { title: string; fact: string; text: string; path: string };

/** Planning essentials — each tile links to the full guide (published ones only). */
export const ESSENTIALS: Essential[] = [
  { title: "Opening hours", fact: "9:00 – 7:00 pm in summer", text: "Last entry 5:30 pm from mid-March to mid-October, 3:30 pm in winter. Closed only on 25 December and 1 January.", path: "plan-your-visit/opening-hours" },
  { title: "Getting there", fact: "35 min from Naples", text: "Take the Circumvesuviana to Pompei Scavi-Villa dei Misteri — not the mainline Pompei station, a 15-minute walk away.", path: "plan-your-visit/how-to-get-there" },
  { title: "Best time to visit", fact: "April–May, Sept–Oct", text: "Mild weather and fewer people. Enter at 9:00 to beat the heat and the tour groups; avoid midday in July and August.", path: "plan-your-visit/best-time-to-visit" },
  { title: "Which entrance", fact: "Three gates", text: "Porta Marina is two minutes from the station; Piazza Anfiteatro suits drivers and the mainline train. One ticket works at all three.", path: "plan-your-visit/entrances" },
  { title: "How long to stay", fact: "2–3 hours minimum", text: "Enough for the highlights. Half a day lets you slow down; a full day adds the quieter streets and the villas.", path: "plan-your-visit/how-long-to-spend" },
  { title: "First-timer tips", fact: "Shoes, water, ID", text: "Closed shoes for the Roman paving, water and a hat for the lack of shade, and ID matching the name on your ticket.", path: "plan-your-visit/visitor-tips" },
];

export const BEFORE_YOU_BOOK: HubBlock = {
  kind: "tips",
  id: "before-you-book",
  title: "Things to know before you book",
  intro: "Pompeii's ticket system changes on 1 January 2027. These are the points that catch visitors out.",
  items: [
    { title: "Entry is capped every day", text: "No more than 20,000 visitors are admitted daily, in timed slots. In summer, morning slots sell out days ahead.", href: "/pompeii-tickets/how-to-buy-tickets/", linkLabel: "How to buy tickets" },
    { title: "Every ticket carries a name", text: "Tickets are personal. Bring ID that matches the booking — it can be checked at the gate.", href: "/plan-your-visit/official-website/", linkLabel: "The official site explained" },
    { title: "Official tickets are final", text: "Tickets from the official site cannot be changed or refunded once issued. Our listed tickets and tours can be cancelled free up to 24 hours before.", href: "/pompeii-tickets/ticket-prices/", linkLabel: "Ticket prices" },
    { title: "Skip-the-line has limits", text: "Any pre-booked ticket skips the ticket-office queue, but nobody skips security or the time slot.", href: "/pompeii-tickets/skip-the-line/", linkLabel: "Skip-the-line explained" },
    { title: "Children go free", text: "Under 18s of any nationality enter free and EU citizens aged 18–24 pay €2 — but they still need a ticket.", href: "/pompeii-tickets/free-entry-discounts/", linkLabel: "Free entry & discounts" },
    { title: "Express and Plus are ending", text: "From 1 January 2027 one €26 ticket, valid for 30 days, replaces Pompeii Express and Pompeii Plus. The old tickets are only for visits up to 31 December 2026.", href: "/pompeii-tickets/ticket-prices/", linkLabel: "2027 ticket prices" },
  ],
};

/** "Pompeii in brief": short background that answers what visitors search before they plan. */
export const IN_BRIEF = {
  title: "Pompeii in brief",
  paragraphs: [
    "Pompeii was a prosperous Roman town on the Bay of Naples, home to perhaps 15,000 people, when Mount Vesuvius erupted in AD 79. In about two days it was buried under metres of ash and pumice — and preserved. The city lay hidden for more than 1,600 years until excavation began in 1748.",
    "Today it is an open-air archaeological park in Campania, about 23 km south-east of Naples. Around 44 hectares have been excavated, roughly two-thirds of the ancient city, and new areas are still being uncovered. You walk real Roman streets past houses, bakeries, baths, temples and the plaster casts of the people who did not escape. Nowhere else shows everyday Roman life so completely.",
  ],
  facts: [
    { label: "Location", value: "Campania, southern Italy" },
    { label: "Destroyed", value: "AD 79, by Mount Vesuvius" },
    { label: "Excavated area", value: "About 44 hectares" },
    { label: "Excavation began", value: "1748" },
  ],
  links: [
    { href: "/what-to-see/history/", label: "The history of Pompeii" },
    { href: "/plan-your-visit/worth-visiting/", label: "Is Pompeii worth visiting?" },
    { href: "/plan-your-visit/where-is-pompeii/", label: "Where is Pompeii?" },
  ],
};
