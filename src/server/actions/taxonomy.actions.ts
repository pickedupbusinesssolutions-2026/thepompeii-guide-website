"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin, requireStaff } from "@/lib/auth/guard";
import { plainText, sanitizeArticleHtml } from "@/lib/sanitize";
import { affiliateFormSchema, authorFormSchema, categoryFormSchema, fieldErrors, settingsFormSchema, type ActionState } from "@/lib/validations";

const revalidateSite = () => revalidatePath("/", "layout");

// ─────────────────────────── Categories ───────────────────────────

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = categoryFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { id, ...d } = parsed.data;

  const rootClash = await db.article.findFirst({ where: { rootLevel: true, path: d.slug }, select: { id: true } });
  if (rootClash) return { ok: false, errors: { slug: ["A root-level article already uses this URL"] } };

  const data = {
    name: plainText(d.name),
    navLabel: d.navLabel && plainText(d.navLabel),
    slug: d.slug,
    description: d.description && plainText(d.description),
    intro: d.intro.trim() ? sanitizeArticleHtml(d.intro) : null,
    seoTitle: d.seoTitle && plainText(d.seoTitle),
    seoDescription: d.seoDescription && plainText(d.seoDescription),
    imageUrl: d.imageUrl,
    imageAlt: d.imageAlt && plainText(d.imageAlt),
    sortOrder: d.sortOrder,
    showInNav: d.showInNav,
  };

  try {
    if (id) {
      const before = await db.category.findUnique({ where: { id }, select: { slug: true } });
      if (!before) return { ok: false, message: "Category not found." };
      await db.$transaction(async (tx) => {
        await tx.category.update({ where: { id }, data });
        if (before.slug !== d.slug) {
          // Move every non-root article to the new prefix and keep the old URLs working.
          const arts = await tx.article.findMany({ where: { categoryId: id, rootLevel: false }, select: { id: true, slug: true, path: true, publishedAt: true } });
          for (const a of arts) {
            const newPath = `${d.slug}/${a.slug}`;
            await tx.article.update({ where: { id: a.id }, data: { path: newPath } });
            if (a.publishedAt) {
              await tx.redirect.updateMany({ where: { toPath: a.path }, data: { toPath: newPath } });
              await tx.redirect.upsert({ where: { fromPath: a.path }, create: { fromPath: a.path, toPath: newPath }, update: { toPath: newPath } });
            }
          }
          await tx.redirect.upsert({ where: { fromPath: before.slug }, create: { fromPath: before.slug, toPath: d.slug }, update: { toPath: d.slug } });
          await tx.redirect.deleteMany({ where: { fromPath: d.slug } });
        }
      });
    } else {
      await db.category.create({ data });
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, errors: { slug: ["This slug is already used"] } };
    throw e;
  }
  revalidateSite();
  return { ok: true, message: id ? "Category updated" : "Category created", savedAt: Date.now() };
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  const count = await db.article.count({ where: { categoryId: id } });
  if (count > 0) redirect(`/admin/categories/?error=${encodeURIComponent("Move or delete its articles first")}`);
  await db.category.delete({ where: { id } }).catch(() => null);
  revalidateSite();
  redirect("/admin/categories/");
}

// ─────────────────────────── Authors ───────────────────────────

export async function saveAuthor(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = authorFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { id, socials, ...d } = parsed.data;
  const data = {
    ...d,
    name: plainText(d.name),
    role: d.role && plainText(d.role),
    bio: d.bio && plainText(d.bio),
    socials: socials.length ? socials.filter((s) => /^https:\/\//.test(s.url)) : Prisma.DbNull,
  };
  try {
    await db.$transaction(async (tx) => {
      if (d.isDefault) await tx.author.updateMany({ data: { isDefault: false } });
      if (id) await tx.author.update({ where: { id }, data });
      else await tx.author.create({ data });
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, errors: { slug: ["This slug is already used"] } };
    throw e;
  }
  revalidateSite();
  return { ok: true, message: id ? "Author updated" : "Author created", savedAt: Date.now() };
}

export async function deleteAuthor(id: string) {
  await requireAdmin();
  await db.author.delete({ where: { id } }).catch(() => null);
  revalidateSite();
  redirect("/admin/authors/");
}

// ─────────────────────────── Affiliate links ───────────────────────────

export async function saveAffiliateLink(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const parsed = affiliateFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { id, ...d } = parsed.data;
  const data = { ...d, label: plainText(d.label), partner: d.partner && plainText(d.partner), description: d.description && plainText(d.description) };
  try {
    if (id) await db.affiliateLink.update({ where: { id }, data });
    else await db.affiliateLink.create({ data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, errors: { key: ["This key is already used"] } };
    throw e;
  }
  revalidateSite();
  return { ok: true, message: id ? "Link updated" : "Link created", savedAt: Date.now() };
}

export async function deleteAffiliateLink(id: string) {
  await requireAdmin();
  await db.affiliateLink.delete({ where: { id } }).catch(() => null);
  revalidateSite();
  redirect("/admin/affiliate-links/");
}

// ─────────────────────────── Settings ───────────────────────────

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = settingsFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { socials, ...d } = parsed.data;
  const data = {
    ...d,
    legalName: d.legalName && plainText(d.legalName),
    legalAddress: d.legalAddress && plainText(d.legalAddress),
    socials: socials.length ? socials.filter((s) => /^https:\/\//.test(s.url)) : Prisma.DbNull,
  };
  await db.siteSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  revalidateSite();
  return { ok: true, message: "Settings saved", savedAt: Date.now() };
}
