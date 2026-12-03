import "server-only";
import sanitizeHtml from "sanitize-html";

export const BOX_KINDS = ["info", "tip", "warning", "verify", "highlight", "pros", "cons"] as const;
export type BoxKind = (typeof BOX_KINDS)[number];

const KEY_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,89}$/;

/**
 * Allow-list sanitizer for article / category HTML produced by the admin editor.
 * Runs on save, so public pages render pre-cleaned semantic HTML with zero client JS.
 * Only semantic tags are allowed: no div/span soup, no inline styles, no scripts, no event handlers.
 */
export function sanitizeArticleHtml(dirty: string) {
  return sanitizeHtml(dirty, {
    allowedTags: [
      "h2", "h3", "h4", "p", "br", "hr", "strong", "em", "u", "s", "mark", "sub", "sup", "abbr",
      "ul", "ol", "li", "blockquote", "cite", "a", "img", "figure", "figcaption", "aside",
      "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td", "colgroup", "col",
    ],
    allowedAttributes: {
      a: ["href", "title", "rel", "data-aff"],
      img: ["src", "alt", "width", "height"],
      aside: ["data-box", "data-cta", "data-title", "data-text", "data-label", "data-products", "data-variant", "data-labels", "data-gyg-tour", "data-gyg-cmp"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      col: ["span"],
      abbr: ["title"],
      ol: ["start"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2",
      b: "strong",
      i: "em",
      a: (tagName, attribs) => {
        const out: Record<string, string> = {};
        const aff = attribs["data-aff"];
        if (aff && KEY_RE.test(aff)) {
          out["data-aff"] = aff; // resolved to /go/<key>/ at render time
          return { tagName, attribs: out };
        }
        out.href = attribs.href ?? "";
        if (attribs.title) out.title = attribs.title;
        const rel = (attribs.rel ?? "").split(/\s+/).filter((r) => ["sponsored", "nofollow", "ugc"].includes(r));
        if (rel.length) out.rel = rel.join(" ");
        return { tagName, attribs: out };
      },
      img: (tagName, attribs) => {
        const out: Record<string, string> = { src: attribs.src ?? "", alt: attribs.alt ?? "" };
        if (/^\d{1,5}$/.test(attribs.width ?? "")) out.width = attribs.width;
        if (/^\d{1,5}$/.test(attribs.height ?? "")) out.height = attribs.height;
        return { tagName, attribs: out };
      },
      aside: (tagName, attribs) => {
        const out: Record<string, string> = {};
        if (attribs["data-products"] !== undefined) {
          // Ticket product block: comma-separated product slugs (or "all"), rendered as cards at view time.
          const slugs = attribs["data-products"].split(",").map((x) => x.trim()).filter((x) => SLUG_RE.test(x)).slice(0, 12);
          out["data-products"] = slugs.join(",");
          const variant = attribs["data-variant"];
          if (variant === "feature" || variant === "table" || variant === "widget") out["data-variant"] = variant;
          // The doc's wording for each product ("|"-separated) and a GetYourGuide widget's tour id + campaign code.
          if (attribs["data-labels"]) out["data-labels"] = attribs["data-labels"].replace(/[<>"]/g, "").slice(0, 600);
          if (/^\d{1,9}$/.test(attribs["data-gyg-tour"] ?? "")) out["data-gyg-tour"] = attribs["data-gyg-tour"];
          if (/^[a-z0-9-]{1,80}$/i.test(attribs["data-gyg-cmp"] ?? "")) out["data-gyg-cmp"] = attribs["data-gyg-cmp"];
          return { tagName, attribs: out };
        }
        if (attribs["data-cta"] !== undefined) {
          const key = attribs["data-cta"];
          out["data-cta"] = KEY_RE.test(key) ? key : "";
          for (const k of ["data-title", "data-text", "data-label"] as const) if (attribs[k]) out[k] = attribs[k].slice(0, 400);
          return { tagName, attribs: out };
        }
        const kind = attribs["data-box"];
        out["data-box"] = (BOX_KINDS as readonly string[]).includes(kind) ? kind : "info";
        return { tagName, attribs: out };
      },
    },
  });
}

/** Strip all tags — for plain-text fields. Entities are decoded because React escapes again on output. */
export function plainText(input: string) {
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
