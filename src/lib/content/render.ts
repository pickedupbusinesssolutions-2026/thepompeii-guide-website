import "server-only";
import { SITE } from "@/lib/site";
import { slugify } from "@/lib/utils";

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
export function renderArticleHtml(html: string, affiliates: AffiliateMap) {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const siteHost = new URL(SITE.url).host;

  let out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = decode(inner.replace(/<[^>]+>/g, "")).trim();
    let id = slugify(text) || "section";
    for (let i = 2; used.has(id); i++) id = `${slugify(text) || "section"}-${i}`;
    used.add(id);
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

  // A pros box directly followed by a cons box is shown side by side.
  out = out.replace(/(<aside data-box="pros">[\s\S]*?<\/aside>)(<aside data-box="cons">[\s\S]*?<\/aside>)/g, '<div class="proscons">$1$2</div>');

  out = out.replace(/<img /g,'<img loading="lazy" decoding="async" ');
  out = out.replace(/<table>/g, '<div class="table-scroll" role="region" aria-label="Table, scroll sideways on small screens" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>");

  return { html: out, toc };
}

/** Category intro HTML: same treatment, no TOC. */
export function renderIntroHtml(html: string | null | undefined, affiliates: AffiliateMap) {
  return html ? renderArticleHtml(html, affiliates).html : "";
}
