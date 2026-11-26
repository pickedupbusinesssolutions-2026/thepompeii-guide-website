import Link from "next/link";
import { cn } from "@/lib/utils";

export type Crumb = { name: string; href: string };

/** Visible breadcrumb trail. Pair with breadcrumbSchema() using the same items. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-[0.82rem] text-ink-muted", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="text-ink-soft">{c.name}</span>
              ) : (
                <>
                  <Link href={c.href} className="hover:text-pompeian hover:underline">{c.name}</Link>
                  <span aria-hidden="true" className="text-line">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
