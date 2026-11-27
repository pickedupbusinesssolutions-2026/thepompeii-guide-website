import { PHOTO_SIZES, variantAt, variantSrcSet } from "@/lib/images/variants";

export type ArticlePhoto = {
  id: string;
  role: "FEATURED" | "INLINE" | "GALLERY";
  sectionId: string | null;
  shape: "WIDE" | "LANDSCAPE" | "PORTRAIT" | "SQUARE";
  url: string;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string | null;
  credit: string | null;
  source: "PHOTO" | "LICENSED" | "AI_GENERATED";
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Credit shown under the photo. AI-generated pictures are always labelled so they are never mistaken for photographs of the site. */
export function photoCredit(p: Pick<ArticlePhoto, "credit" | "source">) {
  const credit = p.credit?.trim();
  if (p.source === "AI_GENERATED") return credit && /ai/i.test(credit) ? credit : credit ? `${credit} · AI-generated image` : "AI-generated image";
  return credit || null;
}

/** Plain <img> with the pre-made WebP sizes (no runtime image server needed); falls back to the single file. */
export function imgHtml(p: Pick<ArticlePhoto, "url" | "width" | "height" | "alt">, sizes: string) {
  const srcset = variantSrcSet(p.url);
  const dims = p.width && p.height ? ` width="${p.width}" height="${p.height}"` : "";
  return `<img src="${esc(variantAt(p.url, 1200))}"${srcset ? ` srcset="${srcset}" sizes="${sizes}"` : ""}${dims} alt="${esc(p.alt)}" loading="lazy" decoding="async">`;
}

function figure(p: ArticlePhoto, tile = false) {
  const portrait = !tile && (p.shape === "PORTRAIT" || (!!p.width && !!p.height && p.height > p.width));
  const sizes = tile ? PHOTO_SIZES.gallery : portrait ? PHOTO_SIZES.portrait : PHOTO_SIZES.inline;
  const credit = photoCredit(p);
  const cap = p.caption || credit ? `<figcaption>${p.caption ? esc(p.caption) : ""}${credit ? `<span class="photo-credit">${esc(credit)}</span>` : ""}</figcaption>` : "";
  return `<figure class="photo ${tile ? "photo--tile" : portrait ? "photo--portrait" : "photo--wide"}">${imgHtml(p, sizes)}${cap}</figure>`;
}

function block(photos: ArticlePhoto[]) {
  const inline = photos.filter((p) => p.role === "INLINE").map((p) => figure(p)).join("");
  const gallery = photos.filter((p) => p.role === "GALLERY");
  return inline + (gallery.length ? `<div class="photo-gallery" role="group" aria-label="Photo gallery">${gallery.map((p) => figure(p, true)).join("")}</div>` : "");
}

/**
 * Index just after the section's opening text: the first paragraph (or list) that directly follows `from`.
 * Anything else (a box, a table, a sub-heading) keeps the photo right under the heading.
 */
function afterLeadParagraph(html: string, from: number) {
  const rest = html.slice(from);
  const lead = /^\s*<(p|ul|ol)[\s>]/.exec(rest);
  if (!lead) return from;
  const tag = lead[1];
  const re = new RegExp(`<(/?)${tag}[\\s>]`, "g");
  let depth = 0;
  for (const m of rest.matchAll(re)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) {
      const end = rest.indexOf(">", m.index) + 1;
      return from + end;
    }
  }
  return from;
}

/**
 * Places article photos in the rendered body: each section's photos go after the section's first paragraph
 * (heading → introduction → photograph → the rest), photos without a section after the article's first paragraph.
 * Photos whose heading no longer exists are kept at the end instead of being lost.
 */
export function injectPhotos(html: string, photos: ArticlePhoto[]) {
  const body = photos.filter((p) => p.role !== "FEATURED");
  if (!body.length) return html;
  const groups = new Map<string | null, ArticlePhoto[]>();
  for (const p of body) groups.set(p.sectionId, [...(groups.get(p.sectionId) ?? []), p]);

  const inserts: { at: number; html: string }[] = [];
  const orphans: ArticlePhoto[] = [];
  for (const [sectionId, list] of groups) {
    if (sectionId === null) {
      inserts.push({ at: afterLeadParagraph(html, 0), html: block(list) });
      continue;
    }
    const m = new RegExp(`<h([23]) id="${sectionId.replace(/[^a-z0-9-]/g, "")}">[\\s\\S]*?<\\/h\\1>`).exec(html);
    if (!m) orphans.push(...list);
    else inserts.push({ at: afterLeadParagraph(html, m.index + m[0].length), html: block(list) });
  }
  let out = html;
  for (const ins of inserts.sort((a, b) => b.at - a.at)) out = out.slice(0, ins.at) + ins.html + out.slice(ins.at);
  return orphans.length ? out + block(orphans) : out;
}
