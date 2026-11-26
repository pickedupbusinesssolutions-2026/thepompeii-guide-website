export type SourceItem = { title: string; url: string; note?: string };

export function Sources({ items }: { items: SourceItem[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="sources" className="mt-12 border border-line bg-paper px-5 py-5">
      <h2 id="sources" className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">Sources &amp; official information</h2>
      <ul className="mt-3 space-y-2 text-[0.95rem]">
        {items.map((s) => (
          <li key={s.url} className="leading-snug">
            <a href={s.url} target="_blank" rel="noopener" className="link">{s.title}</a>
            {s.note && <span className="text-ink-muted"> — {s.note}</span>}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted">Opening times, prices and rules can change at short notice. Always confirm with the official source before you travel.</p>
    </section>
  );
}
