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
      { label: "Official tickets", href: "/pompeii-tickets/official-tickets/", description: "Buying direct from the park" },
      { label: "Skip-the-line tickets", href: "/pompeii-tickets/skip-the-line/", description: "Timed entry and what it really skips" },
      { label: "Tickets with a guide", href: "/pompeii-tickets/guided-tours/", description: "Entry bundled with a guided visit" },
      { label: "Combined tickets", href: "/pompeii-tickets/combined-tickets/", description: "Pompeii plus other Vesuvian sites" },
    ],
  },
  {
    label: "Tours",
    href: "/pompeii-tours/",
    children: [
      { label: "Guided tours", href: "/pompeii-tours/guided-tours/", description: "Small-group walking tours" },
      { label: "Private tours", href: "/pompeii-tours/private-tours/", description: "A guide for your group only" },
      { label: "Family tours", href: "/pompeii-tours/family-tours/", description: "Shorter routes for children" },
      { label: "Night tours", href: "/pompeii-tours/night-tours/", description: "Evening openings and events" },
    ],
  },
  {
    label: "Plan Your Visit",
    href: "/plan-your-visit/",
    children: [
      { label: "Opening hours", href: "/plan-your-visit/opening-hours/" },
      { label: "How to get there", href: "/plan-your-visit/how-to-get-there/" },
      { label: "Best time to visit", href: "/plan-your-visit/best-time-to-visit/" },
      { label: "How long to spend", href: "/plan-your-visit/how-long-to-spend/" },
      { label: "Accessibility", href: "/plan-your-visit/accessibility/" },
      { label: "Facilities", href: "/plan-your-visit/facilities/" },
    ],
  },
  {
    label: "What to See",
    href: "/what-to-see/",
    children: [
      { label: "The Forum", href: "/what-to-see/pompeii-forum/" },
      { label: "House of the Faun", href: "/what-to-see/house-of-the-faun/" },
      { label: "The theatres", href: "/what-to-see/ancient-theatres/" },
      { label: "Villa of the Mysteries", href: "/what-to-see/villa-of-the-mysteries/" },
      { label: "Temple of Apollo", href: "/what-to-see/temple-of-apollo/" },
      { label: "The plaster casts", href: "/what-to-see/plaster-casts/" },
    ],
  },
  {
    label: "Travel Guide",
    href: "/travel-guide/",
    children: [
      { label: "From Naples", href: "/travel-guide/from-naples/" },
      { label: "From Rome", href: "/travel-guide/from-rome/" },
      { label: "From Sorrento", href: "/travel-guide/from-sorrento/" },
      { label: "Pompeii itinerary", href: "/travel-guide/pompeii-itinerary/" },
      { label: "Travel tips", href: "/travel-guide/pompeii-travel-tips/" },
      { label: "Pompeii with kids", href: "/travel-guide/pompeii-with-kids/" },
    ],
  },
  {
    label: "Pompeii & Beyond",
    href: "/pompeii-and-beyond/",
    children: [
      { label: "Pompeii and Vesuvius", href: "/pompeii-and-vesuvius/" },
      { label: "Pompeii and Herculaneum", href: "/pompeii-and-herculaneum/" },
      { label: "Pompeii and the Amalfi Coast", href: "/pompeii-and-amalfi-coast/" },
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
