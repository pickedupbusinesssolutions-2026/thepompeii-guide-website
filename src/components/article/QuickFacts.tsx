export type Fact = { label: string; value: string };

/** "Quick facts" summary table — easy to scan for readers and easy to extract for search/AI systems. */
export function QuickFacts({ facts, title = "Quick facts" }: { facts: Fact[]; title?: string }) {
  if (!facts.length) return null;
  return (
    <section aria-labelledby="quick-facts" className="border border-line bg-paper">
      <h2 id="quick-facts" className="border-b border-line bg-parchment px-5 py-3 font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
        {title}
      </h2>
      <dl className="divide-y divide-line">
        {facts.map((f) => (
          <div key={f.label} className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
            <dt className="text-sm font-semibold text-ink">{f.label}</dt>
            <dd className="text-[0.98rem] leading-relaxed text-ink-soft">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
