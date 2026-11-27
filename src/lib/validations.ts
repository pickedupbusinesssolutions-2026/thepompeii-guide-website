import { z } from "zod";
import { RESERVED_SLUGS } from "@/lib/site";

export type ActionState = { ok: boolean; message?: string; errors?: Record<string, string[] | undefined>; savedAt?: number };

export function fieldErrors(err: z.ZodError) {
  return z.flattenError(err).fieldErrors as Record<string, string[] | undefined>;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Max ${max} characters`)
    .transform((v) => v || null);

const checkbox = z
  .literal("on")
  .optional()
  .transform((v) => v === "on");

/** Absolute http(s) URL only — blocks javascript:, data: and relative tricks. */
export const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a full link starting with https://")
  .transform((v) => v || null);

/** Uploaded /uploads/… path, a /images/… static file, or an https URL. */
export const imageUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => !v || /^\/(uploads|images)\/[\w\-./]+$/.test(v) || /^https:\/\/\S+$/.test(v), "Upload an image or paste an https:// image URL")
  .transform((v) => v || null);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters")
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only (e.g. skip-the-line)")
  .refine((s) => !RESERVED_SLUGS.has(s), "This slug is reserved for a system page");

const dateField = z
  .string()
  .trim()
  .refine((v) => !v || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(v), "Invalid date");

const intField = z
  .string()
  .trim()
  .refine((v) => !v || /^\d{1,5}$/.test(v), "Numbers only")
  .transform((v) => (v ? Number(v) : null));

/** JSON array field from a hidden input, normalised to the given keys. */
function jsonList<K extends string>(keys: readonly K[], required: readonly K[], limits: Partial<Record<K, number>>, maxItems: number) {
  return z.string().transform((s, ctx) => {
    if (!s) return [] as Record<K, string>[];
    try {
      const arr = JSON.parse(s);
      if (!Array.isArray(arr)) throw new Error();
      return arr
        .map((item) => Object.fromEntries(keys.map((k) => [k, String(item?.[k] ?? "").trim().slice(0, limits[k] ?? 500)])) as Record<K, string>)
        .filter((item) => required.every((k) => item[k]))
        .slice(0, maxItems);
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid list data" });
      return z.NEVER;
    }
  });
}

export const articleFormSchema = z.object({
  intent: z.enum(["draft", "publish", "schedule"]),
  title: z.string().trim().min(5, "Title is too short").max(160),
  slug: slugSchema,
  rootLevel: checkbox,
  excerpt: z.string().trim().min(30, "Write a short description (at least 30 characters)").max(320),
  summary: optionalText(700),
  content: z.string().max(800_000, "Article is too long"),
  categoryId: z.string().min(1, "Choose a category"),
  authorId: z.string().transform((v) => v || null),
  featured: checkbox,
  showToc: checkbox,
  showDisclosure: checkbox,
  schemaType: z.enum(["ARTICLE", "BLOG_POSTING", "TOURIST_ATTRACTION"]),
  publishedAt: dateField,
  contentUpdatedAt: dateField,
  markUpdated: checkbox,

  featuredImageUrl: imageUrl,
  featuredImageAlt: optionalText(200),
  featuredImageCaption: optionalText(300),
  featuredImageWidth: intField,
  featuredImageHeight: intField,
  thumbnailUrl: imageUrl,
  ogImageUrl: imageUrl,

  ctaLinkKey: z.string().trim().max(63).transform((v) => v || null),
  ctaTitle: optionalText(120),
  ctaText: optionalText(300),
  ctaLabel: optionalText(40),

  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  canonicalUrl: optionalUrl,
  focusKeyword: optionalText(80),
  secondaryKeywords: optionalText(300),
  noIndex: checkbox,
  inSitemap: checkbox,

  tags: z
    .string()
    .max(500)
    .transform((s) => [...new Set(s.split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 15)),
  faqs: jsonList(["q", "a"] as const, ["q", "a"] as const, { q: 300, a: 3000 }, 30),
  quickFacts: jsonList(["label", "value"] as const, ["label", "value"] as const, { label: 60, value: 400 }, 20),
  sources: jsonList(["title", "url", "note"] as const, ["title", "url"] as const, { title: 200, url: 2000, note: 200 }, 20),
  related: z.string().transform((s) => {
    try {
      const v = JSON.parse(s || "[]");
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 8) : [];
    } catch {
      return [];
    }
  }),
});

export type ArticleFormInput = z.infer<typeof articleFormSchema>;

export const categoryFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  navLabel: optionalText(40),
  slug: slugSchema,
  description: optionalText(300),
  intro: z.string().max(100_000),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  imageUrl: imageUrl,
  imageAlt: optionalText(200),
  sortOrder: z.coerce.number().int().min(0).max(999),
  showInNav: checkbox,
});

export const authorFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  slug: slugSchema,
  role: optionalText(100),
  bio: optionalText(1500),
  photoUrl: imageUrl,
  website: optionalUrl,
  socials: jsonList(["label", "url"] as const, ["label", "url"] as const, { label: 40, url: 500 }, 8),
  isDefault: checkbox,
});

export const affiliateFormSchema = z.object({
  id: z.string().optional(),
  key: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9-]{0,62}$/, "Lowercase letters, numbers and hyphens"),
  label: z.string().trim().min(2).max(40),
  url: z
    .string()
    .trim()
    .max(2000)
    .refine((v) => /^https:\/\/\S+$/.test(v), "Must be a full https:// link"),
  partner: optionalText(80),
  description: optionalText(300),
  isActive: checkbox,
});

export const settingsFormSchema = z.object({
  contactEmail: z
    .string()
    .trim()
    .max(200)
    .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email")
    .transform((v) => v || null),
  legalName: optionalText(200),
  legalAddress: optionalText(400),
  socials: jsonList(["label", "url"] as const, ["label", "url"] as const, { label: 40, url: 500 }, 8),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Enter your password").max(200),
});

export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(200);

export const userFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  role: z.enum(["ADMIN", "EDITOR"]),
  password: passwordSchema,
});

// ─────────────────────────── Ticket products ───────────────────────────

const decimalField = (max: number) =>
  z
    .string()
    .trim()
    .refine((v) => !v || (/^\d{1,6}([.,]\d{1,2})?$/.test(v) && Number(v.replace(",", ".")) <= max), "Enter a number such as 49 or 49.50")
    .transform((v) => (v ? Number(v.replace(",", ".")) : null));

/** https only: product buttons must never point at http, javascript: or relative URLs. */
const httpsUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" && !!u.hostname && !u.username && !u.password;
    } catch {
      return false;
    }
  }, "Must be a full https:// link")
  .transform((v) => v || null);

export const ticketProductFormSchema = z
  .object({
    id: z.string().optional(),
    title: z.string().trim().min(3, "Add a title").max(140),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2)
      .max(90)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only"),
    subtitle: optionalText(160),
    shortDescription: z.string().trim().min(20, "Write at least one full sentence").max(320, "Max 320 characters"),
    description: optionalText(2000),
    imageUrl,
    imageAlt: optionalText(200),
    categories: z.array(z.enum(["ENTRY_TICKET", "SKIP_THE_LINE", "GUIDED_TOUR", "PRIVATE_TOUR", "COMBO_TOUR", "DAY_TRIP"])).min(1, "Pick at least one type").max(6),
    badge: z
      .enum(["", "EDITORS_PICK", "MOST_POPULAR", "BEST_SELLER", "TOP_RATED", "BEST_VALUE", "SKIP_THE_LINE", "EARLY_ACCESS", "PRIVATE_TOUR", "COMBO_TICKET", "FAMILY_FRIENDLY", "NEW"])
      .transform((v) => v || null),
    rating: decimalField(5),
    reviewCount: z
      .string()
      .trim()
      .refine((v) => !v || /^\d{1,7}$/.test(v), "Whole numbers only")
      .transform((v) => (v ? Number(v) : null)),
    ratingSource: optionalText(60),
    priceFrom: decimalField(100000),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, "Three-letter code, e.g. EUR"),
    priceUnit: optionalText(40),
    priceNote: optionalText(200),
    duration: optionalText(60),
    cancellation: optionalText(160),
    mobileVoucher: checkbox,
    groupSize: optionalText(60),
    entryType: optionalText(100),
    guide: optionalText(100),
    bestFor: optionalText(120),
    languages: optionalText(160),
    inclusions: z
      .string()
      .max(3000)
      .transform((v) => v.split(/\r?\n/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).slice(0, 12).map((l) => l.slice(0, 160))),
    provider: optionalText(60),
    externalId: optionalText(80),
    affiliateUrl: httpsUrl,
    ctaLabel: optionalText(40),
    articlePath: z
      .string()
      .trim()
      .toLowerCase()
      .transform((v) => v.replace(/^\/+|\/+$/g, ""))
      .refine((v) => !v || /^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(v), "An article path such as pompeii-tours/guided-tour")
      .transform((v) => v || null),
    featured: checkbox,
    displayOrder: intField,
    published: checkbox,
    lastVerifiedAt: dateField.transform((v) => (v ? new Date(`${v.slice(0, 10)}T12:00:00Z`) : null)),
  })
  .superRefine((d, ctx) => {
    if (d.imageUrl && !d.imageAlt) ctx.addIssue({ code: "custom", path: ["imageAlt"], message: "Describe the image for screen readers" });
    if (d.rating != null && !d.ratingSource) ctx.addIssue({ code: "custom", path: ["ratingSource"], message: "Say where the rating comes from (e.g. GetYourGuide) — never enter a made-up rating" });
    if (d.reviewCount != null && d.rating == null) ctx.addIssue({ code: "custom", path: ["rating"], message: "A review count needs the rating it belongs to" });
    if (d.badge && ["MOST_POPULAR", "BEST_SELLER", "TOP_RATED"].includes(d.badge) && !d.ratingSource)
      ctx.addIssue({ code: "custom", path: ["badge"], message: "This badge is a sales/review claim: only use it with sourced provider data (fill in the rating source)" });
    if (d.priceFrom != null && !d.lastVerifiedAt) ctx.addIssue({ code: "custom", path: ["lastVerifiedAt"], message: "Add the date you checked the price" });
  });
