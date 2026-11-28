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

export type NavChild = { label: string; href: string; description?: string };
export type NavItem = { label: string; href: string; children?: NavChild[] };

export const MAIN_NAV: NavItem[] = [
  {
    label: "Tickets",
    href: "/pompeii-tickets/",
    children: [
      { label: "Ticket prices", href: "/pompeii-tickets/ticket-prices/", description: "Express and Plus tickets, 2026 prices" },
      { label: "How to buy tickets", href: "/pompeii-tickets/how-to-buy-tickets/", description: "Official site, ticket offices and booking ahead" },
      { label: "Skip-the-line tickets", href: "/pompeii-tickets/skip-the-line/", description: "What booking ahead really skips" },
      { label: "Entry ticket with audio guide", href: "/pompeii-tickets/entry-ticket-audio-guide/", description: "Explore at your own pace" },
      { label: "Free entry & discounts", href: "/pompeii-tickets/free-entry-discounts/", description: "Free Sundays, under-18s and reduced rates" },
      { label: "Compare tickets & tours", href: "/tickets-and-tours/", description: "Every option side by side" },
    ],
  },
  {
    label: "Tours",
    href: "/pompeii-tours/",
    children: [
      { label: "Best Pompeii tours", href: "/pompeii-tours/best-pompeii-tours/", description: "Our pick of every tour type" },
      { label: "Guided tour", href: "/pompeii-tours/guided-tour/", description: "Two hours with an archaeologist" },
      { label: "Private tours", href: "/pompeii-tours/private-tour/", description: "A guide for your group only" },
      { label: "Pompeii & Herculaneum", href: "/pompeii-tours/pompeii-herculaneum-tour/", description: "Both sites in one day" },
      { label: "Day trips from Naples", href: "/pompeii-tours/pompeii-from-naples/", description: "Pompeii and Vesuvius with transport" },
      { label: "Day trips from Rome", href: "/pompeii-tours/pompeii-from-rome/", description: "A full day by coach" },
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
  "sitemap.xml", "robots.txt", "rss.xml", "favicon.ico", "_next",
]);

export const PAGE_SIZE = 12;

/** Contextual CTA shown on each category hub (AffiliateLink keys; hidden if the link is missing/inactive). */
export const CATEGORY_CTA: Record<string, { key: string; title: string; text: string; label: string }> = {
  "pompeii-tickets": { key: "pompeii-tickets", title: "Pompeii tickets", text: "Compare current ticket options, entry times and availability before you go.", label: "See ticket options" },
  "pompeii-tours": { key: "pompeii-guided-tours", title: "Guided tours of Pompeii", text: "Small-group and private tours with licensed guides — check dates, languages and what's included.", label: "Compare tours" },
  "plan-your-visit": { key: "pompeii-tickets", title: "Ready to book?", text: "Check ticket options and availability for your date.", label: "View availability" },
  "what-to-see": { key: "pompeii-guided-tours", title: "See it with a guide", text: "A good guide turns the ruins into a city. Compare guided tour options.", label: "Check tour options" },
  "travel-guide": { key: "naples-pompeii-day-trip", title: "Pompeii day trips", text: "Prefer not to handle trains and tickets yourself? Compare day trips with transport included.", label: "Compare day trips" },
  "pompeii-and-beyond": { key: "pompeii-vesuvius-tour", title: "Pompeii & Vesuvius in one day", text: "Combined tours with transport between the ruins and the crater trail.", label: "See combined tours" },
};
