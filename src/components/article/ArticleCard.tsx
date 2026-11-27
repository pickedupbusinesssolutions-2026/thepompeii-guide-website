import { Photo } from "@/components/ui/Photo";
import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import { cn, formatDate, toHref } from "@/lib/utils";
import { Cover } from "@/components/ui/Cover";

type Props = {
  article: ArticleCardData;
  variant?: "default" | "compact" | "lead";
  headingLevel?: "h2" | "h3";
  priority?: boolean;
  showDate?: boolean;
};

export function ArticleCard({ article, variant = "default", headingLevel = "h3", priority = false, showDate = false }: Props) {
  const H = headingLevel;
  const href = toHref(article.path);
  const img = article.thumbnailUrl || article.featuredImageUrl;
  const catLabel = article.category.navLabel || article.category.name;

  if (variant === "compact") {
    return (
      <article className="group relative flex gap-4">
        <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-[2px] sm:w-32">
          {img ? (
            <Photo src={img} alt={article.featuredImageAlt || ""} fill sizes="128px" className="object-cover" />
          ) : (
            <Cover category={article.category.slug} label={catLabel} size="sm" className="h-full w-full" />
          )}
        </div>
        <div className="min-w-0">
          <p className="eyebrow !text-[0.66rem]">{catLabel}</p>
          <H className="mt-1 font-serif text-[1.05rem] font-semibold leading-snug">
            <Link href={href} className="after:absolute after:inset-0 group-hover:text-pompeian">
              {article.title}
            </Link>
          </H>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group relative flex h-full flex-col", variant === "lead" && "md:col-span-2")}>
      <div className={cn("relative overflow-hidden rounded-[2px] bg-parchment", variant === "lead" ? "aspect-[16/9]" : "aspect-[3/2]")}>
        {img ? (
          <Photo
            src={img}
            alt={article.featuredImageAlt || ""}
            fill
            priority={priority}
            sizes={variant === "lead" ? "(min-width: 1024px) 800px, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <Cover category={article.category.slug} label={catLabel} size={variant === "lead" ? "lg" : "md"} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.02]" />
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="eyebrow">{catLabel}</p>
        <H className={cn("mt-1.5 font-serif font-semibold leading-snug text-ink", variant === "lead" ? "text-2xl sm:text-[1.75rem]" : "text-[1.2rem]")}>
          <Link href={href} className="after:absolute after:inset-0 group-hover:text-pompeian">
            {article.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-3 text-[0.97rem] leading-relaxed text-ink-soft">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[0.88rem] font-semibold text-pompeian" aria-hidden="true">
            Read guide <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </span>
          {showDate && article.publishedAt && (
            <p className="text-xs text-ink-muted">
              Updated <time dateTime={(article.contentUpdatedAt ?? article.publishedAt).toISOString()}>{formatDate(article.contentUpdatedAt ?? article.publishedAt)}</time>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
