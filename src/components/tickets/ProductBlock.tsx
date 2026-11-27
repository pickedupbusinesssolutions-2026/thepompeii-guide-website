import type { TicketCardData } from "@/lib/tickets/queries";
import type { ProductBlockVariant } from "@/lib/content/render";
import { cn } from "@/lib/utils";
import { TicketProductCard } from "@/components/tickets/TicketProductCard";
import { TicketFeature } from "@/components/tickets/TicketFeature";
import { COMPACT_COLUMNS, TicketComparisonTable } from "@/components/tickets/TicketComparisonTable";

/** Product cards placed inside an article body (from an <aside data-products> placeholder). */
export function ProductBlock({ products, variant, currentPath, className }: { products: TicketCardData[]; variant: ProductBlockVariant; currentPath: string; className?: string }) {
  if (!products.length) return null;
  const wrap = cn("product-block my-10", className);

  if (variant === "table") return <TicketComparisonTable products={products} currentPath={currentPath} columns={COMPACT_COLUMNS} className={wrap} />;

  if (variant === "feature" || products.length === 1) {
    return (
      <div className={cn(wrap, "space-y-6")}>
        {products.map((p) => (
          <TicketFeature key={p.id} product={p} currentPath={currentPath} />
        ))}
      </div>
    );
  }

  return (
    <ul className={cn(wrap, "grid gap-5 sm:grid-cols-2")} aria-label="Ticket and tour options">
      {products.map((p) => (
        <li key={p.id}>
          <TicketProductCard product={p} compact currentPath={currentPath} />
        </li>
      ))}
    </ul>
  );
}
