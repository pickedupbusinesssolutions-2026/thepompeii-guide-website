/**
 * Converts the owner's Google Docs articles (exported as HTML) into seed articles.
 * Drive folders: "Ticket articles" → tickets/, "Plan your visit articles" → plan/, "What to see articles" → see/.
 *
 *   1. In Google Drive, export each doc as HTML:
 *      https://docs.google.com/document/d/<DOC_ID>/export?format=html  → save as <folder>/<file-key>.html
 *   2. npx tsx scripts/import-drive-docs.ts <folder-containing-tickets-plan-see>
 *   3. Review the diff of prisma/content/drive-articles.json, then deploy. The seed creates missing articles and
 *      refreshes Drive articles nobody has edited in the admin (see `replaces` in the JSON).
 *
 * What it does, so the site keeps one consistent structure:
 *   - "SEO Title / Meta Description / URL" lines → seoTitle / seoDescription (and the target URL map)
 *   - "Quick answer:" → the short-answer box; "… at a Glance" table → Quick facts
 *   - "Top Tickets" boxes and GetYourGuide widgets → product-card blocks rendered from Admin → Tickets & tours
 *   - GetYourGuide product links → /go/p/<product>/ (sponsored, click-counted)
 *   - links to /tours/… → our /pompeii-tickets/… and /pompeii-tours/… URLs; links to pages that don't exist yet are unlinked
 *   - "Frequently Asked Questions" → FAQ block (+ FAQPage schema); "Related Guides" → related articles
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parseDocument } from "htmlparser2";
import type { ChildNode, Element } from "domhandler";
import { TICKET_PRODUCTS } from "../prisma/content/ticket-products";

import { PLAN } from "../prisma/content/plan";
import { SIGHTS } from "../prisma/content/sights";
import { TRAVEL } from "../prisma/content/travel";
import { BEYOND } from "../prisma/content/beyond";
import { TICKETS_TOURS } from "../prisma/content/tickets-tours";
import { CATEGORIES } from "../prisma/content/categories";

type Category = "pompeii-tickets" | "pompeii-tours" | "plan-your-visit" | "what-to-see";
type Target = { category: Category; slug: string; date: string; featured?: boolean };

/** Drive folder (sub-folder of the export directory) for each category. */
const FOLDER: Record<Category, string> = { "pompeii-tickets": "tickets", "pompeii-tours": "tickets", "plan-your-visit": "plan", "what-to-see": "see" };

/** Export file name (without .html) → where the article lives on this site. */
const DOCS: Record<string, Target> = {
  // ── Plan your visit (Drive: "Plan your visit articles"); slug = the doc's own URL line
  "opening-hours": { category: "plan-your-visit", slug: "opening-hours", date: "2026-11-28" },
  "how-to-get-there": { category: "plan-your-visit", slug: "how-to-get-there", date: "2026-11-28" },
  "best-time-to-visit": { category: "plan-your-visit", slug: "best-time-to-visit", date: "2026-11-28" },
  "how-long-to-spend": { category: "plan-your-visit", slug: "how-long-to-spend", date: "2026-11-28" },
  accessibility: { category: "plan-your-visit", slug: "accessibility", date: "2026-11-28" },
  entrances: { category: "plan-your-visit", slug: "entrances", date: "2026-11-28" },
  "map-walking-route": { category: "plan-your-visit", slug: "map", date: "2026-11-28" },
  "visitor-tips": { category: "plan-your-visit", slug: "visitor-tips", date: "2026-11-28" },
  "visiting-with-kids": { category: "plan-your-visit", slug: "visiting-with-kids", date: "2026-11-28" },
  "is-pompeii-worth-visiting": { category: "plan-your-visit", slug: "worth-visiting", date: "2026-11-28" },
  "where-is-pompeii": { category: "plan-your-visit", slug: "where-is-pompeii", date: "2026-11-28" },
  "naples-to-pompeii": { category: "plan-your-visit", slug: "naples-to-pompeii", date: "2026-11-28", featured: true },
  "rome-to-pompeii": { category: "plan-your-visit", slug: "rome-to-pompeii", date: "2026-11-28" },
  "sorrento-to-pompeii": { category: "plan-your-visit", slug: "sorrento-to-pompeii", date: "2026-11-28" },
  "amalfi-positano-salerno": { category: "plan-your-visit", slug: "amalfi-coast-to-pompeii", date: "2026-11-28" },
  "pompeii-or-herculaneum": { category: "plan-your-visit", slug: "pompeii-vs-herculaneum", date: "2026-11-28", featured: true },
  "hotels-near-pompeii": { category: "plan-your-visit", slug: "hotels-nearby", date: "2026-11-28" },
  "official-website": { category: "plan-your-visit", slug: "official-website", date: "2026-11-28" },
  "pompeii-faqs": { category: "plan-your-visit", slug: "faqs", date: "2026-11-28" },
  // ── What to see (Drive: "What to see articles")
  forum: { category: "what-to-see", slug: "forum", date: "2026-11-28", featured: true },
  "villa-of-the-mysteries": { category: "what-to-see", slug: "villa-of-the-mysteries", date: "2026-11-28" },
  "pompeii-bodies": { category: "what-to-see", slug: "body-casts", date: "2026-11-28" },
  "amphitheatre-theatres": { category: "what-to-see", slug: "amphitheatre", date: "2026-11-28" },
  lupanar: { category: "what-to-see", slug: "lupanar-brothel", date: "2026-11-28" },
  "frescoes-mosaics": { category: "what-to-see", slug: "frescoes-mosaics", date: "2026-11-28" },
  graffiti: { category: "what-to-see", slug: "graffiti", date: "2026-11-28" },
  "history-of-pompeii": { category: "what-to-see", slug: "history", date: "2026-11-28" },
  "mount-vesuvius": { category: "what-to-see", slug: "mount-vesuvius", date: "2026-11-28" },
  "pompeii-today": { category: "what-to-see", slug: "pompeii-today", date: "2026-11-28" },
  // ── Tickets & tours (Drive: "Ticket articles"); the docs' URL lines point at /tours/…, mapped here
  "ticket-prices-2026": { category: "pompeii-tickets", slug: "ticket-prices", date: "2026-11-19", featured: true },
  "how-to-buy": { category: "pompeii-tickets", slug: "how-to-buy-tickets", date: "2026-11-19", featured: true },
  "skip-the-line": { category: "pompeii-tickets", slug: "skip-the-line", date: "2026-11-19" },
  "free-entry-discounts": { category: "pompeii-tickets", slug: "free-entry-discounts", date: "2026-11-19" },
  "entry-ticket-audio-guide": { category: "pompeii-tickets", slug: "entry-ticket-audio-guide", date: "2026-11-17" },
  "best-tours-compared": { category: "pompeii-tours", slug: "best-pompeii-tours", date: "2026-11-21", featured: true },
  "guided-tour-archaeologist": { category: "pompeii-tours", slug: "guided-tour", date: "2026-11-17", featured: true },
  "small-group-tour": { category: "pompeii-tours", slug: "small-group-tour", date: "2026-11-20" },
  "private-tour": { category: "pompeii-tours", slug: "private-tour", date: "2026-11-21" },
  "private-family-tour": { category: "pompeii-tours", slug: "private-family-tour", date: "2026-11-21" },
  "villa-mysteries-tour": { category: "pompeii-tours", slug: "pompeii-and-villa-of-mysteries-tour", date: "2026-11-21" },
  "pompeii-herculaneum-tour": { category: "pompeii-tours", slug: "pompeii-herculaneum-tour", date: "2026-11-21" },
  "vesuvius-from-naples": { category: "pompeii-tours", slug: "pompeii-from-naples", date: "2026-11-21" },
  "vesuvius-from-sorrento": { category: "pompeii-tours", slug: "pompeii-from-sorrento", date: "2026-11-21" },
  "day-trip-rome-vesuvius": { category: "pompeii-tours", slug: "pompeii-from-rome", date: "2026-11-21" },
  "tour-from-amalfi-coast": { category: "pompeii-tours", slug: "pompeii-from-amalfi-coast", date: "2026-11-21" },
  "tour-from-positano": { category: "pompeii-tours", slug: "pompeii-from-positano", date: "2026-11-21" },
};

/**
 * Starter pages that a Drive article replaces (the seed archives them and 301-redirects old → new).
 * Keep in sync with SUPERSEDED in prisma/seed.ts.
 */
const REPLACED_BY: Record<string, string> = {
  "/pompeii-tickets/official-tickets/": "/pompeii-tickets/how-to-buy-tickets/",
  "/pompeii-tickets/guided-tours/": "/pompeii-tours/guided-tour/",
  "/pompeii-tours/guided-tours/": "/pompeii-tours/guided-tour/",
  "/pompeii-tours/private-tours/": "/pompeii-tours/private-tour/",
  "/pompeii-tours/family-tours/": "/pompeii-tours/private-family-tour/",
  "/travel-guide/from-naples/": "/plan-your-visit/naples-to-pompeii/",
  "/travel-guide/from-rome/": "/plan-your-visit/rome-to-pompeii/",
  "/travel-guide/from-sorrento/": "/plan-your-visit/sorrento-to-pompeii/",
  "/travel-guide/pompeii-travel-tips/": "/plan-your-visit/visitor-tips/",
  "/travel-guide/pompeii-with-kids/": "/plan-your-visit/visiting-with-kids/",
  "/pompeii-and-herculaneum/": "/plan-your-visit/pompeii-vs-herculaneum/",
  "/pompeii-and-amalfi-coast/": "/plan-your-visit/amalfi-coast-to-pompeii/",
  "/what-to-see/pompeii-forum/": "/what-to-see/forum/",
  "/what-to-see/ancient-theatres/": "/what-to-see/amphitheatre/",
  "/what-to-see/plaster-casts/": "/what-to-see/body-casts/",
};

/** Pages that exist on the site besides the Drive articles: starter articles that stay, and the category hubs. */
const SITE_PAGES = new Set<string>([
  ...[...PLAN, ...SIGHTS, ...TRAVEL, ...BEYOND, ...TICKETS_TOURS].map((a) => (a.rootLevel ? `/${a.slug}/` : `/${a.category}/${a.slug}/`)),
  ...CATEGORIES.map((c) => `/${c.slug}/`),
]);

/** Paths the docs link to that live at a different URL on this site. Unlisted, non-existent paths are unlinked. */
const LINK_ALIASES: Record<string, string | null> = {
  "/what-to-see/plaster-casts/": "/what-to-see/body-casts/",
  "/what-to-see/theatres/": "/what-to-see/amphitheatre/",
  "/what-to-see/vesuvius/": "/what-to-see/mount-vesuvius/",
};

/** Where a link to `p` on our own domain should point, or undefined if there is no such page. */
function sitePath(p: string, docUrlMap: Map<string, string>) {
  const direct = docUrlMap.get(p) ?? LINK_ALIASES[p] ?? REPLACED_BY[p];
  if (direct) return direct;
  return SITE_PAGES.has(p) ? p : undefined;
}

const SITE_HOSTS = new Set(["thepompeii-guide.com", "www.thepompeii-guide.com"]);
const productByTourId = new Map(TICKET_PRODUCTS.map((p) => [p.externalId, p.slug]));

const decodeEntities = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&euro;/g, "€")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s: string) => esc(s).replace(/"/g, "&quot;");
const isEl = (n: ChildNode): n is Element => n.type === "tag" || n.type === "style" || n.type === "script";
const kids = (n: ChildNode) => (isEl(n) ? n.children : []);
const textOf = (n: ChildNode): string => (n.type === "text" ? decodeEntities((n as unknown as { data: string }).data) : kids(n).map(textOf).join(""));
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

function realUrl(href: string) {
  const h = decodeEntities(href);
  const m = /^https?:\/\/www\.google\.com\/url\?q=([^&]+)/.exec(h);
  return m ? decodeURIComponent(m[1]) : h;
}

function convertDoc(file: string, html: string, docUrlMap: Map<string, string>, report: Set<string>) {
  const doc = parseDocument(html);
  const all: Element[] = [];
  const walk = (n: ChildNode) => {
    if (isEl(n)) all.push(n);
    kids(n).forEach(walk);
  };
  doc.children.forEach(walk);

  // Classes that make text bold / italic in the Google Docs export.
  const css = all.filter((e) => e.name === "style").map(textOf).join("");
  const bold = new Set<string>();
  const italic = new Set<string>();
  for (const m of css.matchAll(/\.(c\d+)\{([^}]*)\}/g)) {
    if (/font-weight:\s*(700|bold)/.test(m[2])) bold.add(m[1]);
    if (/font-style:\s*italic/.test(m[2])) italic.add(m[1]);
  }
  const body = all.find((e) => e.name === "body");
  if (!body) throw new Error(`${file}: no <body>`);

  const linkTargets: string[] = [];
  const mapLink = (rawHref: string, inner: string): string => {
    if (!clean(inner.replace(/<[^>]+>/g, ""))) return inner.replace(/<[^>]+>/g, "");
    let url: URL;
    try {
      url = new URL(realUrl(rawHref));
    } catch {
      return inner;
    }
    if (url.hostname.endsWith("getyourguide.com")) {
      const id = /-t(\d+)\/?$/.exec(url.pathname)?.[1];
      const slug = id && productByTourId.get(id);
      if (slug) return `<a href="/go/p/${slug}/" rel="sponsored nofollow">${inner}</a>`;
      return `<a href="${escAttr(url.href)}" rel="sponsored nofollow">${inner}</a>`;
    }
    if (SITE_HOSTS.has(url.hostname)) {
      const p = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
      const target = sitePath(p, docUrlMap);
      if (target) {
        linkTargets.push(target);
        return `<a href="${target}">${inner}</a>`;
      }
      report.add(p);
      return inner; // page doesn't exist on the site yet — keep the words, drop the link
    }
    return `<a href="${escAttr(url.href)}">${inner}</a>`;
  };

  const inline = (n: ChildNode): string => {
    if (n.type === "text") return esc(decodeEntities((n as unknown as { data: string }).data));
    if (!isEl(n)) return "";
    if (n.name === "br") return "<br>";
    if (n.name === "img") return "";
    const inner = n.children.map(inline).join("");
    if (n.name === "a" && n.attribs.href) return mapLink(n.attribs.href, inner);
    if (n.name === "sup" || n.name === "sub") return `<${n.name}>${inner}</${n.name}>`;
    const cls = (n.attribs.class ?? "").split(/\s+/);
    let out = inner;
    if (n.name === "span" && clean(inner)) {
      if (cls.some((c) => italic.has(c))) out = `<em>${out}</em>`;
      if (cls.some((c) => bold.has(c))) out = `<strong>${out}</strong>`;
    }
    return out;
  };
  const unbold = (h: string) => h.replace(/<\/?strong>/g, "");
  const inlineOf = (e: Element) => clean(e.children.map(inline).join("")).replace(/<\/strong><strong>/g, "").replace(/<\/em><em>/g, "");

  // Flatten the body into a list of blocks.
  const blocks = body.children.filter(isEl);
  const meta: Record<string, string> = {};
  let title = "";
  let summary = "";
  const out: string[] = [];
  const quickFacts: { label: string; value: string }[] = [];
  const faqs: { q: string; a: string }[] = [];
  const related: string[] = [];
  let mode: "body" | "faq" | "related" = "body";
  let skipUntilTable = false;

  const tableRows = (t: Element) => {
    const rows: Element[] = [];
    const collect = (n: ChildNode) => {
      if (isEl(n) && n.name === "tr") rows.push(n);
      else kids(n).forEach(collect);
    };
    collect(t);
    return rows.map((r) => r.children.filter(isEl).filter((c) => c.name === "td" || c.name === "th"));
  };
  const cellHtml = (c: Element) =>
    c.children
      .filter(isEl)
      .map((p) => inlineOf(p))
      .filter(Boolean)
      .join("<br>");

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const text = clean(textOf(b));

    if (b.name === "p") {
      const m = /^(SEO Title|Meta Description|URL):\s*(.*)$/.exec(text);
      if (m) {
        meta[m[1]] = m[2].trim();
        continue;
      }
    }
    if (b.name === "h1" && !title) {
      title = text;
      continue;
    }
    if (!summary && b.name === "p" && /^Quick answer:/i.test(text)) {
      summary = text.replace(/^Quick answer:\s*/i, "");
      continue;
    }
    if (b.name === "p" && /^Related Guides$/i.test(text)) {
      mode = "related";
      continue;
    }
    if (mode === "related") {
      const html = inlineOf(b);
      for (const m of html.matchAll(/href="(\/[^"]+)"/g)) related.push(m[1].replace(/^\/|\/$/g, ""));
      continue;
    }
    if (/^h[2-6]$/.test(b.name) && /^Frequently Asked Questions$/i.test(text)) {
      mode = "faq";
      continue;
    }
    if (mode === "faq") {
      if (b.name === "h2") mode = "body";
      else {
        if (/^h[3-6]$/.test(b.name) && text) faqs.push({ q: text, a: "" });
        else if (b.name === "p" && text && faqs.length) faqs[faqs.length - 1].a = clean(`${faqs[faqs.length - 1].a} ${text}`);
        continue;
      }
    }

    if (b.name === "table") {
      const rows = tableRows(b);
      const raw = text;
      if (/Top Tickets/i.test(raw)) {
        const ids = [...new Set([...b.children.map((c) => textOf(c))].join(" ").match(/-t(\d+)\//g) ?? [])];
        const html = b.children.map(inline).join("");
        const slugs = [...new Set([...html.matchAll(/href="\/go\/p\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))];
        if (!slugs.length && ids.length) report.add(`${file}: Top Tickets without known products`);
        if (slugs.length) out.push(`<aside data-products="${slugs.join(",")}"></aside>`);
        skipUntilTable = false;
        continue;
      }
      const gyg = /data-gyg-tour-id="(\d+)"/.exec(raw);
      if (gyg) {
        const slug = productByTourId.get(gyg[1]);
        if (slug) out.push(`<aside data-products="${slug}" data-variant="feature"></aside>`);
        else report.add(`${file}: widget for unknown tour ${gyg[1]}`);
        skipUntilTable = false;
        continue;
      }
      const head = rows[0]?.map((c) => clean(textOf(c))) ?? [];
      if (head.length === 2 && /^detail$/i.test(head[0]) && /^what to expect$/i.test(head[1])) {
        for (const r of rows.slice(1)) {
          const [label, value] = r.map((c) => clean(textOf(c)));
          if (label && value) quickFacts.push({ label, value });
        }
        skipUntilTable = false;
        continue;
      }
      if (head[0] === "Tour" && head[1] === "Price from" && file === "best-tours-compared") {
        // The site renders this comparison from the product data, so prices stay in one place.
        out.push(`<aside data-products="all" data-variant="table"></aside>`);
        continue;
      }
      const [hr, ...br] = rows;
      out.push(
        `<table><thead><tr>${hr.map((c) => `<th>${unbold(cellHtml(c))}</th>`).join("")}</tr></thead><tbody>${br
          .map((r) => `<tr>${r.map((c) => `<td>${cellHtml(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`,
      );
      continue;
    }
    if (skipUntilTable) continue;

    if (b.name === "h2" && /at a glance$/i.test(text)) {
      // Becomes the Quick facts box if the next table is a "Detail | What to expect" table.
      const next = blocks.slice(i + 1).find((x) => x.name === "table");
      const head = next ? (tableRows(next)[0] ?? []).map((c) => clean(textOf(c))) : [];
      if (head[0] === "Detail") {
        skipUntilTable = true;
        continue;
      }
    }

    if (/^h[2-6]$/.test(b.name)) {
      if (text) out.push(`<${b.name === "h2" ? "h2" : b.name === "h3" ? "h3" : "h4"}>${unbold(inlineOf(b))}</${b.name === "h2" ? "h2" : b.name === "h3" ? "h3" : "h4"}>`);
      continue;
    }
    if (b.name === "ul" || b.name === "ol") {
      const items = b.children.filter(isEl).filter((li) => li.name === "li").map((li) => `<li>${inlineOf(li)}</li>`).join("");
      const last = out[out.length - 1];
      if (last?.startsWith(`<${b.name}>`)) out[out.length - 1] = last.replace(new RegExp(`</${b.name}>$`), `${items}</${b.name}>`);
      else out.push(`<${b.name}>${items}</${b.name}>`);
      continue;
    }
    if (b.name === "p") {
      const html = inlineOf(b);
      if (clean(html.replace(/<[^>]+>/g, ""))) out.push(`<p>${html}</p>`);
      continue;
    }
    if (b.name === "hr") continue;
    if (text) out.push(`<p>${inlineOf(b)}</p>`);
  }

  const description = decodeEntities(meta["Meta Description"] ?? "");
  const excerpt = description.replace(/\s*(Book now|Visit now|Choose your option)[.!]?\s*$/i, "").trim();
  return {
    title: title.trim(),
    seoTitle: decodeEntities(meta["SEO Title"] ?? "") || undefined,
    seoDescription: description || undefined,
    excerpt: excerpt || description,
    summary: summary || undefined,
    content: out.join("\n"),
    quickFacts: quickFacts.length ? quickFacts : undefined,
    faqs: faqs.filter((f) => f.q && f.a).length ? faqs.filter((f) => f.q && f.a) : undefined,
    related: [...new Set(related)],
    docUrl: meta.URL ?? "",
  };
}

/** Same hash as the seed uses to recognise an unedited article (prisma/seed.ts). */
const contentHash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

function main() {
  const dir = process.argv[2];
  if (!dir || !fs.existsSync(dir)) throw new Error("Usage: npx tsx scripts/import-drive-docs.ts <folder-containing-tickets-plan-see>");
  const order: Category[] = ["pompeii-tickets", "pompeii-tours", "plan-your-visit", "what-to-see"];
  const entries = Object.entries(DOCS).sort(([, a], [, b]) => order.indexOf(a.category) - order.indexOf(b.category));
  const fileOf = (key: string, t: Target) => path.join(dir, FOLDER[t.category], `${key}.html`);

  // First pass: each doc's own URL line → its URL on this site.
  const docUrlMap = new Map<string, string>();
  for (const [key, t] of entries) {
    const html = fs.readFileSync(fileOf(key, t), "utf8");
    const m = /URL:[\s\S]*?thepompeii-guide\.com(\/[a-z0-9/-]+)/.exec(decodeEntities(html.replace(/<[^>]+>/g, " ")));
    if (!m) throw new Error(`${key}: no "URL:" line`);
    const own = m[1].endsWith("/") ? m[1] : `${m[1]}/`;
    const ours = `/${t.category}/${t.slug}/`;
    // Plan / What-to-see docs already name their URL on this site: it must match the mapping above.
    if (FOLDER[t.category] !== "tickets" && own !== ours) throw new Error(`${key}: doc URL ${own} ≠ mapped ${ours}`);
    docUrlMap.set(own, ours);
  }

  // Previous output: an article nobody edited in the admin still holds one of these versions, so the seed may refresh it.
  const outFile = path.join(__dirname, "..", "prisma", "content", "drive-articles.json");
  const previous = new Map<string, { content: string; replaces?: string[] }>(
    fs.existsSync(outFile) ? (JSON.parse(fs.readFileSync(outFile, "utf8")) as { category: string; slug: string; content: string; replaces?: string[] }[]).map((p) => [`${p.category}/${p.slug}`, p]) : [],
  );

  const report = new Set<string>();
  const articles = entries.map(([key, t]) => {
    const html = fs.readFileSync(fileOf(key, t), "utf8");
    const a = convertDoc(key, html, docUrlMap, report);
    const { docUrl: _docUrl, ...rest } = a;
    void _docUrl;
    const prev = previous.get(`${t.category}/${t.slug}`);
    const replaces = [...new Set([...(prev?.replaces ?? []), ...(prev && prev.content !== a.content ? [contentHash(prev.content)] : [])])];
    return {
      source: key,
      category: t.category,
      slug: t.slug,
      featured: !!t.featured,
      publishedAt: `${t.date}T09:00:00.000Z`,
      ...rest,
      ...(replaces.length ? { replaces } : {}),
    };
  });

  fs.writeFileSync(outFile, JSON.stringify(articles, null, 2) + "\n");
  console.log(`Wrote ${articles.length} articles → ${path.relative(process.cwd(), outFile)}`);
  for (const a of articles) {
    const blocks = (a.content.match(/data-products=/g) ?? []).length;
    console.log(`  ${a.category}/${a.slug}  facts:${a.quickFacts?.length ?? 0} faqs:${a.faqs?.length ?? 0} related:${a.related.length} productBlocks:${blocks}`);
  }
  if (report.size) console.log(`\nUnlinked (page not on this site yet):\n  ${[...report].sort().join("\n  ")}`);
}

main();
