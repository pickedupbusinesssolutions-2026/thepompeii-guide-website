import type { ReactNode } from "react";

/** Semantic comparison table for hand-built pages. Inside articles, editors use the editor's table tool. */
export function ComparisonTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ticket-type comparison with no prices baked in: prices change and must come from the official source. */
export function TicketComparison({ rows }: { rows: { type: string; bestFor: string; includes: string; bookVia: ReactNode }[] }) {
  return (
    <ComparisonTable
      caption="Pompeii ticket types compared"
      columns={["Ticket type", "Best for", "What it includes", "Where to book"]}
      rows={rows.map((r) => [r.type, r.bestFor, r.includes, r.bookVia])}
    />
  );
}
