import type { HubBlock, HubGroup } from "@/lib/content/hubs";

/**
 * Editorial content of /tickets-and-tours/, the main "Pompeii tickets" page. Facts come from our own ticket guides;
 * the official prices were checked against pompeiisites.org on 27 December 2026.
 */

export const TICKET_BLOCKS: HubBlock[] = [
  {
    kind: "table",
    id: "official-prices",
    title: "Official Pompeii ticket prices 2027",
    intro: "Set by the Archaeological Park of Pompeii and valid from 1 January 2027. These are entry-only prices: no guide and no audio guide.",
    head: ["Ticket", "Full price", "What it covers"],
    rows: [
      ["Single ticket", "€26", "Pompeii, Oplontis, Boscoreale and the Stabiae sites, one entry to each within 30 days"],
      ["Reduced, EU 18 to 24", "€2", "The same sites, with ID"],
      ["Under 18", "Free", "Any nationality, with ID"],
      ["Single site", "€8", "Boscoreale, Oplontis or the Stabiae museum"],
      ["MyPompeii card", "€45", "All the park's sites for one year"],
    ],
    note: "You cannot leave a site and re-enter it on the same ticket. Entry is free for everyone on the first Sunday of the month.",
  },
  {
    kind: "table",
    id: "what-changed",
    title: "What happened to Pompeii Express and Plus?",
    intro: "Both end on 31 December 2026. From 1 January 2027 there is one ticket for everyone, so there is nothing to choose between.",
    head: ["", "From 1 January 2027", "Until 31 December 2026"],
    rows: [
      ["Main tickets", "Single ticket €26", "Express €20 or Plus €25"],
      ["All sites together", "Included, valid for 30 days", "€30, valid for 3 days"],
      ["Entries", "One to each site", "One"],
      ["Reduced rate, EU 18 to 24", "€2", "€2"],
      ["Under 18", "Free", "Free"],
      ["Name and ID", "Required", "Required"],
    ],
    note: "Visiting the Villa of the Mysteries? It needed a Plus ticket in 2026. From 1 January 2027 there is no separate Plus ticket to buy.",
  },
  {
    kind: "table",
    id: "where-to-buy",
    title: "Where to buy Pompeii tickets",
    intro: "There are three ways to buy. Booking ahead is the safe choice, because entry is capped at 20,000 people a day.",
    head: ["Where", "Good for", "Keep in mind"],
    rows: [
      ["Official site (Vivaticket)", "The lowest price, €26 from 1 January 2027", "Tickets cannot be changed or refunded once issued"],
      ["Booking site", "Adding an audio guide or a guide, and free cancellation on many options", "Costs more than a bare entry ticket"],
      ["Ticket office at the gate", "Quiet winter days and last-minute plans", "Only if places are left, and you queue to buy first"],
    ],
    note: "Every ticket carries the visitor's name, so book with the name on your ID and bring it with you.",
  },
];

export const TICKET_GUIDES: HubGroup = {
  id: "ticket-guides",
  title: "Pompeii ticket guides",
  intro: "The details behind each choice, from who enters free to what skip-the-line really means.",
  guides: [
    { path: "pompeii-tickets/ticket-prices", blurb: "Every official price for 2027, with reduced rates, children's prices and what a tour adds." },
    { path: "pompeii-tickets/how-to-buy-tickets", blurb: "The official site, booking sites and the gate compared, and how far ahead to book." },
    { path: "pompeii-tickets/skip-the-line", blurb: "Which queue you skip with a pre-booked ticket, and which one nobody skips." },
    { path: "pompeii-tickets/entry-ticket-audio-guide", blurb: "Timed entry with commentary on your phone, for exploring at your own pace." },
    { path: "pompeii-tickets/free-entry-discounts", blurb: "Who enters free, who pays €2 and what proof to bring." },
    { path: "plan-your-visit/official-website", blurb: "How to recognise the official seller and book there." },
  ],
};

/** Questions shown on the page; the answers are read from the published guide, so they always match it. */
export const TICKET_FAQ_PICKS: { path: string; questions: string[] }[] = [
  { path: "pompeii-tickets/ticket-prices", questions: ["Have Pompeii ticket prices changed for 2027?", "What happened to Pompeii Express and Pompeii Plus?", "Do EU citizens get a discount at Pompeii?"] },
  { path: "pompeii-tickets/how-to-buy-tickets", questions: ["Which Pompeii ticket should I buy?", "How far ahead should you book?", "Can you buy Pompeii tickets at the gate?", "Do Pompeii tickets have a name on them?"] },
  { path: "pompeii-tickets/skip-the-line", questions: ["Is there a fast-track lane at Pompeii?"] },
];
