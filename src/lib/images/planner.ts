/**
 * Photo planner: decides how many photographs an article needs, where they go, and what each one should show.
 * Output rows become planned ArticleImage slots (no file yet); editors can change every field before shooting,
 * licensing or generating the pictures.
 *
 * - Count follows the article: roughly one photo per ~400 words of body text, only in sections long enough to carry one.
 * - Subject follows the section: heading first, then the article's own subject, then the section's opening text,
 *   then a rotating set of views for the category — never the same view twice in one article.
 * - Composition varies through the article (wide, architecture, people, detail…), and each brief is written as
 *   "what would a photographer standing here photograph for this section?".
 */
import { headingSections } from "@/lib/content/headings";
import { FALLBACK_KEYS, SUBJECTS, subjectByKey, type Composition, type Subject } from "@/lib/images/subjects";

export type Shape = "WIDE" | "LANDSCAPE" | "PORTRAIT" | "SQUARE";
export type Role = "FEATURED" | "INLINE" | "GALLERY";

export type PlannedPhoto = {
  role: Role;
  sectionId: string | null;
  subject: string;
  shape: Shape;
  brief: string;
  alt: string;
  caption: string | null;
};

/** Generation size per composition shape — what the page shows at 2× density, without wasted pixels. */
export const SHAPE_SPEC: Record<Shape, { ratio: string; size: string; orientation: string; use: string }> = {
  WIDE: { ratio: "16:9", size: "1920 × 1080 px", orientation: "landscape", use: "hero / wide establishing view, full article width" },
  LANDSCAPE: { ratio: "3:2", size: "1800 × 1200 px", orientation: "landscape", use: "standard editorial photo, full article width" },
  PORTRAIT: { ratio: "4:5", size: "1200 × 1500 px", orientation: "portrait", use: "architecture or detail, shown narrower and centred" },
  SQUARE: { ratio: "1:1", size: "1400 × 1400 px", orientation: "square", use: "gallery detail, shown in a grid" },
};

const COMPOSITION: Record<Composition, { shape: Shape; framing: string; lens: string; altPrefix: string }> = {
  establishing: { shape: "WIDE", framing: "a wide establishing view that shows the whole place and its setting, eye level, layered foreground, middle ground and background", lens: "24mm", altPrefix: "Wide view of" },
  landscape: { shape: "WIDE", framing: "a landscape view with a clear sense of distance and place", lens: "35mm", altPrefix: "View of" },
  architecture: { shape: "PORTRAIT", framing: "an architectural photograph with straight verticals and careful framing of the structure, showing scale", lens: "28mm tilt-shift", altPrefix: "" },
  environment: { shape: "LANDSCAPE", framing: "a medium environmental photograph showing the place as visitors experience it, a few visitors small in the frame", lens: "35mm", altPrefix: "" },
  street: { shape: "LANDSCAPE", framing: "a street-level photograph looking along the street, leading lines into the distance", lens: "35mm", altPrefix: "" },
  detail: { shape: "PORTRAIT", framing: "a close-up detail photograph with shallow depth of field, texture and craftsmanship clearly visible", lens: "90mm macro", altPrefix: "Close-up of" },
  transport: { shape: "LANDSCAPE", framing: "a documentary travel photograph of the journey, showing how travellers actually arrive", lens: "35mm", altPrefix: "" },
  people: { shape: "LANDSCAPE", framing: "a candid documentary photograph of visitors in the scene, natural behaviour, nobody looking at the camera", lens: "50mm", altPrefix: "" },
};

const LIGHT = ["soft morning light with long shadows", "bright natural midday Mediterranean light", "warm late-afternoon light"];

/** Broad subjects that describe Pompeii in general rather than one named place. */
const GENERIC = new Set(["frescoes", "street", "season", "itinerary", "entrance", "queue", "booking", "facilities", "night"]);

const NON_VISUAL = /\bfaq|questions|price|prices|cost|worth it|official site|or a booking|vs\.?\b|which (ticket|tour)|discount|refund|cancel/i;

const words = (s: string) => (s.match(/[\p{L}\p{N}’']+/gu) ?? []).length;
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const firstSentence = (s: string) => (/^(.{30,240}?[.!?])(\s|$)/.exec(s)?.[1] ?? s.slice(0, 220)).trim();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Ctx = { title: string; category: string; used: Map<string, number>; usedComp: Set<string>; light: number };

function candidates(text: string) {
  return SUBJECTS.filter((s) => s.match.test(text));
}

/** Pick a subject for a section, avoiding repeats within the article. */
function chooseSubject(ctx: Ctx, heading: string, body: string, articleSubject: Subject | null): Subject {
  // A guide to one sight keeps photographing that sight (different views); other articles move on to what each section is about.
  const sight = ctx.category === "what-to-see";
  const own = articleSubject ? [articleSubject] : [];
  const fromHeading = candidates(heading);
  const specific = fromHeading.filter((s) => !GENERIC.has(s.key));
  const fromBody = candidates(body.split(" ").slice(0, 70).join(" "));
  const pools = sight ? [specific, own, fromHeading, fromBody] : [fromHeading, fromBody, own];
  // The article's own subject may return (with a different view); a heading naming it allows one more.
  const limit = (s: Subject, pool: Subject[]) => (s === articleSubject ? (sight ? 4 : 2) + (pool === fromHeading ? 1 : 0) : 1);
  for (const pool of pools) {
    const pick = pool.find((s) => (ctx.used.get(s.key) ?? 0) < limit(s, pool));
    if (pick) return pick;
  }
  const fallback = FALLBACK_KEYS[ctx.category] ?? FALLBACK_KEYS.default;
  const next = fallback.map(subjectByKey).find((s) => !ctx.used.has(s.key));
  return next ?? subjectByKey(fallback[ctx.used.size % fallback.length]);
}

function chooseComposition(ctx: Ctx, s: Subject, forced?: Composition): Composition {
  if (forced) return forced;
  return s.compositions.find((c) => !ctx.usedComp.has(`${s.key}:${c}`)) ?? s.compositions[0];
}

export function buildBrief(o: { title: string; heading: string | null; subject: Subject; composition: Composition; shape: Shape; context: string; light: string }) {
  const comp = COMPOSITION[o.composition];
  const spec = SHAPE_SPEC[o.shape];
  const scene = o.composition === "detail" && o.subject.detail ? o.subject.detail : o.subject.scene;
  return [
    `Professional travel photograph for the article "${o.title}"${o.heading ? `, section "${o.heading}"` : " (main image)"}.`,
    `Subject: ${scene}.`,
    `Location: ${o.subject.location}.`,
    o.context ? `What the section tells the reader: ${o.context}` : "",
    `Composition: ${comp.framing}; ${spec.orientation} ${spec.ratio}, ${spec.size}.`,
    `Photographic direction: photorealistic documentary travel photography for a premium travel magazine, ${o.light}, realistic shadows, authentic weathered stone, brick and plaster textures, natural colours, realistic depth and perspective, full-frame camera with a ${comp.lens} lens, natural Mediterranean atmosphere.`,
    o.subject.note ? `Note: ${o.subject.note}` : "",
    "People (if any): natural proportions, realistic hands and faces, ordinary modern travellers in casual summer clothing, behaving naturally, no duplicated people.",
    "Accuracy: show the place as it looks today — only the real surviving structures, no reconstructions, no invented buildings, statues or decorations.",
    "Avoid: any text, readable signs, logos or watermarks; illustration, painting or 3D-render looks; HDR or oversaturated colours; plastic skin; floating objects; distorted architecture; fantasy lighting.",
  ]
    .filter(Boolean)
    .join("\n");
}

function altFor(s: Subject, c: Composition) {
  if (c === "detail" && s.detailAlt) return cap(s.detailAlt);
  const prefix = COMPOSITION[c].altPrefix;
  return prefix ? `${prefix} ${s.alt}` : cap(s.alt);
}

/** Two photos of the same subject must not share an alt text: say what differs (the view). */
function uniqueAlt(alt: string, c: Composition, prev: PlannedPhoto[]) {
  if (!prev.some((p) => p.alt === alt)) return alt;
  const view: Record<Composition, string> = {
    establishing: "Wide view:",
    landscape: "View:",
    architecture: "Architecture:",
    environment: "Visitor's view:",
    street: "Street view:",
    detail: "Detail:",
    transport: "On the way:",
    people: "Visitors:",
  };
  return `${view[c]} ${alt.charAt(0).toLowerCase()}${alt.slice(1)}`;
}

function slugFor(ctx: Ctx, s: Subject, c: Composition, taken: Set<string>) {
  const suffix: Partial<Record<Composition, string>> = { detail: "detail", people: "visitors", environment: "visitors", architecture: "architecture" };
  let slug = s.slug;
  if (taken.has(slug)) slug = `${s.slug}-${suffix[c] ?? c}`;
  for (let i = 2; taken.has(slug); i++) slug = `${s.slug}-${i}`;
  taken.add(slug);
  return slug;
}

export function planArticlePhotos(a: { title: string; categorySlug: string; content: string; hasFeatured: boolean }): PlannedPhoto[] {
  const ctx: Ctx = { title: a.title, category: a.categorySlug, used: new Map(), usedComp: new Set(), light: 0 };
  const taken = new Set<string>();
  const sections = headingSections(a.content).filter((s) => s.level === 2);
  const articleSubject = candidates(a.title)[0] ?? null;
  const totalWords = words(plain(a.content));
  const out: PlannedPhoto[] = [];

  const add = (role: Role, sectionId: string | null, heading: string | null, body: string, forced?: Composition) => {
    const subject =
      role === "FEATURED"
        ? articleSubject ?? chooseSubject(ctx, a.title, body, null)
        : role === "GALLERY" && articleSubject
          ? articleSubject
          : chooseSubject(ctx, heading ?? "", body, articleSubject);
    const composition = chooseComposition(ctx, subject, forced);
    const shape: Shape = role === "FEATURED" ? "WIDE" : role === "GALLERY" ? "SQUARE" : COMPOSITION[composition].shape;
    ctx.used.set(subject.key, (ctx.used.get(subject.key) ?? 0) + 1);
    ctx.usedComp.add(`${subject.key}:${composition}`);
    const light = LIGHT[ctx.light++ % LIGHT.length];
    out.push({
      role,
      sectionId,
      subject: slugFor(ctx, subject, composition, taken),
      shape,
      brief: buildBrief({ title: a.title, heading, subject, composition, shape, context: body ? firstSentence(body) : "", light }),
      alt: uniqueAlt(altFor(subject, composition), composition, out),
      caption: role === "FEATURED" ? null : subject.caption && !out.some((p) => p.caption === subject.caption) ? subject.caption : null,
    });
  };

  if (!a.hasFeatured) add("FEATURED", null, null, "", articleSubject?.compositions.includes("establishing") ? "establishing" : undefined);

  // Sections that can carry a photo, best first.
  const scored = sections
    .map((s, i) => {
      const body = plain(s.html);
      const w = words(body);
      const visual = candidates(s.text).length > 0;
      const score = (visual ? 3 : 0) + Math.min(w / 150, 3) - (NON_VISUAL.test(s.text) ? 2.5 : 0) + (i === 0 ? 0.5 : 0);
      return { ...s, body, w, score, i };
    })
    .filter((s) => s.w >= 60);
  // About one photo per 280 words of text: a short page gets one, a long guide six to ten.
  const wanted = Math.max(totalWords >= 180 ? 1 : 0, Math.min(10, Math.round(totalWords / 280)));
  const chosen = [...scored].sort((x, y) => y.score - x.score).slice(0, wanted).sort((x, y) => x.i - y.i);
  for (const s of chosen) add("INLINE", s.id, s.text, s.body);

  // Long guides to a single sight also get a small gallery of details in their richest section.
  if (a.categorySlug === "what-to-see" && totalWords >= 900 && articleSubject && chosen.length) {
    const host = [...chosen].sort((x, y) => y.w - x.w)[0];
    for (const c of ["detail", "architecture", "people"] as Composition[]) add("GALLERY", host.id, host.text, host.body, c);
  }
  return out;
}
