import "server-only";
import { SITE } from "@/lib/site";
import { HEADING_RE, headingIdFactory } from "@/lib/content/headings";
import { PHOTO_SIZES, variantAt, variantSrcSet } from "@/lib/images/variants";

export type TocItem = { id: string; text: string; level: 2 | 3 };
export type AffiliateMap = Map<string, { label: string; active: boolean }>;

const ATTR = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1] ?? "";
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const SPONSORED_REL = "sponsored nofollow noopener";

export function affiliateHref(key: string) {
  return `/go/${key}/`;
}

/**
 * Turns stored (already sanitized) editor HTML into the public article body:
 * heading ids + table of contents, affiliate links → /go/<key>/ with rel="sponsored",
 * CTA placeholders → CTA boxes, external links → new tab, images → lazy, tables → scrollable on mobile.
 * Pure string work on trusted, sanitized markup — runs on the server only, no client JS.
 */
export function renderArticleHtml(html: string, affiliates: AffiliateMap, bookUrls?: Map<string, string>) {
  const toc: TocItem[] = [];
  const nextId = headingIdFactory();
  const siteHost = new URL(SITE.url).host;

  let out = html.replace(HEADING_RE, (_m, lvl: string, inner: string) => {
    const { id, text } = nextId(inner);
    toc.push({ id, text, level: Number(lvl) as 2 | 3 });
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });

  // CTA boxes: <aside data-cta="key" data-title="…" data-text="…" data-label="…"></aside>
  out = out.replace(/<aside data-cta="([^"]*)"([^>]*)><\/aside>/g, (_m, key: string, rest: string) => {
    const link = affiliates.get(key);
    if (!key || !link?.active) return "";
    const title = ATTR(rest, "data-title");
    const text = ATTR(rest, "data-text");
    const label = ATTR(rest, "data-label") || escapeAttr(link.label);
    return (
      `<aside class="cta-box" aria-label="${title || "Booking options"}">` +
      (title ? `<p class="cta-title">${title}</p>` : "") +
      (text ? `<p class="cta-text">${text}</p>` : "") +
      `<p class="cta-action"><a href="${affiliateHref(key)}" rel="${SPONSORED_REL}" target="_blank" class="cta-btn">${label}<span class="sr-only"> (opens partner site in a new tab)</span></a></p>` +
      `</aside>`
    );
  });

  // Inline affiliate links.
  out = out.replace(/<a data-aff="([^"]*)">([\s\S]*?)<\/a>/g, (_m, key: string, inner: string) => {
    const link = affiliates.get(key);
    if (!link?.active) return inner;
    return `<a href="${affiliateHref(key)}" rel="${SPONSORED_REL}" target="_blank" class="aff-link">${inner}</a>`;
  });

  // Ticket product links (/book/<slug>/, or the older /go/p/<slug>/ in saved content): sponsored, new tab.
  // A paragraph holding only the link becomes a button.
  out = out.replace(/<a href="\/go\/p\/([a-z0-9-]+\/)"/g, '<a href="/book/$1"');
  out = out.replace(/<a href="(\/book\/[a-z0-9-]+\/)"[^>]*>/g, `<a href="$1" rel="${SPONSORED_REL}" target="_blank" class="aff-link">`);
  out = out.replace(/<p>(?:<strong>)?<a href="(\/book\/[a-z0-9-]+\/)"[^>]*>([\s\S]*?)<\/a>(?:<\/strong>)?<\/p>/g, (_m, href: string, inner: string) =>
    `<p class="cta-action"><a href="${href}" rel="${SPONSORED_REL}" target="_blank" class="cta-btn">${inner.replace(/<\/?strong>/g, "")}<span class="sr-only"> (opens partner site in a new tab)</span></a></p>`,
  );

  // External editorial links open in a new tab; internal links stay as they are.
  out = out.replace(/<a href="(https?:\/\/[^"]+)"([^>]*)>/g, (m, href: string, rest: string) => {
    let host = "";
    try {
      host = new URL(decode(href)).host;
    } catch {
      return m;
    }
    if (host === siteHost || host === `www.${siteHost}`) return m;
    const relMatch = /rel="([^"]*)"/.exec(rest);
    const rel = new Set((relMatch?.[1] ?? "").split(" ").filter(Boolean));
    rel.add("noopener");
    const cleanRest = rest.replace(/\s*rel="[^"]*"/, "");
    return `<a href="${href}"${cleanRest} rel="${[...rel].join(" ")}" target="_blank">`;
  });

  // Files in public/downloads/ are saved to the visitor's device. Done here because the host serves them without our headers.
  out = out.replace(/<a href="(\/downloads\/[a-z0-9.-]+)"/g, '<a href="$1" download');

  // A pros box directly followed by a cons box is shown side by side.
  out = out.replace(/(<aside data-box="pros">[\s\S]*?<\/aside>)(<aside data-box="cons">[\s\S]*?<\/aside>)/g, '<div class="proscons">$1$2</div>');

  // Editor images: lazy, and photos uploaded as a WebP size set get srcset (lib/images/variants.ts).
  out = out.replace(/<img src="([^"]+)"/g, (_m, src: string) => {
    const set = variantSrcSet(src);
    return set
      ? `<img loading="lazy" decoding="async" src="${variantAt(src, 1200)}" srcset="${set}" sizes="${PHOTO_SIZES.inline}"`
      : `<img loading="lazy" decoding="async" src="${src}"`;
  });
  out = out.replace(/<table>/g, '<div class="table-scroll" role="region" aria-label="Table, scroll sideways on small screens" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>");

  // Booking links point at the partner page itself (clicks are counted in the background); unbookable ones keep /book/<slug>/.
  if (bookUrls) out = out.replace(/<a href="\/book\/([a-z0-9-]+)\/"/g, (m, slug: string) => (bookUrls.has(slug) ? `<a href="${escapeAttr(bookUrls.get(slug)!)}"` : m));

  return { html: out, toc };
}

/** Category intro HTML: same treatment, no TOC. Product placeholders are not used in intros. */
export function renderIntroHtml(html: string | null | undefined, affiliates: AffiliateMap, bookUrls?: Map<string, string>) {
  return html ? renderArticleHtml(html, affiliates, bookUrls).html.replace(PRODUCT_BLOCK_RE, "") : "";
}

export type ProductBlockVariant = "grid" | "feature" | "table" | "widget";
/** A GetYourGuide availability widget placed in the article (tour id + campaign code, as in the owner's doc). */
export type GygWidgetRef = { tour: string; cmp: string };
export type BodySegment =
  | { kind: "html"; html: string }
  | { kind: "products"; slugs: string[]; variant: ProductBlockVariant; labels?: string[]; gyg?: GygWidgetRef };

const PRODUCT_BLOCK_RE = /<aside (data-products="[^"]*"[^>]*)>\s*<\/aside>/g;
const attr = (attrs: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(attrs)?.[1];
const unescape = (s: string) => s.replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/**
 * Splits rendered article HTML at product placeholders — <aside data-products="slug,slug" data-variant="grid|feature|table|widget">
 * (data-products="all" = every published product) — so real product blocks can be rendered in their place.
 * Grid blocks may carry data-labels (the doc's wording per product, "|"-separated); widget blocks carry
 * data-gyg-tour / data-gyg-cmp for the GetYourGuide availability widget.
 */
export function splitProductBlocks(html: string): BodySegment[] {
  const segments: BodySegment[] = [];
  let last = 0;
  for (const m of html.matchAll(PRODUCT_BLOCK_RE)) {
    const before = html.slice(last, m.index);
    if (before.trim()) segments.push({ kind: "html", html: before });
    const attrs = m[1];
    const slugs = (attr(attrs, "data-products") ?? "").split(",").map((x) => x.trim()).filter((x) => /^[a-z0-9][a-z0-9-]{0,89}$/.test(x));
    const v = attr(attrs, "data-variant");
    const variant: ProductBlockVariant = v === "feature" || v === "table" || v === "widget" ? v : "grid";
    const tour = attr(attrs, "data-gyg-tour");
    if (variant === "widget" && tour && /^\d{1,9}$/.test(tour)) {
      const cmp = attr(attrs, "data-gyg-cmp") ?? "";
      segments.push({ kind: "products", slugs, variant, gyg: { tour, cmp: /^[a-z0-9-]{0,80}$/i.test(cmp) ? cmp : "" } });
    } else if (slugs.length && variant !== "widget") {
      const labels = attr(attrs, "data-labels");
      segments.push({ kind: "products", slugs, variant, ...(labels ? { labels: unescape(labels).split("|").map((l) => l.trim()) } : {}) });
    }
    last = m.index + m[0].length;
  }
  const rest = html.slice(last);
  if (rest.trim()) segments.push({ kind: "html", html: rest });
  return segments;
}
