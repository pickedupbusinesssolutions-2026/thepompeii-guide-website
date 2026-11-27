"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin, requireStaff } from "@/lib/auth/guard";
import { plainText } from "@/lib/sanitize";
import { fieldErrors, ticketProductFormSchema, type ActionState } from "@/lib/validations";

const revalidateSite = () => revalidatePath("/", "layout");
const txt = (v: string | null) => (v ? plainText(v) : null);

export async function saveTicketProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireStaff();
  const parsed = ticketProductFormSchema.safeParse({ ...Object.fromEntries(formData), categories: formData.getAll("categories") });
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { id, ...d } = parsed.data;

  if (d.articlePath) {
    const article = await db.article.findFirst({ where: { path: d.articlePath }, select: { id: true } });
    if (!article) return { ok: false, message: "Please fix the highlighted fields.", errors: { articlePath: ["No article has this path yet"] } };
  }

  const data = {
    title: plainText(d.title),
    slug: d.slug,
    subtitle: txt(d.subtitle),
    shortDescription: plainText(d.shortDescription),
    description: txt(d.description),
    imageUrl: d.imageUrl,
    imageAlt: txt(d.imageAlt),
    categories: d.categories,
    badge: d.badge,
    rating: d.rating,
    reviewCount: d.reviewCount,
    ratingSource: txt(d.ratingSource),
    priceFrom: d.priceFrom,
    currency: d.currency,
    priceUnit: txt(d.priceUnit),
    priceNote: txt(d.priceNote),
    duration: txt(d.duration),
    cancellation: txt(d.cancellation),
    mobileVoucher: d.mobileVoucher,
    groupSize: txt(d.groupSize),
    entryType: txt(d.entryType),
    guide: txt(d.guide),
    bestFor: txt(d.bestFor),
    languages: txt(d.languages),
    inclusions: d.inclusions.length ? d.inclusions.map((x) => plainText(x)) : Prisma.DbNull,
    provider: txt(d.provider),
    externalId: txt(d.externalId),
    affiliateUrl: d.affiliateUrl,
    ctaLabel: txt(d.ctaLabel),
    articlePath: d.articlePath,
    featured: d.featured,
    displayOrder: d.displayOrder ?? 100,
    published: d.published,
    lastVerifiedAt: d.lastVerifiedAt,
  };

  let createdId: string | null = null;
  try {
    if (id) await db.ticketProduct.update({ where: { id }, data });
    else createdId = (await db.ticketProduct.create({ data, select: { id: true } })).id;
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, message: "Please fix the highlighted fields.", errors: { slug: ["Another product already uses this slug"] } };
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") return { ok: false, message: "This product no longer exists." };
    throw e;
  }
  revalidateSite();
  if (createdId) redirect(`/admin/tickets/${createdId}/edit/?created=1`);
  return { ok: true, message: "Product saved", savedAt: Date.now() };
}

export async function deleteTicketProduct(id: string) {
  await requireAdmin();
  await db.ticketProduct.delete({ where: { id } }).catch(() => null);
  revalidateSite();
  redirect("/admin/tickets/");
}

export async function setTicketPublished(id: string, published: boolean) {
  await requireStaff();
  await db.ticketProduct.update({ where: { id }, data: { published } }).catch(() => null);
  revalidateSite();
  revalidatePath("/admin/tickets/");
}
