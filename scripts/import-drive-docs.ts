/**
 * Converts the owner's Google Docs ticket & tour articles (exported as HTML) into seed articles.
 *
 *   1. In Google Drive, export each doc as HTML:
 *      https://docs.google.com/document/d/<DOC_ID>/export?format=html  → save as <file-key>.html
 *   2. npx tsx scripts/import-drive-docs.ts <folder-with-html-exports>
 *   3. Review the diff of prisma/content/drive-articles.json, then deploy (the seed creates missing articles).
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
import { parseDocument } from "htmlparser2";
import type { ChildNode, Element } from "domhandler";
import { TICKET_PRODUCTS } from "../prisma/content/ticket-products";

type Target = { category: "pompeii-tickets" | "pompeii-tours"; slug: string; date: string; featured?: boolean };

/** Export file name (without .html) → where the article lives on this site. */
const DOCS: Record<string, Target> = {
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

/** Paths the docs link to that live at a different URL on this site. Unlisted, non-existent paths are unlinked. */
const LINK_ALIASES: Record<string, string | null> = {
  "/plan-your-visit/accessibility/": "/plan-your-visit/accessibility/",
  "/plan-your-visit/best-time-to-visit/": "/plan-your-visit/best-time-to-visit/",
  "/plan-your-visit/how-long-to-spend/": "/plan-your-visit/how-long-to-spend/",
  "/plan-your-visit/how-to-get-there/": "/plan-your-visit/how-to-get-there/",
  "/plan-your-visit/opening-hours/": "/plan-your-visit/opening-hours/",
  "/plan-your-visit/naples-to-pompeii/": "/travel-guide/from-naples/",
  "/plan-your-visit/rome-to-pompeii/": "/travel-guide/from-rome/",
  "/plan-your-visit/sorrento-to-pompeii/": "/travel-guide/from-sorrento/",
  "/plan-your-visit/amalfi-coast-to-pompeii/": "/pompeii-and-amalfi-coast/",
  "/plan-your-visit/visiting-with-kids/": "/travel-guide/pompeii-with-kids/",
  "/plan-your-visit/visitor-tips/": "/travel-guide/pompeii-travel-tips/",
  "/plan-your-visit/pompeii-vs-herculaneum/": "/pompeii-and-herculaneum/",
  "/what-to-see/forum/": "/what-to-see/pompeii-forum/",
  "/what-to-see/body-casts/": "/what-to-see/plaster-casts/",
  "/what-to-see/villa-of-the-mysteries/": "/what-to-see/villa-of-the-mysteries/",
  "/what-to-see/mount-vesuvius/": "/pompeii-and-vesuvius/",
};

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
      const target = docUrlMap.get(p) ?? LINK_ALIASES[p];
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
        const slugs = [...new Set([...html.matchAll(/href="\/go\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))];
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

function main() {
  const dir = process.argv[2];
  if (!dir || !fs.existsSync(dir)) throw new Error("Usage: npx tsx scripts/import-drive-docs.ts <folder-with-html-exports>");

  // First pass: each doc's own URL line (/tours/<slug>/) → its URL on this site.
  const docUrlMap = new Map<string, string>();
  for (const [key, t] of Object.entries(DOCS)) {
    const html = fs.readFileSync(path.join(dir, `${key}.html`), "utf8");
    const m = /URL:[\s\S]*?thepompeii-guide\.com(\/[a-z0-9/-]+)/.exec(decodeEntities(html.replace(/<[^>]+>/g, " ")));
    if (!m) throw new Error(`${key}: no "URL:" line`);
    docUrlMap.set(m[1].endsWith("/") ? m[1] : `${m[1]}/`, `/${t.category}/${t.slug}/`);
  }

  const report = new Set<string>();
  const articles = Object.entries(DOCS).map(([key, t]) => {
    const html = fs.readFileSync(path.join(dir, `${key}.html`), "utf8");
    const a = convertDoc(key, html, docUrlMap, report);
    const { docUrl: _docUrl, ...rest } = a;
    void _docUrl;
    return { source: key, category: t.category, slug: t.slug, featured: !!t.featured, publishedAt: `${t.date}T09:00:00.000Z`, ...rest };
  });

  const outFile = path.join(__dirname, "..", "prisma", "content", "drive-articles.json");
  fs.writeFileSync(outFile, JSON.stringify(articles, null, 2) + "\n");
  console.log(`Wrote ${articles.length} articles → ${path.relative(process.cwd(), outFile)}`);
  for (const a of articles) {
    const blocks = (a.content.match(/data-products=/g) ?? []).length;
    console.log(`  ${a.category}/${a.slug}  facts:${a.quickFacts?.length ?? 0} faqs:${a.faqs?.length ?? 0} related:${a.related.length} productBlocks:${blocks}`);
  }
  if (report.size) console.log(`\nUnlinked (page not on this site yet):\n  ${[...report].sort().join("\n  ")}`);
}

main();
