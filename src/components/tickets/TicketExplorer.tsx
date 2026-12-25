import { useId } from "react";
import type { TicketCardData } from "@/lib/tickets/queries";
import { CATEGORY_LABEL, TICKET_CATEGORIES, type TicketCategoryKey } from "@/lib/tickets/meta";
import { cn } from "@/lib/utils";
import { TicketProductCard } from "@/components/tickets/TicketProductCard";

/**
 * Filterable product grid with zero client JavaScript: the filter chips are native radio
 * buttons and CSS (:has, in globals.css) hides the cards that don't match.
 * Under "All", only featured products show unless `showEverything` is set.
 */
export function TicketExplorer({ products, showEverything = false, label = "Filter Pompeii tickets and tours", headingLevel = "h3" }: { products: TicketCardData[]; showEverything?: boolean; label?: string; headingLevel?: "h2" | "h3" }) {
  const name = `tx-${useId().replace(/:/g, "")}`;
  const anyFeatured = products.some((p) => p.featured);
  const filters = TICKET_CATEGORIES.filter((c) => products.some((p) => p.categories.includes(c)));

  return (
    <div className="tx">
      <fieldset className="-mx-4 min-w-0 sm:mx-0">
        <legend className="sr-only">{label}</legend>
        <div className="tx-filters relative flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          <Chip name={name} value="all" label="All experiences" count={showEverything || !anyFeatured ? products.length : undefined} defaultChecked />
          {filters.map((c) => (
            <Chip key={c} name={name} value={CATEGORY_LABEL[c].token} label={CATEGORY_LABEL[c].filter} count={products.filter((p) => p.categories.includes(c)).length} />
          ))}
        </div>
      </fieldset>

      <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => (
          <li
            key={p.id}
            className="tx-item"
            data-cats={p.categories.map((c) => CATEGORY_LABEL[c as TicketCategoryKey]?.token).filter(Boolean).join(" ")}
            data-extra={!showEverything && anyFeatured && !p.featured ? "" : undefined}
          >
            <TicketProductCard product={p} headingLevel={headingLevel} priority={i < 1} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chip({ name, value, label, count, defaultChecked }: { name: string; value: string; label: string; count?: number; defaultChecked?: boolean }) {
  return (
    <span className="shrink-0 snap-start">
      <input type="radio" name={name} value={value} id={`${name}-${value}`} defaultChecked={defaultChecked} className="peer sr-only" />
      <label
        htmlFor={`${name}-${value}`}
        className={cn(
          "inline-flex min-h-10 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-paper px-4 text-[0.9rem] font-semibold text-ink-soft transition-colors",
          "hover:border-ink/40 hover:text-ink",
          "peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pompeian",
        )}
      >
        {label}
        {count != null && <span className="text-[0.78rem] font-medium opacity-70">{count}</span>}
      </label>
    </span>
  );
}
