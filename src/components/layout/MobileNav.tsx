"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/site";

export function MobileNav({ items, findTickets }: { items: NavItem[]; findTickets: string }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState<string | null>(null);
  const pathname = usePathname();
  const id = useId();

  // Close when the route changes.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
    setExpanded(items.find((i) => i.href && pathname.startsWith(i.href))?.label ?? null);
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
                <div className="flex items-center justify-between gap-2">
                  {item.href ? (
                    <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="flex min-h-12 flex-1 items-center font-serif text-lg font-semibold aria-[current=page]:text-pompeian">
                      {item.label}
                    </Link>
                  ) : item.bookHref ? (
                    <a href={item.bookHref} rel="sponsored nofollow noopener" target="_blank" className="flex min-h-12 flex-1 items-center font-serif text-lg font-semibold">
                      {item.label}
                      <span className="sr-only"> (opens the booking page in a new tab)</span>
                    </a>
                  ) : (
                    <span className="flex min-h-12 flex-1 items-center font-serif text-lg font-semibold">{item.label}</span>
                  )}
                  {item.children && (
                    <button
                      type="button"
                      aria-expanded={expanded === item.label}
                      aria-controls={`${id}-${item.label.replace(/\W+/g, "-")}`}
                      onClick={() => setExpanded((e) => (e === item.label ? null : item.label))}
                      className="flex h-12 w-12 items-center justify-center rounded-sm text-ink-muted hover:bg-parchment"
                    >
                      <span className="sr-only">{expanded === item.label ? "Hide" : "Show"} {item.label} links</span>
                      <svg viewBox="0 0 20 20" className={`h-5 w-5 transition-transform ${expanded === item.label ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="m5 8 5 5 5-5" />
                      </svg>
                    </button>
                  )}
                </div>
                {item.children && expanded === item.label && (
                  <ul id={`${id}-${item.label.replace(/\W+/g, "-")}`} className="mb-2 space-y-0.5 border-l-2 border-pompeian/40 pl-4">
                    {item.children.map((c) => (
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
                )}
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
