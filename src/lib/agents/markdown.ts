import "server-only";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import { db } from "@/lib/db";
import { SITE, HUBLESS_CATEGORIES, FOOTER_ABOUT } from "@/lib/site";
import { HUBS, type HubBlock } from "@/lib/content/hubs";
import { getLiveLink, liveHub } from "@/lib/content/live-links";
import { TICKET_BLOCKS, TICKET_GUIDES } from "@/lib/content/tickets-page";
import { getTicketFaqs } from "@/lib/content/ticket-faqs";
import { ESSENTIALS, HOME_FACTS, IN_BRIEF, TICKET_CHOICES } from "@/lib/content/home";
import { getAffiliateMap, getArticleByPath, getArticlesByPaths, getCategoryArticles, getCategoryBySlug, visibleWhere } from "@/lib/content/queries";
import { renderArticleHtml } from "@/lib/content/render";
import { readFaqs } from "@/lib/content/article-props";
import { getPublishedProducts } from "@/lib/tickets/queries";
import { getBookingUrls } from "@/lib/tickets/booking-urls";
import { absoluteUrl, toHref } from "@/lib/utils";
import { campaignSuffix, withCampaign } from "@/lib/tickets/campaign";

/** Booking links get the page's campaign code ending (-home, -tours, …), as the browser does on the HTML pages. */
function withPageCampaign(md: string, suffix: string | null) {
  return md.replace(/\]\((https:\/\/[^)\s]*[?&]cmp=[^)\s]*)\)/g, (_m, url: string) => `](${withCampaign(url, suffix)})`);
}

/**
 * Plain Markdown versions of the site's pages, for AI agents and other tools that ask for `Accept: text/markdown`
 * (see proxy.ts) or read /llms.txt. Same facts as the HTML pages, without the layout, scripts and styling.
 */

const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced", emDelimiter: "*" });
td.use(gfm);
td.remove(["script", "style", "noscript", "iframe", "form", "button"]);
// Images become plain alt text: agents can't see them, and it keeps the file small.
td.addRule("img", { filter: "img", replacement: (_c, node) => ((node as HTMLElement).getAttribute("alt") ? `*${(node as HTMLElement).getAttribute("alt")}*` : "") });
// Relative links become absolute, so a link still works when the Markdown is read on its own.
td.addRule("absLinks", {
  filter: (node) => node.nodeName === "A" && !!(node as HTMLElement).getAttribute("href"),
  replacement: (content, node) => {
    const href = (node as HTMLElement).getAttribute("href")!;
    const text = content.trim();
    if (!text) return "";
    return href.startsWith("#") ? text : `[${text}](${absoluteUrl(href)})`;
  },
});

export function htmlToMarkdown(html: string) {
  return td.turndown(html).replace(/\n{3,}/g, "\n\n").trim();
}

const link = (title: string, href: string) => `[${title}](${absoluteUrl(href)})`;
const faqMd = (faqs: { q: string; a: string }[], title = "Frequently asked questions") =>
  faqs.length ? [`## ${title}`, ...faqs.map((f) => `### ${f.q.trim()}\n\n${f.a.trim()}`)].join("\n\n") : "";
const factsMd = (facts: { label: string; value: string; note?: string }[]) => facts.map((f) => `- **${f.label}:** ${f.value}${f.note ? ` (${f.note})` : ""}`).join("\n");
const footer = () =>
  `---\n\n${SITE.name} is an independent visitor guide, not the archaeological park or a tour operator. Booking links are affiliate links: we may earn a commission at no extra cost to you.\n\nSite index for AI agents: ${absoluteUrl("/llms.txt")}`;

async function productsMd(limit?: number) {
  const products = (await getPublishedProducts()).slice(0, limit);
  if (!products.length) return "";
  return [
    "## Pompeii tickets and tours we recommend",
    products
      .map((p) => {
        const price = p.priceFrom != null ? ` — from ${p.currency === "EUR" || !p.currency ? "€" : `${p.currency} `}${String(p.priceFrom)}${p.priceUnit ? ` ${p.priceUnit}` : ""}` : "";
        const bits = [p.duration, p.cancellation].filter(Boolean).join(" · ");
        return `- [${p.title}](${absoluteUrl(p.bookHref)})${price}${bits ? ` (${bits})` : ""}${p.shortDescription ? `: ${p.shortDescription}` : ""}`;
      })
      .join("\n"),
    `Compare them side by side: ${absoluteUrl("/tickets-and-tours/")}`,
  ].join("\n\n");
}

export async function homeMarkdown() {
  const guides = await getArticlesByPaths([...new Set([...TICKET_CHOICES.map((c) => c.path), ...ESSENTIALS.map((e) => e.path)])]);
  const choices = TICKET_CHOICES.filter((c) => guides.has(c.path));
  const essentials = ESSENTIALS.filter((e) => guides.has(e.path));
  return [
    `# Pompeii Tickets, Tours & Visitor Guide 2027`,
    `> ${SITE.description}`,
    `## Pompeii at a glance\n\n${factsMd(HOME_FACTS)}`,
    await productsMd(6),
    choices.length &&
      `## Which Pompeii ticket is right for you?\n\n${choices.map((c) => `- **${c.name}** — from ${c.price}${c.unit ? ` ${c.unit}` : ""}. ${c.text} Best for: ${c.bestFor}. ${link(c.linkLabel, toHref(guides.get(c.path)!.path))}`).join("\n")}`,
    essentials.length && `## Planning essentials\n\n${essentials.map((e) => `- **${e.title}: ${e.fact}.** ${e.text} ${link("Read the guide", toHref(guides.get(e.path)!.path))}`).join("\n")}`,
    `## ${IN_BRIEF.title}\n\n${IN_BRIEF.paragraphs.join("\n\n")}\n\n${factsMd(IN_BRIEF.facts)}`,
    `## Sections of the guide\n\n${await sectionsList()}`,
    footer(),
  ]
    .filter(Boolean)
    .join("\n\n");
}

async function sectionsList() {
  const cats = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, navLabel: true, slug: true, description: true } });
  return [
    `- ${link("Compare Pompeii tickets and tours", "/tickets-and-tours/")}`,
    ...cats.filter((c) => !HUBLESS_CATEGORIES[c.slug]).map((c) => `- ${link(c.navLabel || c.name, toHref(c.slug))}${c.description ? `: ${c.description.replace(/<[^>]+>/g, "").trim()}` : ""}`),
  ].join("\n");
}

function blockMd(b: HubBlock) {
  const head = `## ${b.title}${b.intro ? `\n\n${b.intro}` : ""}`;
  if (b.kind === "tips") return `${head}\n\n${b.items.map((t) => `- **${t.title}.** ${t.text}${t.href ? ` ${link(t.linkLabel || "Read more", t.href)}` : ""}`).join("\n")}`;
  if (b.kind === "steps") return `${head}\n\n${b.items.map((s) => `- **${s.time}:** ${s.text}`).join("\n")}${b.note ? `\n\n${b.note}` : ""}`;
  const row = (r: string[]) => `| ${r.map((x) => x.replace(/\|/g, "\\|")).join(" | ")} |`;
  return `${head}\n\n${row(b.head)}\n${row(b.head.map(() => "---"))}\n${b.rows.map(row).join("\n")}${b.note ? `\n\n${b.note}` : ""}`;
}

async function categoryMarkdown(slug: string) {
  const c = await getCategoryBySlug(slug);
  if (!c || HUBLESS_CATEGORIES[c.slug]) return null;
  const hub = HUBS[c.slug] && liveHub(HUBS[c.slug], await getLiveLink());
  const { items } = await getCategoryArticles(c.id, 1);
  const label = c.navLabel || c.name;
  if (!hub) {
    return [`# ${c.seoTitle || label}`, c.description ? htmlToMarkdown(c.description) : "", `## Guides\n\n${items.map((a) => `- ${link(a.title, toHref(a.path))}: ${a.excerpt}`).join("\n")}`, footer()]
      .filter(Boolean)
      .join("\n\n");
  }
  const grouped = await getArticlesByPaths(hub.groups.flatMap((g) => g.guides.map((x) => x.path)));
  const inGroups = new Set([...grouped.values()].map((a) => a.path));
  const others = items.filter((a) => !inGroups.has(a.path));
  const blocks = [...(hub.blocksBefore ?? []), ...hub.blocks].map(blockMd);
  return [
    `# ${hub.h1}`,
    hub.lead,
    `## Quick facts\n\n${factsMd(hub.facts)}`,
    c.slug === "tours" ? await productsMd() : "",
    ...hub.groups
      .map((g) => {
        const list = g.guides.filter((x) => grouped.has(x.path));
        return list.length ? `## ${g.title}${g.intro ? `\n\n${g.intro}` : ""}\n\n${list.map((x) => `- ${link(grouped.get(x.path)!.title, toHref(grouped.get(x.path)!.path))}: ${x.blurb}`).join("\n")}` : "";
      })
      .filter(Boolean),
    ...blocks,
    faqMd(hub.faqs, hub.faqTitle),
    others.length ? `## More guides in ${label}\n\n${others.map((a) => `- ${link(a.title, toHref(a.path))}: ${a.excerpt}`).join("\n")}` : "",
    footer(),
  ]
    .filter(Boolean)
    .join("\n\n");
}

async function articleMarkdown(path: string) {
  const a = await getArticleByPath(path);
  if (!a) return null;
  const [affiliates, bookUrls] = await Promise.all([getAffiliateMap(), getBookingUrls()]);
  const { html } = renderArticleHtml(a.content, affiliates, bookUrls);
  const updated = a.contentUpdatedAt ?? a.publishedAt;
  const out = [
    `# ${a.title}`,
    [
      `Section: ${link(a.category.navLabel || a.category.name, toHref(a.category.slug))}`,
      a.author ? `By ${a.author.name}` : "",
      updated ? `Updated ${updated.toISOString().slice(0, 10)}` : "",
      `Web page: ${absoluteUrl(toHref(a.path))}`,
    ]
      .filter(Boolean)
      .join(" · "),
    a.summary ? `> **Quick answer:** ${a.summary}` : `> ${a.excerpt}`,
    htmlToMarkdown(html),
    faqMd(readFaqs(a.faqs)),
    footer(),
  ]
    .filter(Boolean)
    .join("\n\n");
  return withPageCampaign(out, campaignSuffix(toHref(a.path), a.category.slug));
}

/** Markdown for a page path ("" is the homepage), or null when there is no such page. */
export async function pageMarkdown(segments: string[]) {
  let clean = segments.filter(Boolean);
  if (!clean.length) return withPageCampaign(await homeMarkdown(), "home");
  if (clean.length === 1 && clean[0] === "tickets-and-tours") {
    const [guides, faqs] = await Promise.all([getArticlesByPaths(TICKET_GUIDES.guides.map((g) => g.path)), getTicketFaqs()]);
    const list = TICKET_GUIDES.guides.flatMap((g) => (guides.has(g.path) ? [`- ${link(guides.get(g.path)!.title, toHref(guides.get(g.path)!.path))}: ${g.blurb}`] : []));
    const md = ["# Pompeii Tickets 2027: Prices, Types & Tours Compared", await productsMd(), ...TICKET_BLOCKS.map(blockMd), list.length ? `## ${TICKET_GUIDES.title}\n\n${list.join("\n")}` : "", faqMd(faqs), footer()];
    return withPageCampaign(md.filter(Boolean).join("\n\n"), campaignSuffix("/tickets-and-tours/"));
  }
  if (clean.length === 3 && clean[1] === "page") clean = [clean[0]]; // a section's page 2, 3… → the section
  if (clean.length === 1) {
    const cat = await categoryMarkdown(clean[0]);
    if (cat) return withPageCampaign(cat, campaignSuffix(toHref(clean[0])));
  }
  return articleMarkdown(clean.join("/"));
}

/** /llms.txt: what the site is and where its main pages are (https://llmstxt.org). */
export async function llmsTxt() {
  const [cats, articles] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, navLabel: true, slug: true } }),
    db.article.findMany({
      where: { ...visibleWhere(), noIndex: false },
      select: { title: true, path: true, excerpt: true, categoryId: true },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
    }),
  ]);
  const md = (href: string) => absoluteUrl(href);
  const sections = cats.map((c) => {
    const list = articles.filter((a) => a.categoryId === c.id);
    if (!list.length) return "";
    const head = HUBLESS_CATEGORIES[c.slug] ? `## ${c.navLabel || c.name}` : `## ${c.navLabel || c.name}\n\nSection page: ${md(toHref(c.slug))}`;
    return `${head}\n\n${list.map((a) => `- [${a.title}](${md(toHref(a.path))}): ${a.excerpt}`).join("\n")}`;
  });
  return [
    `# ${SITE.name}`,
    `> ${SITE.description}`,
    `${SITE.name} is an independent English-language guide to visiting the Pompeii Archaeological Park near Naples, Italy. It compares official tickets, skip-the-line entry and guided tours, and explains opening hours, getting there, what to see and nearby day trips. It is not the archaeological park or a tour operator; booking links are affiliate links to partners such as GetYourGuide.`,
    `Every page is also available as Markdown: request it with the header \`Accept: text/markdown\`.`,
    `## Main pages\n\n- [Home](${md("/")}): tickets, tours and visitor essentials at a glance\n- [Compare tickets and tours](${md("/tickets-and-tours/")}): every ticket and tour with prices, length and what is included`,
    ...sections.filter(Boolean),
    `## About this guide\n\n${FOOTER_ABOUT.map((p) => `- [${p.label}](${md(p.href)})`).join("\n")}`,
  ].join("\n\n");
}
