"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/site";

export function MobileNav({ items, findTickets }: { items: NavItem[]; findTickets: string }) {
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState<string | null>(null);
  const pathname = usePathname();
  const id = useId();

  // Close when the route changes.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-11 items-center justify-center rounded-sm text-ink hover:bg-parchment"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      {open && (
        <nav id={id} aria-label="Main" className="fixed inset-x-0 bottom-0 top-[calc(4rem+1.9rem)] z-50 overflow-y-auto border-t border-line bg-ivory">
          <ul className="container-site divide-y divide-line py-2">
            {items.map((item) => (
              <li key={item.label} className="py-1">
                <details className="group" open={!!item.href && pathname.startsWith(item.href)}>
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-serif text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {item.label}
                    <svg viewBox="0 0 20 20" className="h-5 w-5 text-ink-muted transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="m5 8 5 5 5-5" />
                    </svg>
                  </summary>
                  <ul className="mb-2 space-y-0.5 border-l-2 border-pompeian/40 pl-4">
                    {item.href && (
                      <li>
                        <Link href={item.href} className="flex min-h-11 items-center font-semibold text-pompeian">
                          {item.label} overview
                        </Link>
                      </li>
                    )}
                    {item.children?.map((c) => (
                      <li key={c.label}>
                        {c.bookHref ? (
                          <a href={c.bookHref} rel="sponsored nofollow noopener" target="_blank" className="flex min-h-11 items-center text-ink-soft">
                            {c.label}
                            <span className="sr-only"> (opens the booking page in a new tab)</span>
                          </a>
                        ) : (
                          <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="flex min-h-11 items-center text-ink-soft aria-[current=page]:font-semibold aria-[current=page]:text-ink">
                            {c.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
            <li className="flex flex-col gap-2 py-4">
              <a href={findTickets} rel="sponsored nofollow noopener" target="_blank" className="btn-primary">
                Find tickets<span className="sr-only"> (opens the booking page in a new tab)</span>
              </a>
              <Link href="/about/" className="btn-secondary">About this guide</Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
