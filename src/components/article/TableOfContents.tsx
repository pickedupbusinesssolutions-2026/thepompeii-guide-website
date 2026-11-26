import type { TocItem } from "@/lib/content/render";
import { cn } from "@/lib/utils";

/** No-JS table of contents built from the article's H2/H3 headings. */
export function TableOfContents({ items, className }: { items: TocItem[]; className?: string }) {
  const h2s = items.filter((i) => i.level === 2);
  if (h2s.length < 3) return null;
  return (
    <nav aria-label="On this page" className={cn("border-y border-line py-1 lg:border-0 lg:py-0", className)}>
      <details className="group lg:open:block" open>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink-soft lg:pointer-events-none lg:min-h-0 lg:pb-3 [&::-webkit-details-marker]:hidden">
          On this page
          <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-open:rotate-180 lg:hidden" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m5 8 5 5 5-5" />
          </svg>
        </summary>
        <ol className="space-y-1 pb-3 text-[0.93rem] lg:border-l lg:border-line lg:pb-0">
          {items.map((it) => (
            <li key={it.id} className={cn(it.level === 3 && "pl-4 text-[0.88rem]")}>
              <a href={`#${it.id}`} className="block py-1 leading-snug text-ink-soft hover:text-pompeian lg:-ml-px lg:border-l-2 lg:border-transparent lg:pl-4 lg:hover:border-pompeian">
                {it.text}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  );
}
