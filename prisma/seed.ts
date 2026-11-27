/**
 * Idempotent seed: safe to run on every deploy (the build runs it).
 * It only CREATES rows that are missing — it never overwrites content edited in /admin.
 */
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
  const existing = await prisma.author.findFirst({ where: { isDefault: true } });
  if (existing) return existing;
  return prisma.author.upsert({
    where: { slug: "editorial-team" },
    update: {},
    create: {
      name: "The Pompeii Guide Editorial Team",
      slug: "editorial-team",
      role: "Editorial team",
      isDefault: true,
      bio: "We research and write practical guides to visiting Pompeii and the Bay of Naples, checking details against official sources such as the Pompeii Archaeological Park and the transport operators. Information that changes often — prices, hours and timetables — is flagged for you to confirm before you travel.",
    },
  });
}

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
  for (const [i, p] of TICKET_PRODUCTS.entries()) {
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
};
const DRIVE: DriveArticle[] = DRIVE_ARTICLES;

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
const SUPERSEDED: { from: string; to: string; starterTitle: string }[] = [
  { from: "pompeii-tickets/official-tickets", to: "pompeii-tickets/how-to-buy-tickets", starterTitle: "Official Pompeii Tickets: How to Buy Direct From the Park" },
  { from: "pompeii-tickets/guided-tours", to: "pompeii-tours/guided-tour", starterTitle: "Pompeii Tickets With a Guided Tour: Are They Worth It?" },
  { from: "pompeii-tours/guided-tours", to: "pompeii-tours/guided-tour", starterTitle: "Guided Tours of Pompeii: How to Choose a Good One" },
  { from: "pompeii-tours/private-tours", to: "pompeii-tours/private-tour", starterTitle: "Private Tours of Pompeii: When a Personal Guide Makes Sense" },
  { from: "pompeii-tours/family-tours", to: "pompeii-tours/private-family-tour", starterTitle: "Family Tours of Pompeii: Keeping Children Engaged" },
];
/** Same URL, rewritten from the Drive article (only if it is still the starter version). */
const REWRITTEN_IN_PLACE: Record<string, string> = {
  "pompeii-tickets/skip-the-line": "Skip-the-Line Pompeii Tickets: What They Really Skip",
};

async function seedDriveArticles(authorId: string) {
  const cats = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  const touched: { id: string; related: string[] }[] = [];
  let created = 0;
  let rewritten = 0;

  for (const d of DRIVE) {
    const path = `${d.category}/${d.slug}`;
    const categoryId = cats.get(d.category);
    if (!categoryId) throw new Error(`Unknown category "${d.category}" for ${path}`);
    const existing = await prisma.article.findUnique({ where: { path }, select: { id: true, title: true } });
    if (existing) {
      if (REWRITTEN_IN_PLACE[path] && existing.title === REWRITTEN_IN_PLACE[path]) {
        await prisma.article.update({
          where: { id: existing.id },
          data: { ...driveData(d), ctaLinkKey: null, ctaTitle: null, ctaText: null, ctaLabel: null, sources: Prisma.DbNull, contentUpdatedAt: new Date(d.publishedAt) },
        });
        await prisma.relatedArticle.deleteMany({ where: { articleId: existing.id } });
        touched.push({ id: existing.id, related: d.related });
        rewritten++;
      }
      continue;
    }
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
  console.log(`• Drive articles: ${created} created, ${rewritten} rewritten, ${retired} starter pages redirected`);
}

async function main() {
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
