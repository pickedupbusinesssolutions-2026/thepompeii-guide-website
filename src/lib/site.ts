/** Site-wide constants. Navigation mirrors the seeded categories/articles (prisma/content). */

export const SITE = {
  name: "The Pompeii Guide",
  shortName: "Pompeii Guide",
  tagline: "Your guide to exploring ancient Pompeii",
  description:
    "Independent guide to visiting Pompeii: tickets, guided tours, opening hours, getting there from Naples, Rome and Sorrento, and what to see in the ruins.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  locale: "en_GB",
  language: "en",
  editorialTeam: "The Pompeii Guide Editorial Team",
  officialParkUrl: "https://pompeiisites.org/en/",
} as const;

/** `bookHref`: header menus link straight to this partner booking page (the article's "Check availability" link) instead of `href`. */
export type NavChild = { label: string; href: string; description?: string; bookHref?: string };

/** Where every ticket guide's "Check availability" button leads (see the booking bar on those articles). Also "Find tickets". */
export const ENTRY_TICKET_BOOKING = "/book/entry-ticket-audio-guide/";
/** The header's "Find tickets" button (desktop and mobile menu): GetYourGuide's Pompeii page. */
export const HEADER_FIND_TICKETS = "https://www.getyourguide.com/en-gb/pompeii-archaeological-site-l685/?partner_id=M17SZQL&cmp=pompeii-menu-button";
/** `href` is the section page; a menu without one (Tickets) only opens its list of booking links. */
/** `bookHref` on a menu without a section page (Tickets): its label goes straight to that booking page. */
export type NavItem = { label: string; href?: string; bookHref?: string; children?: NavChild[] };

/**
 * Categories with no section page of their own: their articles stay published, but /{slug}/ redirects to
 * `to` and nothing links to the hub. Tickets are booked straight from the menu, so only the Tours page is kept.
 */
export const HUBLESS_CATEGORIES: Record<string, string> = { "pompeii-tickets": "/tours/" };

/** Sections kept out of the header menus (their pages and the footer links stay). */
export const HEADER_HIDDEN = new Set(["/travel-guide/", "/pompeii-and-beyond/"]);
export const MAIN_NAV: NavItem[] = [
  {
    label: "Tickets",
    bookHref: HEADER_FIND_TICKETS,
    children: [
      { label: "Ticket prices", href: "/pompeii-tickets/ticket-prices/", bookHref: ENTRY_TICKET_BOOKING, description: "Express and Plus tickets, 2026 prices" },
      { label: "How to buy tickets", href: "/pompeii-tickets/how-to-buy-tickets/", bookHref: ENTRY_TICKET_BOOKING, description: "Official site, ticket offices and booking ahead" },
      { label: "Skip-the-line tickets", href: "/pompeii-tickets/skip-the-line/", bookHref: ENTRY_TICKET_BOOKING, description: "What booking ahead really skips" },
      { label: "Entry ticket with audio guide", href: "/pompeii-tickets/entry-ticket-audio-guide/", bookHref: ENTRY_TICKET_BOOKING, description: "Explore at your own pace" },
      { label: "Free entry & discounts", href: "/pompeii-tickets/free-entry-discounts/", bookHref: ENTRY_TICKET_BOOKING, description: "Free Sundays, under-18s and reduced rates" },
    ],
  },
  {
    label: "Tours",
    href: "/tours/",
    children: [
      { label: "Best Pompeii tours", href: "/tours/best-pompeii-tours/", description: "Our pick of every tour type" },
      { label: "Guided tour", href: "/tours/guided-tour/", description: "Two hours with an archaeologist" },
      { label: "Small group tour", href: "/tours/small-group-tour/", description: "A guide with a smaller group" },
      { label: "Private tour", href: "/tours/private-tour/", description: "A guide for your group only" },
      { label: "Private family tour", href: "/tours/private-family-tour/", description: "Paced for children" },
      { label: "Pompeii & Villa of the Mysteries", href: "/tours/pompeii-and-villa-of-mysteries-tour/", description: "The ruins and the famous villa" },
      { label: "Pompeii & Herculaneum", href: "/tours/pompeii-herculaneum-tour/", description: "Both sites in one day" },
      { label: "From Naples with Vesuvius", href: "/tours/pompeii-from-naples/", description: "Pompeii and the crater, with transport" },
      { label: "From Sorrento with Vesuvius", href: "/tours/pompeii-from-sorrento/", description: "Pompeii and the crater, with transport" },
      { label: "Day trip from Rome", href: "/tours/pompeii-from-rome/", description: "A full day by coach" },
      { label: "From the Amalfi Coast", href: "/tours/pompeii-from-amalfi-coast/", description: "Pick-up along the coast" },
      { label: "From Positano", href: "/tours/pompeii-from-positano/", description: "Pick-up in Positano" },
    ],
  },
  {
    label: "Plan Your Visit",
    href: "/plan-your-visit/",
    children: [
      { label: "Opening hours", href: "/plan-your-visit/opening-hours/" },
      { label: "How to get there", href: "/plan-your-visit/how-to-get-there/" },
      { label: "Entrances", href: "/plan-your-visit/entrances/" },
      { label: "Best time to visit", href: "/plan-your-visit/best-time-to-visit/" },
      { label: "How long to spend", href: "/plan-your-visit/how-long-to-spend/" },
      { label: "Map & walking route", href: "/plan-your-visit/map/" },
      { label: "First-time visitor tips", href: "/plan-your-visit/visitor-tips/" },
      { label: "Accessibility", href: "/plan-your-visit/accessibility/" },
      { label: "Pompeii FAQs", href: "/plan-your-visit/faqs/" },
    ],
  },
  {
    label: "What to See",
    href: "/what-to-see/",
    children: [
      { label: "The Forum", href: "/what-to-see/forum/" },
      { label: "Villa of the Mysteries", href: "/what-to-see/villa-of-the-mysteries/" },
      { label: "The body casts", href: "/what-to-see/body-casts/" },
      { label: "Amphitheatre & theatres", href: "/what-to-see/amphitheatre/" },
      { label: "Frescoes & mosaics", href: "/what-to-see/frescoes-mosaics/" },
      { label: "The Lupanar", href: "/what-to-see/lupanar-brothel/" },
      { label: "House of the Faun", href: "/what-to-see/house-of-the-faun/" },
      { label: "History of Pompeii", href: "/what-to-see/history/" },
      { label: "Mount Vesuvius", href: "/what-to-see/mount-vesuvius/" },
    ],
  },
  {
    label: "Travel Guide",
    href: "/travel-guide/",
    children: [
      { label: "From Naples", href: "/plan-your-visit/naples-to-pompeii/" },
      { label: "From Rome", href: "/plan-your-visit/rome-to-pompeii/" },
      { label: "From Sorrento", href: "/plan-your-visit/sorrento-to-pompeii/" },
      { label: "From the Amalfi Coast", href: "/plan-your-visit/amalfi-coast-to-pompeii/" },
      { label: "Pompeii itinerary", href: "/travel-guide/pompeii-itinerary/" },
      { label: "Pompeii with kids", href: "/plan-your-visit/visiting-with-kids/" },
      { label: "Hotels near Pompeii", href: "/plan-your-visit/hotels-nearby/" },
    ],
  },
  {
    label: "Pompeii & Beyond",
    href: "/pompeii-and-beyond/",
    children: [
      { label: "Pompeii and Vesuvius", href: "/pompeii-and-vesuvius/" },
      { label: "Pompeii or Herculaneum", href: "/plan-your-visit/pompeii-vs-herculaneum/" },
      { label: "Pompeii and the Amalfi Coast", href: "/plan-your-visit/amalfi-coast-to-pompeii/" },
      { label: "Day trips", href: "/pompeii-day-trips/" },
    ],
  },
];

export const FOOTER_ABOUT: NavChild[] = [
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
  { label: "Editorial policy", href: "/editorial-policy/" },
  { label: "Affiliate disclosure", href: "/affiliate-disclosure/" },
  { label: "Privacy policy", href: "/privacy-policy/" },
  { label: "Terms and conditions", href: "/terms-and-conditions/" },
];

/** First path segments that can never be a category or root-level article slug. */
export const RESERVED_SLUGS = new Set([
  "admin", "api", "login", "logout", "search", "go", "og", "uploads", "images", "icons", "authors", "page",
  "about", "contact", "editorial-policy", "privacy-policy", "terms-and-conditions", "affiliate-disclosure",
  "sitemap.xml", "robots.txt", "rss.xml", "llms.txt", "md", "favicon.ico", "_next",
]);

export const PAGE_SIZE = 24;

/** Contextual CTA shown on each category hub (AffiliateLink keys; hidden if the link is missing/inactive). */
export const CATEGORY_CTA: Record<string, { key: string; title: string; text: string; label: string }> = {
  "pompeii-tickets": { key: "pompeii-tickets", title: "Pompeii tickets", text: "Compare current ticket options, entry times and availability before you go.", label: "See ticket options" },
  "tours": { key: "pompeii-guided-tours", title: "Guided tours of Pompeii", text: "Small-group and private tours with licensed guides — check dates, languages and what's included.", label: "Compare tours" },
  "plan-your-visit": { key: "pompeii-tickets", title: "Ready to book?", text: "Check ticket options and availability for your date.", label: "View availability" },
  "what-to-see": { key: "pompeii-guided-tours", title: "See it with a guide", text: "A good guide turns the ruins into a city. Compare guided tour options.", label: "Check tour options" },
  "travel-guide": { key: "naples-pompeii-day-trip", title: "Pompeii day trips", text: "Prefer not to handle trains and tickets yourself? Compare day trips with transport included.", label: "Compare day trips" },
  "pompeii-and-beyond": { key: "pompeii-vesuvius-tour", title: "Pompeii & Vesuvius in one day", text: "Combined tours with transport between the ruins and the crater trail.", label: "See combined tours" },
};
