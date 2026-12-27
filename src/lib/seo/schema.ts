import { PUBLISHER, SITE } from "@/lib/site";
import { absoluteUrl, stripHtml } from "@/lib/utils";

/**
 * Schema.org JSON-LD builders. Every value must reflect what is visible on the page:
 * no ratings, reviews, offers or prices are ever emitted.
 */

const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;

/** Contact details come from Admin → Settings, or PUBLISHER when a field is empty there. */
export function organizationSchema(socials: { url: string }[] = [], contact: { email?: string; legalName?: string; legalAddress?: string } = {}) {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE.name,
    ...(contact.legalName && { legalName: contact.legalName }),
    parentOrganization: { "@type": "Organization", name: PUBLISHER.name, url: PUBLISHER.url },
    url: `${SITE.url}/`,
    description: SITE.description,
    logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") },
    ...(contact.email && {
      email: contact.email,
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: contact.email, url: absoluteUrl("/contact/"), availableLanguage: ["English"] },
    }),
    ...(contact.legalAddress && { address: contact.legalAddress }),
    ...(socials.length && { sameAs: socials.map((s) => s.url) }),
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: `${SITE.url}/`,
    name: SITE.name,
    description: SITE.description,
    inLanguage: SITE.language,
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.href) })),
  };
}

export function webPageSchema(p: { name: string; description: string; href: string; type?: "WebPage" | "CollectionPage" | "AboutPage" | "ContactPage" | "SearchResultsPage" | "ProfilePage" }) {
  return {
    "@type": p.type ?? "WebPage",
    "@id": `${absoluteUrl(p.href)}#webpage`,
    url: absoluteUrl(p.href),
    name: p.name,
    description: p.description,
    isPartOf: { "@id": SITE_ID },
    inLanguage: SITE.language,
  };
}

export function itemListSchema(items: { name: string; href: string }[]) {
  return {
    "@type": "ItemList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(it.href), name: it.name })),
  };
}

/** The archaeological park itself — factual identifiers only. */
export const POMPEII_PLACE = {
  "@type": ["TouristAttraction", "LandmarksOrHistoricalBuildings"],
  name: "Pompeii Archaeological Park",
  alternateName: "Parco Archeologico di Pompei",
  url: SITE.officialParkUrl,
  sameAs: ["https://en.wikipedia.org/wiki/Pompeii"],
  address: { "@type": "PostalAddress", addressLocality: "Pompei", addressRegion: "Campania", addressCountry: "IT" },
  geo: { "@type": "GeoCoordinates", latitude: 40.7508, longitude: 14.4869 },
};

export function articleSchema(a: {
  title: string;
  description: string;
  href: string;
  image: string;
  publishedAt: Date | null;
  updatedAt: Date | null;
  authorName: string;
  authorHref?: string | null;
  /** A named writer (Person) rather than the editorial team (Organization). */
  authorIsPerson?: boolean;
  authorImage?: string | null;
  authorSameAs?: string[];
  section: string;
  keywords?: string[];
  schemaType: "ARTICLE" | "BLOG_POSTING" | "TOURIST_ATTRACTION";
  bodyHtml: string;
  attractionName?: string;
}) {
  const url = absoluteUrl(a.href);
  const base = {
    "@type": a.schemaType === "BLOG_POSTING" ? "BlogPosting" : "Article",
    "@id": `${url}#article`,
    headline: a.title.slice(0, 110),
    description: a.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [absoluteUrl(a.image)],
    datePublished: a.publishedAt?.toISOString(),
    dateModified: (a.updatedAt ?? a.publishedAt)?.toISOString(),
    author: {
      "@type": a.authorIsPerson ? "Person" : "Organization",
      name: a.authorName,
      ...(a.authorHref && { url: absoluteUrl(a.authorHref) }),
      ...(a.authorIsPerson && a.authorImage && { image: a.authorImage }),
      ...(a.authorIsPerson && a.authorSameAs?.length && { sameAs: a.authorSameAs }),
    },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": SITE_ID },
    articleSection: a.section,
    inLanguage: SITE.language,
    wordCount: stripHtml(a.bodyHtml).split(" ").length,
    ...(a.keywords?.length && { keywords: a.keywords.join(", ") }),
  };
  if (a.schemaType !== "TOURIST_ATTRACTION") return { ...base, about: { "@id": `${SITE.url}/#pompeii` } };
  return {
    ...base,
    about: {
      "@type": "TouristAttraction",
      name: a.attractionName || a.title,
      containedInPlace: { "@id": `${SITE.url}/#pompeii` },
    },
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function pompeiiPlaceNode() {
  return { ...POMPEII_PLACE, "@id": `${SITE.url}/#pompeii` };
}

/** Wraps nodes into one @graph document. */
export function graph(...nodes: (object | null | undefined | false)[]) {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}
