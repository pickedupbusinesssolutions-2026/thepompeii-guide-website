import Image from "next/image";
import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import type { TocItem } from "@/lib/content/render";
import { readingMinutes, toHref } from "@/lib/utils";
import { Breadcrumbs, type Crumb } from "@/components/navigation/Breadcrumbs";
import { Cover } from "@/components/ui/Cover";
import { QuickFacts, type Fact } from "@/components/article/QuickFacts";
import { TableOfContents } from "@/components/article/TableOfContents";
import { FAQ, type FaqItem } from "@/components/article/FAQ";
import { Sources, type SourceItem } from "@/components/article/Sources";
import { AuthorBox } from "@/components/article/AuthorBox";
import { LastUpdated } from "@/components/article/LastUpdated";
import { PopularArticles, PrevNext, RelatedArticles } from "@/components/article/RelatedArticles";
import { AffiliateCTA, AffiliateNote } from "@/components/affiliate/AffiliateCTA";
import { AdSlot } from "@/components/content/AdSlot";

export type ArticleViewProps = {
  title: string;
  summary: string | null;
  excerpt: string;
  html: string;
  toc: TocItem[];
  showToc: boolean;
  category: { name: string; navLabel: string | null; slug: string };
  crumbs: Crumb[];
  author: { name: string; slug: string; role: string | null; bio: string | null; photoUrl: string | null } | null;
  publishedAt: Date | null;
  updatedAt: Date | null;
  image: { url: string; alt: string; caption: string | null; width: number | null; height: number | null } | null;
  facts: Fact[];
  faqs: FaqItem[];
  sources: SourceItem[];
  cta: { key: string; title: string; text?: string; label: string } | null;
  hasAffiliateLinks: boolean;
  related: ArticleCardData[];
  popular: { title: string; path: string }[];
  prev: { title: string; path: string } | null;
  next: { title: string; path: string } | null;
  tags: { name: string }[];
  preview?: boolean;
};

export function ArticleView(p: ArticleViewProps) {
  const catLabel = p.category.navLabel || p.category.name;
  const minutes = readingMinutes(p.html);
  const sidebarCta = p.cta;

  return (
    <>
      {p.preview && (
        <p className="bg-ochre px-4 py-2 text-center text-sm font-semibold text-ink">Preview — this is how the article will look. It may not be public yet.</p>
      )}
      <article>
        <header className="container-site pt-6 sm:pt-8">
          <Breadcrumbs items={p.crumbs} />
          <div className="mt-8 max-w-4xl">
            <p className="eyebrow">
              <Link href={toHref(p.category.slug)} className="hover:underline">{catLabel}</Link>
            </p>
            <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">{p.title}</h1>
            <p className="mt-5 max-w-3xl text-[1.15rem] leading-relaxed text-ink-soft sm:text-xl">{p.excerpt}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
              {p.author && (
                <>
                  By <Link href={`/authors/${p.author.slug}/`} className="font-semibold text-ink hover:text-pompeian hover:underline">{p.author.name}</Link>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <LastUpdated published={p.publishedAt} updated={p.updatedAt} />
              <span aria-hidden="true">·</span>
              <span>{minutes} min read</span>
            </p>
          </div>
        </header>

        <figure className="container-site mt-8">
          {p.image ? (
            <>
              <Image
                src={p.image.url}
                alt={p.image.alt}
                width={p.image.width || 1600}
                height={p.image.height || 900}
                priority
                sizes="(min-width: 1280px) 1216px, 100vw"
                className="aspect-[16/8] w-full rounded-[2px] bg-parchment object-cover"
              />
              {p.image.caption && <figcaption className="mt-2 text-sm text-ink-muted">{p.image.caption}</figcaption>}
            </>
          ) : (
            <Cover category={p.category.slug} label={catLabel} size="lg" className="aspect-[16/6] w-full rounded-[2px]" />
          )}
        </figure>

        <div className="container-site mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 max-w-prose">
            {p.hasAffiliateLinks && <AffiliateNote />}

            {p.summary && (
              <section aria-label="The short answer" className="mt-6 border-l-4 border-pompeian bg-paper px-5 py-4">
                <p className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-pompeian">The short answer</p>
                <p className="mt-2 text-[1.08rem] leading-relaxed">{p.summary}</p>
              </section>
            )}

            {p.facts.length > 0 && (
              <div className="mt-8">
                <QuickFacts facts={p.facts} />
              </div>
            )}

            {p.showToc && <TableOfContents items={p.toc} className="mt-8 lg:hidden" />}

            <div className="article-body mt-8" dangerouslySetInnerHTML={{ __html: p.html }} />

            <AdSlot name="article-end" />

            {p.cta && <AffiliateCTA className="mt-12" linkKey={p.cta.key} title={p.cta.title} text={p.cta.text} label={p.cta.label} />}

            <FAQ items={p.faqs} />
            <Sources items={p.sources} />

            {p.tags.length > 0 && (
              <p className="mt-10 flex flex-wrap gap-2 text-sm">
                <span className="sr-only">Topics:</span>
                {p.tags.map((t) => (
                  <span key={t.name} className="rounded-full border border-line px-3 py-1 text-ink-muted">{t.name}</span>
                ))}
              </p>
            )}

            <PrevNext prev={p.prev} next={p.next} />
            {p.author && <AuthorBox author={p.author} />}
          </div>

          <aside aria-label="Article sidebar" className="hidden lg:block">
            <div className="sticky top-28 space-y-10">
              {p.showToc && <TableOfContents items={p.toc} />}
              {sidebarCta && (
                <div className="border border-line bg-paper p-5">
                  <p className="font-serif text-lg font-semibold leading-snug">{sidebarCta.title}</p>
                  <a href={`/go/${sidebarCta.key}/`} rel="sponsored nofollow noopener" target="_blank" className="btn-primary mt-4 w-full !text-sm">
                    {sidebarCta.label}
                  </a>
                  <p className="mt-2 text-center text-[0.72rem] text-ink-muted">Partner link</p>
                </div>
              )}
              <PopularArticles items={p.popular.filter((x) => x.title !== p.title).slice(0, 5)} />
            </div>
          </aside>
        </div>
      </article>

      <div className="mt-16">
        <RelatedArticles items={p.related} />
      </div>
    </>
  );
}
