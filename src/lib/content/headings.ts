import { slugify } from "@/lib/utils";

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** Heading anchor ids exactly as the public page creates them (unique, in document order). Shared by rendering and photo placement. */
export function headingIdFactory() {
  const used = new Set<string>();
  return (inner: string) => {
    const text = decode(inner.replace(/<[^>]+>/g, "")).trim();
    const base = slugify(text) || "section";
    let id = base;
    for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
    used.add(id);
    return { id, text };
  };
}

/** Headings exactly as the editor stores them (no attributes); the same pattern the public renderer uses. */
export const HEADING_RE = /<h([23])>([\s\S]*?)<\/h\1>/g;

export type HeadingSection = { id: string; text: string; level: 2 | 3; html: string };

/** H2/H3 headings with the HTML that follows each one (up to the next heading of the same or higher level). */
export function headingSections(html: string): HeadingSection[] {
  const nextId = headingIdFactory();
  const heads = [...html.matchAll(HEADING_RE)].map((m) => ({
    level: Number(m[1]) as 2 | 3,
    start: m.index!,
    end: m.index! + m[0].length,
    ...nextId(m[2]),
  }));
  return heads.map((h, i) => {
    const stop = heads.slice(i + 1).find((n) => n.level <= h.level);
    return { id: h.id, text: h.text, level: h.level, html: html.slice(h.end, stop ? stop.start : html.length) };
  });
}
