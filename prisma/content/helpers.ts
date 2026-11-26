/** Helpers for writing seed articles as clean semantic HTML (same markup the admin editor produces). */

export type SeedArticle = {
  category: string; // category slug
  slug: string;
  rootLevel?: boolean;
  title: string;
  excerpt: string;
  summary?: string;
  content: string;
  quickFacts?: { label: string; value: string }[];
  faqs?: { q: string; a: string }[];
  sources?: { title: string; url: string; note?: string }[];
  tags?: string[];
  featured?: boolean;
  schemaType?: "ARTICLE" | "BLOG_POSTING" | "TOURIST_ATTRACTION";
  seoTitle?: string;
  seoDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string;
  cta?: { key: string; title: string; text: string; label: string };
  related?: string[]; // article paths
};

export const verify = (html: string) => `<aside data-box="verify"><p>${html}</p></aside>`;
export const tip = (html: string) => `<aside data-box="tip"><p>${html}</p></aside>`;
export const info = (html: string) => `<aside data-box="info"><p>${html}</p></aside>`;
export const warn = (html: string) => `<aside data-box="warning"><p>${html}</p></aside>`;
export const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;
export const ext = (href: string, text: string) => `<a href="${href}">${text}</a>`;
export const cta = (key: string, title: string, text: string, label: string) =>
  `<aside data-cta="${key}" data-title="${title}" data-text="${text}" data-label="${label}"></aside>`;
export const table = (head: string[], rows: string[][]) =>
  `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;

export const SRC = {
  park: { title: "Pompeii Archaeological Park — official website", url: "https://pompeiisites.org/en/", note: "hours, tickets, closures and visitor rules" },
  eav: { title: "EAV — Circumvesuviana and regional bus operator", url: "https://www.eavsrl.it/", note: "timetables and fares" },
  trenitalia: { title: "Trenitalia", url: "https://www.trenitalia.com/en.html", note: "regional and high-speed trains" },
  italo: { title: "Italo", url: "https://www.italotreno.com/en", note: "high-speed trains Rome–Naples" },
  vesuvius: { title: "Vesuvius National Park", url: "https://www.parconazionaledelvesuvio.it/", note: "crater trail access and tickets" },
  unesco: { title: "UNESCO — Archaeological Areas of Pompei, Herculaneum and Torre Annunziata", url: "https://whc.unesco.org/en/list/829/" },
  mann: { title: "National Archaeological Museum of Naples (MANN)", url: "https://mann-napoli.it/en/", note: "original mosaics, frescoes and statues from Pompeii" },
  ministry: { title: "Italian Ministry of Culture", url: "https://cultura.gov.it/" },
  campania: { title: "Campania Artecard", url: "https://www.campaniartecard.it/", note: "regional museum and transport pass" },
};
