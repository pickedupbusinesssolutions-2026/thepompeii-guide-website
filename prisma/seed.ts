/**
 * Idempotent seed: safe to run on every deploy (the build runs it).
 * It only CREATES rows that are missing — it never overwrites content edited in /admin.
 */
import { createHash } from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/scrypt";
import { CATEGORIES, AFFILIATE_LINKS } from "./content/categories";
import { TICKETS_TOURS } from "./content/tickets-tours";
import { PLAN } from "./content/plan";
import { SIGHTS } from "./content/sights";
import { TRAVEL } from "./content/travel";
import { BEYOND } from "./content/beyond";
import { TICKET_PRODUCTS, TICKET_PROVIDER } from "./content/ticket-products";
import DRIVE_ARTICLES from "./content/drive-articles.json";
import { ARTICLE_SWAPS, product2027, with2027Tickets } from "./content/ticket-update-2027";
import type { SeedArticle } from "./content/helpers";

const prisma = new PrismaClient();
const PLACEHOLDER_URL = "https://example.com/replace-with-your-affiliate-link";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

async function seedCategories() {
  for (const c of CATEGORIES) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c } });
  }
}

async function seedAuthor() {
  const team = await prisma.author.upsert({
    where: { slug: "editorial-team" },
    update: {},
    create: {
      name: "The Pompeii Guide Editorial Team",
      slug: "editorial-team",
      role: "Editorial team",
      isDefault: !(await prisma.author.findFirst({ where: { isDefault: true } })),
      bio: "We research and write practical guides to visiting Pompeii and the Bay of Naples, checking details against official sources such as the Pompeii Archaeological Park and the transport operators. Information that changes often — prices, hours and timetables — is flagged for you to confirm before you travel.",
    },
  });

  // The site's writer (profile: gravatar.com/observant825cd415ee). Added once: becomes the default author and takes over
  // every article still credited to the editorial team. Later changes made in Admin → Authors are never overwritten.
  if (!(await prisma.author.findUnique({ where: { slug: WRITER.slug } }))) {
    await prisma.$transaction(async (tx) => {
      const writer = await tx.author.create({ data: { ...WRITER, isDefault: false } });
      await tx.author.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
      await tx.author.update({ where: { id: writer.id }, data: { isDefault: true } });
      const moved = await tx.article.updateMany({ where: { authorId: team.id }, data: { authorId: writer.id } });
      console.log(`• Author ${writer.name} added as default writer; ${moved.count} articles credited`);
    });
  }
  await prisma.author.updateMany({ where: { slug: WRITER.slug, bio: { in: WRITER_OLD_BIOS } }, data: { bio: WRITER.bio } });
  await prisma.author.updateMany({ where: { slug: WRITER.slug, role: WRITER_OLD_ROLE }, data: { role: WRITER.role } });
  return (await prisma.author.findFirst({ where: { isDefault: true } })) ?? team;
}

/** Earlier seeded bios and role: replaced by the writer's own words, unless already edited in Admin. */
const WRITER_OLD_ROLE = "Editor & writer";
const WRITER_OLD_BIOS = [
  "Sivabharathi is a professional writer and storyteller from Puducherry with a love of travel and music. Discovering new places — their local art, history and traditions — and uncovering the stories hidden in every journey is what drives Sivabharathi’s writing, turning the small things found along the way into stories worth sharing.",
  "I’m the editor and writer of The Pompeii Guide, and the founder of Pickedup Business Solutions in Puducherry, India, which publishes it. I’m a professional storyteller who loves travel, local art, history and traditions. For this site I start from official sources, above all Pompeii Archaeological Park, and turn them into plain advice on tickets, transport and what to see in the ruins. If something here is wrong or out of date, I’m the person who fixes it.",
];

const WRITER = {
  name: "Sivabharathi",
  slug: "sivabharathi",
  role: "Writer & storyteller",
  bio: "I’m a professional storyteller and writer who loves travel and music. I enjoy discovering new places, exploring local art, history, and traditions, and uncovering the stories hidden in every journey. Inspired by people, places, and everyday experiences, I turn the little things I discover into stories worth sharing.",
  photoUrl: "https://0.gravatar.com/avatar/701f736fd3f86ef05eb2dee569458d85cd5693ff0a12f32a4e146030958193e5?s=256",
  website: "https://gravatar.com/observant825cd415ee",
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/mrbharathi_/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/siva-bharathi-12866121a/" },
  ],
};

async function seedAffiliateLinks() {
  for (const l of AFFILIATE_LINKS) {
    await prisma.affiliateLink.upsert({
      where: { key: l.key },
      update: {},
      // Inactive until the owner pastes a real partner URL in /admin/affiliate-links.
      create: { ...l, url: PLACEHOLDER_URL, isActive: false },
    });
  }
}

async function seedSettings() {
  await prisma.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}

async function seedAdmin() {
  if ((await prisma.user.count()) > 0) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log("• No users yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (or run `npm run admin:create`) to create the first admin.");
    return;
  }
  if (password.length < 12) {
    console.warn("• ADMIN_PASSWORD must be at least 12 characters — admin not created.");
    return;
  }
  await prisma.user.create({
    data: { email, name: process.env.ADMIN_NAME?.trim() || "Admin", role: "ADMIN", passwordHash: await hashPassword(password) },
  });
  console.log(`• Created admin user ${email}`);
}

const json = (v: unknown) => (v === undefined ? undefined : (v as Prisma.InputJsonValue));

/** Paths deleted in the admin; the seed never re-creates them. */
let deleted = new Set<string>();

async function seedArticles(authorId: string) {
  const all: SeedArticle[] = [...TICKETS_TOURS, ...PLAN, ...SIGHTS, ...TRAVEL, ...BEYOND];
  const cats = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  const created: { id: string; related: string[] }[] = [];
  // Stagger publish dates through November 2026 so "latest" lists look natural.
  const start = Date.UTC(2026, 10, 2, 8, 0, 0);
  const step = Math.floor((22 * 24 * 3600 * 1000) / Math.max(all.length - 1, 1));

  for (const [i, art] of all.entries()) {
    const path = art.rootLevel ? art.slug : `${art.category}/${art.slug}`;
    if (await prisma.article.findUnique({ where: { path }, select: { id: true } })) continue;
    if (deleted.has(path)) continue; // deleted in the admin: stay deleted
    const categoryId = cats.get(art.category);
    if (!categoryId) throw new Error(`Unknown category "${art.category}" for ${path}`);
    const publishedAt = new Date(start + i * step);
    const row = await prisma.article.create({
      data: {
        title: art.title,
        slug: art.slug,
        path,
        rootLevel: !!art.rootLevel,
        excerpt: art.excerpt,
        summary: art.summary,
        content: art.content,
        status: "PUBLISHED",
        featured: !!art.featured,
        schemaType: art.schemaType ?? "ARTICLE",
        publishedAt,
        contentUpdatedAt: publishedAt,
        quickFacts: json(art.quickFacts),
        faqs: json(art.faqs),
        sources: json(art.sources),
        ctaLinkKey: art.cta?.key,
        ctaTitle: art.cta?.title,
        ctaText: art.cta?.text,
        ctaLabel: art.cta?.label,
        seoTitle: art.seoTitle,
        seoDescription: art.seoDescription,
        focusKeyword: art.focusKeyword,
        secondaryKeywords: art.secondaryKeywords,
        categoryId,
        authorId,
        tags: art.tags?.length
          ? { connectOrCreate: art.tags.map((name) => ({ where: { name }, create: { name, slug: slugify(name) } })) }
          : undefined,
      },
      select: { id: true },
    });
    created.push({ id: row.id, related: art.related ?? [] });
  }

  for (const c of created) {
    if (!c.related.length) continue;
    const targets = await prisma.article.findMany({ where: { path: { in: c.related } }, select: { id: true, path: true } });
    const byPath = new Map(targets.map((t) => [t.path, t.id]));
    const missing = c.related.filter((p) => !byPath.has(p));
    if (missing.length) console.warn(`• Related paths not found: ${missing.join(", ")}`);
    const data = c.related.flatMap((p, sortOrder) => {
      const relatedId = byPath.get(p);
      return relatedId && relatedId !== c.id ? [{ articleId: c.id, relatedId, sortOrder }] : [];
    });
    if (data.length) await prisma.relatedArticle.createMany({ data, skipDuplicates: true });
  }
  console.log(`• Articles: ${created.length} created, ${all.length - created.length} already present`);
}

// ─────────────────────────── Tickets & tours ───────────────────────────

async function seedTicketProducts() {
  let created = 0;
  for (const [i, p] of TICKET_PRODUCTS.map(product2027).entries()) {
    if (await prisma.ticketProduct.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue;
    const { lastVerifiedAt, inclusions, ...rest } = p;
    await prisma.ticketProduct.create({
      data: {
        ...rest,
        inclusions,
        provider: TICKET_PROVIDER,
        currency: "EUR",
        displayOrder: (i + 1) * 10,
        lastVerifiedAt: new Date(`${lastVerifiedAt}T12:00:00.000Z`),
      },
    });
    created++;
  }
  console.log(`• Ticket products: ${created} created, ${TICKET_PRODUCTS.length - created} already present`);
}

type DriveArticle = {
  category: string;
  slug: string;
  featured: boolean;
  publishedAt: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  excerpt: string;
  summary?: string;
  content: string;
  quickFacts?: { label: string; value: string }[];
  faqs?: { q: string; a: string }[];
  related: string[];
  /** Earlier imported versions of `content`: an article still holding one of them was never edited, so it is refreshed. */
  replaces?: string[];
};
const DRIVE: DriveArticle[] = (DRIVE_ARTICLES as DriveArticle[]).map((d) => with2027Tickets(d.slug, d));

const driveData = (d: DriveArticle) => ({
  title: d.title,
  excerpt: d.excerpt,
  summary: d.summary ?? null,
  content: d.content,
  quickFacts: d.quickFacts ? json(d.quickFacts) : Prisma.DbNull,
  faqs: d.faqs ? json(d.faqs) : Prisma.DbNull,
  seoTitle: d.seoTitle,
  seoDescription: d.seoDescription,
  showDisclosure: true,
});

/**
 * Starter articles (written before the owner's Drive articles existed) that a Drive article replaces.
 * Each is archived and 301-redirected once — and only while it still has its original starter title,
 * so anything edited in the admin is left alone.
 */
const STARTER_TITLE = new Map<string, string>([
  // Starters already removed from the content files (replaced by the ticket Drive articles).
  ["pompeii-tickets/official-tickets", "Official Pompeii Tickets: How to Buy Direct From the Park"],
  ["pompeii-tickets/guided-tours", "Pompeii Tickets With a Guided Tour: Are They Worth It?"],
  ["tours/guided-tours", "Guided Tours of Pompeii: How to Choose a Good One"],
  ["tours/private-tours", "Private Tours of Pompeii: When a Personal Guide Makes Sense"],
  ["tours/family-tours", "Family Tours of Pompeii: Keeping Children Engaged"],
  ["pompeii-tickets/skip-the-line", "Skip-the-Line Pompeii Tickets: What They Really Skip"],
  ...[...TICKETS_TOURS, ...PLAN, ...SIGHTS, ...TRAVEL, ...BEYOND].map((a): [string, string] => [a.rootLevel ? a.slug : `${a.category}/${a.slug}`, a.title]),
]);
const starterTitle = (path: string) => {
  const t = STARTER_TITLE.get(path);
  if (!t) throw new Error(`No starter article at ${path}`);
  return t;
};
/** Starter path → the Drive article that replaces it. Keep in sync with REPLACED_BY in scripts/import-drive-docs.ts. */
const SUPERSEDED: { from: string; to: string; starterTitle: string }[] = (
  [
    ["pompeii-tickets/official-tickets", "pompeii-tickets/how-to-buy-tickets"],
    ["pompeii-tickets/guided-tours", "tours/guided-tour"],
    ["tours/guided-tours", "tours/guided-tour"],
    ["tours/private-tours", "tours/private-tour"],
    ["tours/family-tours", "tours/private-family-tour"],
    // Plan your visit & What to see Drive articles (November 2026)
    ["travel-guide/from-naples", "plan-your-visit/naples-to-pompeii"],
    ["travel-guide/from-rome", "plan-your-visit/rome-to-pompeii"],
    ["travel-guide/from-sorrento", "plan-your-visit/sorrento-to-pompeii"],
    ["travel-guide/pompeii-travel-tips", "plan-your-visit/visitor-tips"],
    ["travel-guide/pompeii-with-kids", "plan-your-visit/visiting-with-kids"],
    ["pompeii-and-herculaneum", "plan-your-visit/pompeii-vs-herculaneum"],
    ["pompeii-and-amalfi-coast", "plan-your-visit/amalfi-coast-to-pompeii"],
    ["what-to-see/pompeii-forum", "what-to-see/forum"],
    ["what-to-see/ancient-theatres", "what-to-see/amphitheatre"],
    ["what-to-see/plaster-casts", "what-to-see/body-casts"],
  ] as const
).map(([from, to]) => ({ from, to, starterTitle: starterTitle(from) }));
/** Same URL, rewritten from the Drive article (only while it is still the starter version). */
const REWRITTEN_IN_PLACE: Record<string, string> = Object.fromEntries(
  [
    "pompeii-tickets/skip-the-line",
    "plan-your-visit/opening-hours",
    "plan-your-visit/how-to-get-there",
    "plan-your-visit/best-time-to-visit",
    "plan-your-visit/how-long-to-spend",
    "plan-your-visit/accessibility",
    "what-to-see/villa-of-the-mysteries",
  ].map((p) => [p, starterTitle(p)]),
);

/** Does a stored article differ from its Drive doc in any imported field (or still carry starter tags)? */
function differsFromDoc(
  a: { content: string; excerpt: string; summary: string | null; seoTitle: string | null; seoDescription: string | null; quickFacts: unknown; faqs: unknown; _count: { tags: number } },
  d: DriveArticle,
) {
  // Postgres stores JSON with its keys reordered, so compare with keys sorted.
  const canon = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => x.localeCompare(y)).map(([k, x]) => [k, canon(x)])) : v;
  const same = (x: unknown, y: unknown) => JSON.stringify(canon(x ?? null)) === JSON.stringify(canon(y ?? null));
  return (
    a.content !== d.content ||
    a.excerpt !== d.excerpt ||
    (a.summary ?? null) !== (d.summary ?? null) ||
    (a.seoTitle ?? null) !== (d.seoTitle ?? null) ||
    (a.seoDescription ?? null) !== (d.seoDescription ?? null) ||
    !same(a.quickFacts, d.quickFacts) ||
    !same(a.faqs, d.faqs) ||
    a._count.tags > 0
  );
}

/** Fingerprint of an article body, as written by scripts/import-drive-docs.ts into `replaces`. */
const contentHash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

async function seedDriveArticles(authorId: string) {
  const cats = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  const touched: { id: string; related: string[] }[] = [];
  let created = 0;
  let rewritten = 0;
  let refreshed = 0;

  for (const d of DRIVE) {
    const path = `${d.category}/${d.slug}`;
    const categoryId = cats.get(d.category);
    if (!categoryId) throw new Error(`Unknown category "${d.category}" for ${path}`);
    const existing = await prisma.article.findUnique({
      where: { path },
      select: { id: true, title: true, content: true, excerpt: true, summary: true, seoTitle: true, seoDescription: true, quickFacts: true, faqs: true, _count: { select: { tags: true } } },
    });
    if (existing) {
      if (REWRITTEN_IN_PLACE[path] && existing.title === REWRITTEN_IN_PLACE[path]) {
        await prisma.article.update({
          where: { id: existing.id },
          data: { ...driveData(d), ctaLinkKey: null, ctaTitle: null, ctaText: null, ctaLabel: null, sources: Prisma.DbNull, tags: { set: [] }, contentUpdatedAt: new Date(d.publishedAt) },
        });
        await prisma.relatedArticle.deleteMany({ where: { articleId: existing.id } });
        touched.push({ id: existing.id, related: d.related });
        rewritten++;
      } else if (existing.title === d.title && (existing.content === d.content || d.replaces?.includes(contentHash(existing.content))) && differsFromDoc(existing, d)) {
        // Still the imported version (nobody edited it in the admin) but the doc import has changed: bring it up to date.
        await prisma.article.update({ where: { id: existing.id }, data: { ...driveData(d), tags: { set: [] } } });
        await prisma.relatedArticle.deleteMany({ where: { articleId: existing.id } });
        touched.push({ id: existing.id, related: d.related });
        refreshed++;
      }
      continue;
    }
    if (deleted.has(path)) continue; // deleted in the admin: stay deleted
    const publishedAt = new Date(d.publishedAt);
    const row = await prisma.article.create({
      data: {
        ...driveData(d),
        slug: d.slug,
        path,
        status: "PUBLISHED",
        featured: d.featured,
        publishedAt,
        contentUpdatedAt: publishedAt,
        categoryId,
        authorId,
      },
      select: { id: true },
    });
    touched.push({ id: row.id, related: d.related });
    created++;
  }

  for (const t of touched) {
    const targets = await prisma.article.findMany({ where: { path: { in: t.related } }, select: { id: true, path: true } });
    const byPath = new Map(targets.map((x) => [x.path, x.id]));
    const data = t.related.flatMap((p, sortOrder) => {
      const relatedId = byPath.get(p);
      return relatedId && relatedId !== t.id ? [{ articleId: t.id, relatedId, sortOrder }] : [];
    });
    if (data.length) await prisma.relatedArticle.createMany({ data, skipDuplicates: true });
  }

  let retired = 0;
  for (const s of SUPERSEDED) {
    if (await prisma.redirect.findUnique({ where: { fromPath: s.from } })) continue;
    const old = await prisma.article.findUnique({ where: { path: s.from }, select: { id: true, title: true } });
    if (old && old.title !== s.starterTitle) continue; // edited by a person — keep it
    await prisma.$transaction(async (tx) => {
      if (old) {
        await tx.article.update({ where: { id: old.id }, data: { status: "ARCHIVED", featured: false } });
        await tx.relatedArticle.deleteMany({ where: { OR: [{ articleId: old.id }, { relatedId: old.id }] } });
      }
      // Point internal links straight at the new page instead of through the redirect.
      await tx.$executeRaw`UPDATE "Article" SET "content" = replace("content", ${`href="/${s.from}/"`}, ${`href="/${s.to}/"`}) WHERE "content" LIKE ${`%href="/${s.from}/"%`}`;
      await tx.$executeRaw`UPDATE "Category" SET "intro" = replace("intro", ${`href="/${s.from}/"`}, ${`href="/${s.to}/"`}) WHERE "intro" LIKE ${`%href="/${s.from}/"%`}`;
      await tx.redirect.create({ data: { fromPath: s.from, toPath: s.to } });
    });
    retired++;
  }
  console.log(`• Drive articles: ${created} created, ${rewritten} rewritten, ${refreshed} refreshed, ${retired} starter pages redirected`);
}

/**
 * One-time move (December 2026): the Tours section moved from /pompeii-tours/ to /tours/.
 * Renames the category, moves its articles, points old URLs at the new ones (308) and rewrites links stored in content.
 * Runs before everything else so the rest of the seed only ever sees /tours/. Does nothing once moved.
 */
async function moveToursSection() {
  const FROM = "pompeii-tours";
  const TO = "tours";
  const old = await prisma.category.findUnique({ where: { slug: FROM }, select: { id: true } });
  if (!old || (await prisma.category.findUnique({ where: { slug: TO }, select: { id: true } }))) return;
  // Same rule as the content files: "pompeii-tours" as a whole word ("best-pompeii-tours" is an article slug and stays).
  const swap = (v: string) => v.replace(/(?<![a-z0-9-])pompeii-tours(?![a-z0-9])/g, TO);
  const swapJson = (v: unknown) => (v == null ? undefined : (JSON.parse(swap(JSON.stringify(v))) as Prisma.InputJsonValue));
  let moved = 0;
  let relinked = 0;
  await prisma.$transaction(
    async (tx) => {
      await tx.category.update({ where: { id: old.id }, data: { slug: TO } });
      const arts = await tx.article.findMany({ where: { categoryId: old.id, rootLevel: false }, select: { id: true, slug: true, path: true } });
      for (const a of arts) {
        const to = `${TO}/${a.slug}`;
        await tx.article.update({ where: { id: a.id }, data: { path: to } });
        await tx.redirect.updateMany({ where: { toPath: a.path }, data: { toPath: to } });
        await tx.redirect.upsert({ where: { fromPath: a.path }, create: { fromPath: a.path, toPath: to }, update: { toPath: to } });
        await tx.redirect.deleteMany({ where: { fromPath: to } });
        moved++;
      }
      await tx.redirect.upsert({ where: { fromPath: FROM }, create: { fromPath: FROM, toPath: TO }, update: { toPath: TO } });
      await tx.redirect.deleteMany({ where: { fromPath: TO } });
      await tx.redirect.updateMany({ where: { toPath: FROM }, data: { toPath: TO } });
      // Links to the old URLs inside stored text.
      const withLinks = await tx.article.findMany({
        where: { OR: [{ content: { contains: FROM } }, { summary: { contains: FROM } }, { excerpt: { contains: FROM } }, { canonicalUrl: { contains: FROM } }] },
        select: { id: true, content: true, summary: true, excerpt: true, canonicalUrl: true, faqs: true, quickFacts: true },
      });
      for (const a of withLinks) {
        await tx.article.update({
          where: { id: a.id },
          data: {
            content: swap(a.content),
            excerpt: swap(a.excerpt),
            summary: a.summary == null ? null : swap(a.summary),
            canonicalUrl: a.canonicalUrl == null ? null : swap(a.canonicalUrl),
            faqs: swapJson(a.faqs),
            quickFacts: swapJson(a.quickFacts),
          },
        });
        relinked++;
      }
      for (const c of await tx.category.findMany({ where: { intro: { contains: FROM } }, select: { id: true, intro: true } })) {
        await tx.category.update({ where: { id: c.id }, data: { intro: swap(c.intro ?? "") } });
      }
      for (const p of await tx.ticketProduct.findMany({ where: { articlePath: { startsWith: `${FROM}/` } }, select: { id: true, articlePath: true } })) {
        await tx.ticketProduct.update({ where: { id: p.id }, data: { articlePath: swap(p.articlePath!) } });
      }
    },
    { timeout: 120_000, maxWait: 20_000 },
  );
  console.log(`• Tours section moved to /${TO}/: ${moved} articles moved, ${relinked} articles relinked`);
}

/** Bring the ticket wording of existing articles and products to the 2027 single ticket (exact old sentences only). */
async function updateTicketWording2027() {
  let articles = 0;
  let products = 0;
  const select = { id: true, slug: true, title: true, excerpt: true, summary: true, seoTitle: true, seoDescription: true, content: true, quickFacts: true, faqs: true };
  for (const a of await prisma.article.findMany({ where: { slug: { in: Object.keys(ARTICLE_SWAPS) } }, select })) {
    const { id, slug, quickFacts, faqs, ...text } = a;
    const next = with2027Tickets(slug, { ...text, quickFacts, faqs });
    if (JSON.stringify(next) === JSON.stringify({ ...text, quickFacts, faqs })) continue;
    await prisma.article.update({
      where: { id },
      data: { ...next, quickFacts: next.quickFacts ?? Prisma.DbNull, faqs: next.faqs ?? Prisma.DbNull, contentUpdatedAt: new Date() },
    });
    articles++;
  }
  for (const p of await prisma.ticketProduct.findMany({ select: { id: true, shortDescription: true, priceNote: true, entryType: true, inclusions: true } })) {
    const { id, ...text } = p;
    const next = product2027(text);
    if (JSON.stringify(next) === JSON.stringify(text)) continue;
    await prisma.ticketProduct.update({ where: { id }, data: { ...next, inclusions: next.inclusions ?? Prisma.DbNull } });
    products++;
  }
  console.log(`• 2027 single ticket: ${articles} articles and ${products} products updated`);
}

/** The map guide's plain "Download map here" becomes a link to the PDF. Does nothing once linked or reworded. */
async function linkMapDownload() {
  const map = await prisma.article.findUnique({ where: { path: "plan-your-visit/map" }, select: { id: true, content: true } });
  const content = map?.content.replace(/Download map here(?=<\/p>)/, '<a href="/downloads/pompeii-map.pdf">Download map here</a>');
  if (!map || !content || content === map.content) return;
  await prisma.article.update({ where: { id: map.id }, data: { content } });
  console.log("• Map guide: PDF download linked");
}

async function main() {
  await moveToursSection();
  await updateTicketWording2027();
  await linkMapDownload();
  deleted = new Set((await prisma.deletedArticle.findMany({ select: { path: true } })).map((d) => d.path));
  await seedCategories();
  const author = await seedAuthor();
  await seedAffiliateLinks();
  await seedSettings();
  await seedAdmin();
  await seedArticles(author.id);
  await seedTicketProducts();
  await seedDriveArticles(author.id);
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
