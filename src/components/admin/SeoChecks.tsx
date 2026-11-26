"use client";

import { cn } from "@/lib/utils";

type Input = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  slug: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  focusKeyword: string;
  faqCount: number;
  canonical: string;
  summary: string;
};

type Check = { label: string; state: "ok" | "warn" | "info"; detail: string };

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

/** Editorial guidance shown beside the editor. These are checks, not ranking factors. */
export function SeoChecks(p: Input) {
  const t = p.seoTitle || p.title;
  const d = p.seoDescription || p.excerpt;
  const body = text(p.content);
  const words = body ? body.split(" ").length : 0;
  const internal = (p.content.match(/href="\/[a-z]/g) ?? []).length;
  const imagesNoAlt = (p.content.match(/<img(?![^>]*alt="[^"]+")[^>]*>/g) ?? []).length;
  const h2 = (p.content.match(/<h2[\s>]/g) ?? []).length;
  const kw = p.focusKeyword.trim().toLowerCase();

  const checks: Check[] = [
    { label: "SEO title", state: t.length >= 30 && t.length <= 60 ? "ok" : "warn", detail: `${t.length} characters (aim for 30–60 so it isn’t cut off)` },
    { label: "Meta description", state: d.length >= 70 && d.length <= 160 ? "ok" : "warn", detail: `${d.length} characters (aim for 70–160)` },
    { label: "URL slug", state: /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) && p.slug.length <= 60 ? "ok" : "warn", detail: p.slug ? "Short, lowercase, hyphenated" : "Missing" },
    { label: "H1", state: p.title.trim().length >= 5 ? "ok" : "warn", detail: "The title is the page’s single H1" },
    { label: "Section headings", state: h2 >= 2 ? "ok" : "warn", detail: `${h2} H2 heading${h2 === 1 ? "" : "s"} — break long guides into clear sections` },
    { label: "Direct answer", state: p.summary.trim() ? "ok" : "info", detail: p.summary.trim() ? "Short answer box filled" : "Optional: a 1–3 sentence answer helps readers and answer engines" },
    { label: "Featured image", state: p.featuredImage ? "ok" : "info", detail: p.featuredImage ? "Set" : "Optional — a branded cover is used until you add a licensed photo" },
    { label: "Image alt text", state: (p.featuredImage && !p.featuredImageAlt) || imagesNoAlt ? "warn" : "ok", detail: imagesNoAlt ? `${imagesNoAlt} inline image(s) without alt text` : p.featuredImage && !p.featuredImageAlt ? "Featured image has no alt text" : "All images described" },
    { label: "Internal links", state: internal >= 2 ? "ok" : "warn", detail: `${internal} link${internal === 1 ? "" : "s"} to other guides (aim for 2+ relevant ones)` },
    { label: "Article length", state: words >= 300 ? "ok" : "info", detail: `${words} words — length is not a ranking factor; cover the question fully` },
    { label: "Focus keyword", state: !kw ? "info" : t.toLowerCase().includes(kw) ? "ok" : "warn", detail: !kw ? "Optional" : t.toLowerCase().includes(kw) ? "Appears in the title" : "Not in the title — fine if the title reads better without it" },
    { label: "FAQ", state: "info", detail: p.faqCount ? `${p.faqCount} question${p.faqCount === 1 ? "" : "s"}` : "Optional — only add genuine questions" },
    { label: "Canonical", state: "ok", detail: p.canonical ? `Custom: ${p.canonical}` : "Self-referencing (automatic)" },
  ];

  const warn = checks.filter((c) => c.state === "warn").length;
  return (
    <div>
      <p className={cn("mb-2 text-xs font-semibold", warn ? "text-amber-700" : "text-green-700")}>{warn ? `${warn} suggestion${warn === 1 ? "" : "s"}` : "Looks good"}</p>
      <ul className="space-y-1.5 text-[0.8rem]">
        {checks.map((c) => (
          <li key={c.label} className="flex gap-2">
            <span aria-hidden="true" className={cn("mt-px font-bold", c.state === "ok" ? "text-green-600" : c.state === "warn" ? "text-amber-600" : "text-stone-400")}>
              {c.state === "ok" ? "✓" : c.state === "warn" ? "!" : "·"}
            </span>
            <span>
              <span className="font-semibold text-stone-800">{c.label}</span> <span className="text-stone-500">— {c.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
