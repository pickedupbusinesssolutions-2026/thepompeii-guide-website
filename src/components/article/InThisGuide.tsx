import type { TocItem } from "@/lib/content/render";
import { cn } from "@/lib/utils";

/** Always-open, numbered contents box at the top of an article (main H2 sections only). */
export function InThisGuide({ items, hasFaq, className }: { items: TocItem[]; hasFaq?: boolean; className?: string }) {
  const h2s = items.filter((i) => i.level === 2);
  const list = hasFaq ? [...h2s, { id: "faq", text: "Frequently asked questions", level: 2 as const }] : h2s;
  if (h2s.length < 3) return null;
  return (
    <nav aria-label="In this guide" className={cn("rounded-[6px] border border-line bg-paper px-5 py-5 sm:px-6", className)}>
      <p className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-pompeian" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 5h12M4 10h12M4 15h8" strokeLinecap="round" />
        </svg>
        In this guide
      </p>
      <ol className="mt-3 grid gap-x-8 gap-y-0.5 text-[0.95rem] md:grid-cols-2">
        {list.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className="group flex gap-3 rounded-[3px] py-1.5 leading-snug text-ink-soft hover:text-pompeian">
              <span className="w-5 shrink-0 text-right font-serif font-semibold text-pompeian/80 tabular-nums" aria-hidden="true">{i + 1}.</span>
              <span className="group-hover:underline">{it.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
