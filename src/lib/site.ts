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

/** Who runs the site. Used wherever Admin → Settings leaves a field empty; anything saved there wins. */
export const PUBLISHER = {
  name: "Pickedup Business Solutions",
  url: "https://pickedup.in/",
  address: "Puducherry, India",
  email: "pickedupbusinesssolutions@gmail.com",
} as const;

/** `bookHref`: header menus link straight to this partner booking page (the article's "Check availability" link) instead of `href`. */
export type NavChild = { label: string; href: string; description?: string; bookHref?: string };

/** Where every ticket guide's "Check availability" button leads (see the booking bar on those articles). Also "Find tickets". */
export const ENTRY_TICKET_BOOKING = "/book/entry-ticket-audio-guide/";
/** The header's "Find tickets" button (desktop and mobile menu): GetYourGuide's Pompeii page. */
export const HEADER_FIND_TICKETS = "https://www.getyourguide.com/en-gb/pompeii-archaeological-site-l685/?partner_id=M17SZQL&cmp=pompeii-menu-button";
/** `href` is the section page; a menu without one (Tickets) only opens its list of booking links. */
/** `bookHref` on a menu without a section page (Tickets): its label goes straight to that booking page. */
/** `footerOnly`: listed in the footer, not in the header menus. */
export type NavItem = { label: string; href?: string; bookHref?: string; footerOnly?: boolean; children?: NavChild[] };

/**
 * Categories with no section page of their own: their articles stay published, but /{slug}/ redirects to
 * the page given here (also when the category itself was deleted) and nothing links to the hub.
 */
export const HUBLESS_CATEGORIES: Record<string, string> = { "pompeii-tickets": "/tickets-and-tours/" };

export const MAIN_NAV: NavItem[] = [
  {
    // Straight to the partner booking pages. `href` is the matching guide on this site.
    label: "Tickets",
    bookHref: HEADER_FIND_TICKETS,
    children: [
      { label: "Entry Ticket + Audio Guide", href: "/tours/entry-ticket-audio-guide/", bookHref: "https://www.getyourguide.com/pompeii-campania-l156880/pompeii-entry-ticket-with-audio-guide-t69330/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "Guided Tour", href: "/tours/guided-tour/", bookHref: "https://www.getyourguide.com/en-gb/pompeii-campania-l156880/pompeii-entry-ticket-and-guided-tour-with-an-archaeologist-t161715/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "Small Group Tour", href: "/tours/small-group-tour/", bookHref: "https://www.getyourguide.com/pompeii-campania-l156880/pompeii-2-hour-small-group-tour-with-an-archaeologist-t248952/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "Private Tour", href: "/tours/private-tour/", bookHref: "https://www.getyourguide.com/pompeii-campania-l156880/pompeii-2-hour-private-tour-with-an-archaeologist-guide-t36105/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "Private Family Tour", href: "/tours/private-family-tour/", bookHref: "https://www.getyourguide.com/pompeii-campania-l156880/pompeii-2-hour-private-family-tour-with-an-archaeologist-guide-t127733/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "Pompeii + Villa of Mysteries", href: "/tours/pompeii-and-villa-of-mysteries-tour/", bookHref: "https://www.getyourguide.com/pompeii-campania-l156880/pompeii-with-an-archaeologist-exclusive-small-group-tour-t546578/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "Pompeii + Herculaneum", href: "/tours/pompeii-herculaneum-tour/", bookHref: "https://www.getyourguide.com/pompeii-campania-l156880/pompeii-small-group-pompeii-and-herculaneum-tour-t220821/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "From Naples", href: "/tours/pompeii-from-naples/", bookHref: "https://www.getyourguide.com/naples-l162/from-naples-pompeii-and-vesuvius-guided-day-trip-with-lunch-t165716/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "From Rome", href: "/tours/pompeii-from-rome/", bookHref: "https://www.getyourguide.com/rome-l33/pompeii-and-vesuvius-volcano-full-day-trip-from-rome-t10453/?partner_id=M17SZQL&cmp=pompeii-menu" },
      { label: "From Sorrento", href: "/tours/pompeii-from-sorrento/", bookHref: "https://www.getyourguide.com/sorrento-l391/from-sorrento-pompeii-and-vesuvius-guided-tour-with-lunch-t602633/?partner_id=M17SZQL&cmp=pompeii-menu" },
    ],
  },
  {
    label: "Pompeii Tours",
    href: "/tours/",
    children: [
      { label: "Skip the line Tickets", href: "/tours/skip-the-line/" },
      { label: "Entry Ticket + Audio Guide", href: "/tours/entry-ticket-audio-guide/" },
      { label: "Guided Tour", href: "/tours/guided-tour/" },
      { label: "Small Group Tour", href: "/tours/small-group-tour/" },
      { label: "Private Tour", href: "/tours/private-tour/" },
      { label: "Pompeii + Villa of Mysteries", href: "/tours/pompeii-and-villa-of-mysteries-tour/" },
      { label: "Pompeii + Herculaneum", href: "/tours/pompeii-herculaneum-tour/" },
      { label: "Pompeii from Naples", href: "/tours/pompeii-from-naples/" },
      { label: "Pompeii from Rome", href: "/tours/pompeii-from-rome/" },
      { label: "Pompeii from Sorrento", href: "/tours/pompeii-from-sorrento/" },
    ],
  },
  {
    label: "Plan Your Visit",
    href: "/plan-your-visit/",
    children: [
      { label: "Opening hours", href: "/plan-your-visit/opening-hours/" },
      { label: "Best time to visit", href: "/plan-your-visit/best-time-to-visit/" },
      { label: "How to Reach", href: "/plan-your-visit/how-to-get-there/" },
      { label: "Entrances", href: "/plan-your-visit/entrances/" },
      { label: "Rome to Pompeii", href: "/plan-your-visit/rome-to-pompeii/" },
      { label: "Naples to Pompeii", href: "/plan-your-visit/naples-to-pompeii/" },
      { label: "Official Website", href: "/plan-your-visit/official-website/" },
      { label: "FAQs", href: "/plan-your-visit/faqs/" },
      { label: "Pompeii map", href: "/plan-your-visit/map/" },
      { label: "Visitor tips", href: "/plan-your-visit/visitor-tips/" },
      { label: "Accessibility", href: "/plan-your-visit/accessibility/" },
      { label: "Pompeii with kids", href: "/plan-your-visit/visiting-with-kids/" },
    ],
  },
  {
    label: "What to See",
    href: "/what-to-see/",
    children: [
      { label: "Forum", href: "/what-to-see/forum/" },
      { label: "Amphitheatre", href: "/what-to-see/amphitheatre/" },
      { label: "Lupanar", href: "/what-to-see/lupanar-brothel/" },
      { label: "Frescoes", href: "/what-to-see/frescoes-mosaics/" },
      { label: "Villa of the Mysteries", href: "/what-to-see/villa-of-the-mysteries/" },
      { label: "Graffiti", href: "/what-to-see/graffiti/" },
      { label: "Body Casts", href: "/what-to-see/body-casts/" },
      { label: "Mount Vesuvius", href: "/what-to-see/mount-vesuvius/" },
    ],
  },
  {
    label: "Travel Guide",
    footerOnly: true,
    children: [
      { label: "From Naples", href: "/plan-your-visit/naples-to-pompeii/" },
      { label: "From Rome", href: "/plan-your-visit/rome-to-pompeii/" },
      { label: "From Sorrento", href: "/plan-your-visit/sorrento-to-pompeii/" },
      { label: "From the Amalfi Coast", href: "/plan-your-visit/amalfi-coast-to-pompeii/" },
      { label: "Pompeii with kids", href: "/plan-your-visit/visiting-with-kids/" },
      { label: "Hotels near Pompeii", href: "/plan-your-visit/hotels-nearby/" },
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
  "admin", "api", "login", "logout", "search", "go", "og", "uploads", "downloads", "images", "icons", "authors", "page",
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
