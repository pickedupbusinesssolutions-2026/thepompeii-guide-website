export type FaqItem = { q: string; a: string };

/**
 * Visible FAQ list. The FAQPage schema emitted with it uses exactly these questions and answers.
 * In articles every answer is shown in full; the homepage uses the compact accordion (collapsible).
 */
export function FAQ({ items, title = "Frequently asked questions", collapsible = false }: { items: FaqItem[]; title?: string; collapsible?: boolean }) {
  if (!items.length) return null;

  if (collapsible) {
    return (
      <section aria-labelledby="faq" className="mt-14">
        <h2 id="faq" className="text-[1.75rem] font-semibold leading-tight">{title}</h2>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {items.map((f, i) => (
            <details key={i} className="group py-1" open={i === 0}>
              <summary className="flex min-h-14 cursor-pointer list-none items-start justify-between gap-4 py-3 font-serif text-[1.15rem] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                <h3 className="font-serif">{f.q}</h3>
                <span aria-hidden="true" className="mt-0.5 text-xl leading-none text-pompeian transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 pr-8 text-[1.02rem] leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    );
  }

  return (
    // In articles the FAQ reads like the rest of the doc: a heading, then each question and its answer.
    <section id="faq" aria-labelledby="faq-title" className="article-body mt-4 scroll-mt-28">
      <h2 id="faq-title">{title}</h2>
      {items.map((f, i) => (
        <div key={i}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
    </section>
  );
}
