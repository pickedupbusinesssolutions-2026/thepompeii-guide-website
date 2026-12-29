"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Delay before a menu closes after the pointer leaves, so moving diagonally into the panel doesn't drop it. */
const CLOSE_DELAY = 180;

/**
 * Desktop main navigation. Only one dropdown is ever open:
 * - mouse: opens on hover, closes shortly after the pointer leaves;
 * - keyboard / touch: the chevron button toggles the menu (aria-expanded); Escape closes it and returns focus;
 * - closes on navigation, on a click outside and when focus leaves the menu.
 * Each top-level label stays a normal link to its section page; a menu without one (Tickets) is a single button.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [lastPath, setLastPath] = useState<string | null>(null);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** When hover last opened a menu: a click arriving right after it means "open", not "toggle closed". */
  const hoverOpenedAt = useRef(0);
  const baseId = useId();

  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open !== null) setOpen(null);
  }

  const cancelClose = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const closeSoon = () => {
    cancelClose();
    timer.current = setTimeout(() => setOpen(null), CLOSE_DELAY);
  };
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      buttons.current[open]?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  useEffect(() => cancelClose, []);

  return (
    <nav ref={navRef} aria-label="Main" className="hidden xl:block">
      <ul className="flex items-center gap-0.5">
        {items.map((item, i) => {
          const isOpen = open === i;
          const panelId = `${baseId}-menu-${i}`;
          const current = !!item.href && pathname.startsWith(item.href);
          // Menus of the last two items open towards the left so they never run off the screen.
          const alignRight = i >= items.length - 2;
          // Long menus (e.g. every tour) use two columns so they stay short.
          const wide = (item.children?.length ?? 0) > 8;
          const rows = Math.ceil((item.children?.length ?? 0) / 2);
          return (
            <li
              key={item.label}
              className="relative flex items-center"
              onPointerEnter={(e) => {
                // Touch taps also "enter": leave those to the chevron button.
                if (!item.children || e.pointerType !== "mouse") return;
                cancelClose();
                if (open !== i) hoverOpenedAt.current = Date.now();
                setOpen(i);
              }}
              onPointerLeave={(e) => item.children && e.pointerType === "mouse" && closeSoon()}
              onBlur={(e) => {
                if (isOpen && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
              }}
            >
              {item.href && (
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={cn(
                    "flex h-[4.5rem] items-center whitespace-nowrap text-[0.95rem] font-semibold transition-colors hover:text-pompeian",
                    item.children ? "pl-3 pr-1" : "px-3",
                    isOpen || current ? "text-pompeian" : "text-ink-soft",
                  )}
                >
                  {item.label}
                </Link>
              )}
              {!item.href && item.bookHref && (
                <a
                  href={item.bookHref}
                  rel="sponsored nofollow noopener"
                  target="_blank"
                  className={cn(
                    "flex h-[4.5rem] items-center whitespace-nowrap pl-3 pr-1 text-[0.95rem] font-semibold transition-colors hover:text-pompeian",
                    isOpen ? "text-pompeian" : "text-ink-soft",
                  )}
                >
                  {item.label}
                  <span className="sr-only"> (opens the booking page in a new tab)</span>
                </a>
              )}
              {item.children && (
                <>
                  <button
                    ref={(el) => {
                      buttons.current[i] = el;
                    }}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-label={item.href || item.bookHref ? `${item.label} menu` : undefined}
                    onClick={() => {
                      cancelClose();
                      const justHovered = Date.now() - hoverOpenedAt.current < 600;
                      setOpen(isOpen && !justHovered ? null : i);
                    }}
                    className={cn(
                      item.href || item.bookHref
                        ? "mr-1 grid h-8 w-6 place-items-center rounded-sm transition-colors hover:text-pompeian"
                        : "flex h-[4.5rem] items-center gap-1.5 whitespace-nowrap pl-3 pr-2 text-[0.95rem] font-semibold transition-colors hover:text-pompeian",
                      isOpen || current ? "text-pompeian" : item.href || item.bookHref ? "text-ink-muted" : "text-ink-soft",
                    )}
                  >
                    {!item.href && !item.bookHref && item.label}
                    <svg viewBox="0 0 12 12" className={cn("h-3 w-3 transition-transform duration-150", isOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div
                    id={panelId}
                    className={cn(
                      "absolute top-full z-50 transition duration-150",
                      wide ? "w-[38rem]" : "w-[19rem]",
                      alignRight ? "right-0" : "left-0",
                      isOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                    )}
                  >
                    <ul
                      className={cn("border border-line border-t-2 border-t-pompeian bg-paper p-2 shadow-[0_18px_40px_-20px_rgba(29,25,21,0.35)]", wide && "grid grid-flow-col grid-cols-2 gap-x-1")}
                      // Two columns read downwards, so the order is the same as in the phone menu.
                      style={wide ? { gridTemplateRows: `repeat(${rows}, auto)` } : undefined}
                    >
                      {item.children.map((c) => {
                        const cls = "block rounded-sm px-3 py-2 hover:bg-parchment focus-visible:bg-parchment aria-[current=page]:bg-parchment";
                        const body = (
                          <>
                            <span className="block text-[0.93rem] font-semibold text-ink">{c.label}</span>
                            {c.description && <span className="block text-[0.82rem] text-ink-muted">{c.description}</span>}
                          </>
                        );
                        return (
                          <li key={c.label}>
                            {c.bookHref ? (
                              // Straight to the partner booking page, like the article's "Check availability" button.
                              <a href={c.bookHref} rel="sponsored nofollow noopener" target="_blank" onClick={() => setOpen(null)} className={cls}>
                                {body}
                                <span className="sr-only"> (opens the booking page in a new tab)</span>
                              </a>
                            ) : (
                              <Link href={c.href} onClick={() => setOpen(null)} aria-current={pathname === c.href ? "page" : undefined} className={cls}>
                                {body}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                      {item.href && (
                        <li className={cn("mt-1 border-t border-line pt-1", wide && "col-span-2 col-start-1")} style={wide ? { gridRow: rows + 1 } : undefined}>
                          <Link href={item.href} onClick={() => setOpen(null)} className="block px-3 py-2 text-[0.85rem] font-semibold text-pompeian hover:underline">
                            View all in {item.label} →
                          </Link>
                        </li>
                      )}
                    </ul>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
