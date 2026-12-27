import type { Metadata } from "next";
import { AuthorPhoto } from "@/components/ui/AuthorPhoto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/site";
import { absoluteUrl } from "@/lib/utils";
import { db } from "@/lib/db";
import { cardSelect, visibleWhere } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/seo/schema";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { LogoMark } from "@/components/layout/Logo";

export const revalidate = 3600;

const getAuthor = (slug: string) => db.author.findUnique({ where: { slug } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getAuthor((await params).slug);
  if (!a) return { title: "Author not found", robots: { index: false } };
  return buildMetadata({ title: a.name, description: a.bio?.slice(0, 160) || `Guides written by ${a.name}.`, path: `/authors/${a.slug}/` });
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const author = await getAuthor((await params).slug);
  if (!author) notFound();
  const articles = await db.article.findMany({ where: { ...visibleWhere(), authorId: author.id }, select: cardSelect, orderBy: { publishedAt: "desc" }, take: 60 });
  const socials = (Array.isArray(author.socials) ? author.socials : []) as { label: string; url: string }[];
  const crumbs = [
    { name: "Home", href: "/" },
    { name: author.name, href: `/authors/${author.slug}/` },
  ];

  return (
    <div className="container-site py-8">
      <JsonLd data={graph({
          ...webPageSchema({ name: author.name, description: author.bio ?? "", href: crumbs[1].href, type: "ProfilePage" }),
          mainEntity: {
            "@type": author.slug !== "editorial-team" ? "Person" : "Organization",
            name: author.name,
            url: absoluteUrl(crumbs[1].href),
            ...(author.bio && { description: author.bio }),
            ...(author.photoUrl && { image: absoluteUrl(author.photoUrl) }),
            ...(author.slug !== "editorial-team" && author.role && { jobTitle: author.role }),
            ...(socials.length > 0 && { sameAs: socials.map((s) => s.url) }),
          },
        }, breadcrumbSchema(crumbs))} />
      <Breadcrumbs items={crumbs} />
      <header className="mt-10 flex max-w-3xl flex-col gap-6 sm:flex-row sm:items-start">
        {author.photoUrl ? (
          <AuthorPhoto src={author.photoUrl} size={112} alt={author.name} className="h-28 w-28 rounded-full object-cover" />
        ) : (
          <LogoMark className="h-24 w-24 text-pompeian" />
        )}
        <div>
          {author.role && <p className="eyebrow">{author.role}</p>}
          <h1 className="mt-1 text-4xl font-semibold sm:text-5xl">{author.name}</h1>
          {author.bio && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{author.bio}</p>}
          {socials.length > 0 && (
            <p className="mt-4 flex gap-4 text-sm">
              {socials.map((s) => (
                <a key={s.url} href={s.url} rel="noopener me" target="_blank" className="link">{s.label}</a>
              ))}
            </p>
          )}
        </div>
      </header>
      <section aria-labelledby="how-made" className="mt-12 max-w-3xl">
        <h2 id="how-made" className="text-2xl font-semibold">How these guides are checked</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft">
          <li>
            Prices, opening hours and entry rules are checked against <a href={SITE.officialParkUrl} className="link">Pompeii Archaeological Park</a>, the
            official source.
          </li>
          <li>
            Our <Link href="/editorial-policy/" className="link">editorial policy</Link> lists the sources we use and how we keep partner links apart from
            what we recommend.
          </li>
          <li>
            Seen a mistake? <Link href="/contact/" className="link">Send a correction</Link> and it will be reviewed.
          </li>
        </ul>
      </section>
      <section aria-labelledby="by-author" className="mt-14">
        <h2 id="by-author" className="border-b border-line pb-4 text-2xl font-semibold">Guides by {author.name}</h2>
        <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} showDate />
          ))}
        </div>
      </section>
    </div>
  );
}
