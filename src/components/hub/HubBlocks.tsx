import Link from "next/link";
import type { ArticleCardData } from "@/lib/content/queries";
import type { HubBlock, HubFact, HubGroup } from "@/lib/content/hubs";
import { cn, toHref } from "@/lib/utils";
import { Photo } from "@/components/ui/Photo";
import { Cover } from "@/components/ui/Cover";

/** Building blocks for section pages and the homepage: quick facts, guide groups, tips, timelines and tables. */

export function FactGrid({
  facts,
  tone = "light",
  className,
}: {
  facts: HubFact[];
  tone?: "light" | "dark";
  className?: string;
}) {
  if (!facts.length) return null;
  const dark = tone === "dark";
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-[4px] lg:grid-cols-4",
        dark ? "bg-ivory/15" : "bg-line",
        className,
      )}
    >
      {facts.map((f) => (
        <div
          key={f.label}
          className={cn(
            "flex flex-col px-4 py-4 sm:px-5",
            dark ? "bg-pompeian-dark/40" : "bg-paper",
          )}
        >
          <dt
            className={cn(
              "order-1 text-[0.7rem] font-bold uppercase tracking-[0.14em]",
              dark ? "text-ivory/70" : "text-pompeian",
            )}
          >
            {f.label}
          </dt>
          <dd
            className={cn(
              "order-2 mt-1 font-serif text-[1.45rem] font-semibold leading-tight sm:text-[1.6rem]",
              dark ? "text-ivory" : "text-ink",
            )}
          >
            {f.value}
          </dd>
          {f.note && (
            <dd
              className={cn(
                "order-3 mt-1 text-[0.85rem] leading-snug",
                dark ? "text-ivory/75" : "text-ink-soft",
              )}
            >
              {f.note}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

/** One group of guides with our own short description of each. Unpublished guides are left out. */
export function GuideGroup({
  group,
  articles,
}: {
  group: HubGroup;
  articles: Map<string, ArticleCardData>;
}) {
  const items = group.guides.flatMap((g) => {
    const a = articles.get(g.path);
    return a ? [{ ...g, article: a }] : [];
  });
  if (!items.length) return null;
  return (
    <section
      aria-labelledby={`g-${group.id}`}
      className="scroll-mt-28"
      id={group.id}
    >
      <div className="mb-6 max-w-2xl">
        <h2
          id={`g-${group.id}`}
          className="text-[1.6rem] font-semibold leading-tight sm:text-[1.9rem]"
        >
          {group.title}
        </h2>
        {group.intro && (
          <p className="mt-2 text-[1.02rem] leading-relaxed text-ink-soft">
            {group.intro}
          </p>
        )}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ article, blurb }) => {
          const img = article.thumbnailUrl || article.featuredImageUrl;
          const cat = article.category.navLabel || article.category.name;
          return (
            <li key={article.id}>
              <Link
                href={toHref(article.path)}
                className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-line bg-paper transition-colors hover:border-pompeian/50 hover:bg-white"
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-parchment">
                  {img ? (
                    <Photo
                      src={img}
                      alt={article.featuredImageAlt || ""}
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <Cover
                      category={article.category.slug}
                      label={cat}
                      size="md"
                      className="h-full w-full"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-pompeian">
                    {cat}
                  </span>
                  <h3 className="mt-1.5 font-serif text-[1.15rem] font-semibold leading-snug text-ink group-hover:text-pompeian">
                    {article.title}
                  </h3>
                  <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-ink-soft">
                    {blurb}
                  </p>
                  <span className="mt-4 text-[0.88rem] font-semibold text-pompeian">
                    Read the guide <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function HubBlockView({ block }: { block: HubBlock }) {
  const head = (
    <div className="mb-6 max-w-2xl">
      <h2
        id={`b-${block.id}`}
        className="text-[1.6rem] font-semibold leading-tight sm:text-[1.9rem]"
      >
        {block.title}
      </h2>
      {block.intro && (
        <p className="mt-2 text-[1.02rem] leading-relaxed text-ink-soft">
          {block.intro}
        </p>
      )}
    </div>
  );

  if (block.kind === "tips") {
    return (
      <section
        aria-labelledby={`b-${block.id}`}
        id={block.id}
        className="scroll-mt-28"
      >
        {head}
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {block.items.map((t, i) => (
            <li key={t.title} className="flex gap-4">
              <span
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pompeian-soft font-serif text-[0.95rem] font-semibold text-pompeian"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-sans text-[1.02rem] font-bold leading-snug text-ink">
                  {t.title}
                </h3>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">
                  {t.text}
                </p>
                {t.href && (
                  <Link
                    href={t.href}
                    className="mt-1.5 inline-block text-[0.88rem] font-semibold text-pompeian hover:underline"
                  >
                    {t.linkLabel || "Read more"}{" "}
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (block.kind === "steps") {
    return (
      <section
        aria-labelledby={`b-${block.id}`}
        id={block.id}
        className="scroll-mt-28"
      >
        {head}
        <ol className="relative max-w-3xl border-l-2 border-pompeian/25 pl-6">
          {block.items.map((s) => (
            <li key={s.time} className="relative pb-6 last:pb-0">
              <span
                className="absolute -left-[1.95rem] top-1.5 h-3 w-3 rounded-full border-2 border-pompeian bg-ivory"
                aria-hidden="true"
              />
              <p className="text-[0.78rem] font-bold uppercase tracking-[0.12em] text-pompeian">
                {s.time}
              </p>
              <p className="mt-1 text-[1rem] leading-relaxed text-ink-soft">
                {s.text}
              </p>
            </li>
          ))}
        </ol>
        {block.note && (
          <p className="mt-6 max-w-3xl rounded-[4px] bg-parchment px-4 py-3 text-[0.92rem] leading-relaxed text-ink-soft">
            {block.note}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby={`b-${block.id}`}
      id={block.id}
      className="scroll-mt-28"
    >
      {head}
      <div
        className="overflow-x-auto rounded-[4px] border border-line"
        role="region"
        aria-label={`${block.title} (scroll sideways on small screens)`}
        tabIndex={0}
      >
        <table className="w-full min-w-[40rem] border-collapse bg-paper text-left text-[0.93rem]">
          <thead>
            <tr className="bg-parchment">
              {block.head.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className="px-4 py-3 font-sans text-[0.75rem] font-bold uppercase tracking-[0.1em] text-ink"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {block.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) =>
                  j === 0 ? (
                    <th
                      key={j}
                      scope="row"
                      className="px-4 py-3 font-semibold text-ink"
                    >
                      {c}
                    </th>
                  ) : (
                    <td
                      key={j}
                      className="px-4 py-3 leading-relaxed text-ink-soft"
                    >
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.note && (
        <p className="mt-3 text-[0.85rem] leading-relaxed text-ink-muted">
          {block.note}
        </p>
      )}
    </section>
  );
}

export function RelatedHubs({
  items,
  title = "Explore more of the guide",
}: {
  items: { href: string; title: string; text: string }[];
  title?: string;
}) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="explore-more">
      <h2
        id="explore-more"
        className="text-[1.6rem] font-semibold leading-tight sm:text-[1.9rem]"
      >
        {title}
      </h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {items.map((r) => (
          <li key={r.href}>
            <Link
              href={r.href}
              className="group flex h-full flex-col rounded-[4px] bg-ink p-6 text-ivory transition-colors hover:bg-ink/90"
            >
              <h3 className="font-serif text-xl font-semibold text-ivory group-hover:text-ochre">
                {r.title}
              </h3>
              <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-ivory/75">
                {r.text}
              </p>
              <span className="mt-4 text-[0.88rem] font-semibold text-ochre">
                Explore <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Ready to book?" band: booking links go straight to the partner (campaign code added per page). */
export function BookingBand({
  title,
  text,
  primary,
  secondary,
  compareLink = true,
}: {
  title: string;
  text: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  compareLink?: boolean;
}) {
  return (
    <section
      aria-labelledby="book-band"
      className="rounded-[6px] bg-pompeian px-6 py-9 text-ivory sm:px-10"
    >
      <div className="grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2
            id="book-band"
            className="text-[1.7rem] font-semibold leading-tight text-ivory sm:text-[2rem]"
          >
            {title}
          </h2>
          <p className="mt-3 max-w-xl text-[1.02rem] leading-relaxed text-ivory/85">
            {text}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <a
            href={primary.href}
            rel="sponsored nofollow noopener"
            target="_blank"
            className="btn bg-ivory text-ink hover:bg-white"
          >
            {primary.label}
            <span className="sr-only">
              {" "}
              (opens the booking page in a new tab)
            </span>
          </a>
          {secondary && (
            <a
              href={secondary.href}
              rel="sponsored nofollow noopener"
              target="_blank"
              className="btn-light"
            >
              {secondary.label}
              <span className="sr-only">
                {" "}
                (opens the booking page in a new tab)
              </span>
            </a>
          )}
          {compareLink && (
            <Link href="/tickets-and-tours/" className="btn-light">
              Compare all options
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/** Photo strip at the top of a card: the article's thumbnail or main photo, or the section drawing. */
export function CardImage({
  article,
  className,
}: {
  article: ArticleCardData;
  className?: string;
}) {
  const img = article.thumbnailUrl || article.featuredImageUrl;
  const cat = article.category.navLabel || article.category.name;
  return (
    <div
      className={cn(
        "relative aspect-[3/2] overflow-hidden bg-parchment",
        className,
      )}
    >
      {img ? (
        <Photo
          src={img}
          alt={article.featuredImageAlt || ""}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <Cover
          category={article.category.slug}
          label={cat}
          size="md"
          className="h-full w-full"
        />
      )}
    </div>
  );
}
