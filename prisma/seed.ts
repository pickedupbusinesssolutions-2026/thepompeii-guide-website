/**
 * Idempotent seed: safe to run on every deploy (the build runs it).
 * It only CREATES rows that are missing — it never overwrites content edited in /admin.
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/scrypt";
import { CATEGORIES, AFFILIATE_LINKS } from "./content/categories";
import { TICKETS_TOURS } from "./content/tickets-tours";
import { PLAN } from "./content/plan";
import { SIGHTS } from "./content/sights";
import { TRAVEL } from "./content/travel";
import { BEYOND } from "./content/beyond";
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

async function main() {
  await seedCategories();
  const author = await seedAuthor();
  await seedAffiliateLinks();
  await seedSettings();
  await seedAdmin();
  await seedArticles(author.id);
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
