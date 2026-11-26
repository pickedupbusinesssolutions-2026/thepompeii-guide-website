import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { absoluteUrl } from "@/lib/utils";

type MetaInput = {
  title: string;
  /** true = use the title exactly (no " | The Pompeii Guide" suffix) */
  absoluteTitle?: boolean;
  description: string;
  path: string; // "/pompeii-tickets/" (with trailing slash)
  canonical?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  type?: "website" | "article";
  publishedTime?: Date | null;
  modifiedTime?: Date | null;
  section?: string;
  tags?: string[];
  authors?: string[];
  noIndex?: boolean;
};

/** Dynamic Open Graph card (1200×630) when no image is set. */
export function ogImageUrl(title: string, kicker?: string) {
  const p = new URLSearchParams({ title: title.slice(0, 120) });
  if (kicker) p.set("kicker", kicker.slice(0, 40));
  return `/og/?${p.toString()}`;
}

export function buildMetadata(m: MetaInput): Metadata {
  const url = absoluteUrl(m.path);
  const image = absoluteUrl(m.image || ogImageUrl(m.title, m.section));
  return {
    title: m.absoluteTitle ? { absolute: m.title } : m.title,
    description: m.description,
    alternates: { canonical: m.canonical || url },
    robots: m.noIndex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type: m.type ?? "website",
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      title: m.title,
      description: m.description,
      images: [{ url: image, width: 1200, height: 630, alt: m.imageAlt || m.title }],
      ...(m.type === "article" && {
        publishedTime: m.publishedTime?.toISOString(),
        modifiedTime: (m.modifiedTime ?? m.publishedTime)?.toISOString(),
        section: m.section,
        tags: m.tags,
        authors: m.authors,
      }),
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [image] },
  };
}
