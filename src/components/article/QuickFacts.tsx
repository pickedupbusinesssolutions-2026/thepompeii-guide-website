import { cn } from "@/lib/utils";

export type Fact = { label: string; value: string };

/**
 * "Quick facts" summary — easy to scan for readers and easy to extract for search/AI systems.
 * "grid" (articles): tiles, 2–3 per row. "table": label | value rows.
 */
export function QuickFacts({ facts, title = "Quick facts", variant = "table", className }: { facts: Fact[]; title?: string; variant?: "table" | "grid"; className?: string }) {
  if (!facts.length) return null;
  return (
    <section aria-labelledby="quick-facts" className={cn("overflow-hidden rounded-[6px] border border-line bg-paper", className)}>
      <h2 id="quick-facts" className="flex items-center gap-2 border-b border-line bg-parchment px-5 py-3 font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
        <span className="h-1.5 w-1.5 rounded-full bg-pompeian" aria-hidden="true" />
        {title}
      </h2>
      {variant === "grid" ? (
        <dl className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label} className="bg-paper px-5 py-3.5">
              <dt className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-muted">{f.label}</dt>
              <dd className="mt-1 text-[0.97rem] font-semibold leading-snug text-ink">{f.value}</dd>
            </div>
          ))}
          {/* Fill the last row so the grid lines stay even. */}
          {Array.from({ length: (3 - (facts.length % 3)) % 3 }, (_, i) => (
            <div key={`pad-${i}`} className="hidden bg-paper xl:block" aria-hidden="true" />
          ))}
          {facts.length % 2 === 1 && <div className="hidden bg-paper sm:block xl:hidden" aria-hidden="true" />}
        </dl>
      ) : (
        <dl className="divide-y divide-line">
          {facts.map((f) => (
            <div key={f.label} className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
              <dt className="text-sm font-semibold text-ink">{f.label}</dt>
              <dd className="text-[0.98rem] leading-relaxed text-ink-soft">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
