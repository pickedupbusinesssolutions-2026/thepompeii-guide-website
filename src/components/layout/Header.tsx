import Link from "next/link";
import { MAIN_NAV } from "@/lib/site";
import { Logo } from "@/components/layout/Logo";
import { MobileNav } from "@/components/layout/MobileNav";

/** Server-rendered header. Desktop dropdowns are pure CSS (hover + keyboard focus); only the mobile menu ships JS. */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory">
      <div className="bg-ink text-[0.78rem] text-ivory/80">
        <p className="container-site truncate py-1.5 text-center sm:text-left">
          <span className="sm:hidden">Independent guide — not the official park website</span>
          <span className="hidden sm:inline">Independent visitor guide — not the official website of Pompeii Archaeological Park.</span>
        </p>
      </div>
      <div className="container-site flex h-16 items-center justify-between gap-4 xl:h-[4.5rem]">
        <Link href="/" className="rounded-sm" aria-label="The Pompeii Guide — home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {MAIN_NAV.map((item) => (
              <li key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className="flex h-[4.5rem] items-center whitespace-nowrap px-3 text-[0.95rem] font-semibold text-ink-soft transition-colors hover:text-pompeian group-focus-within:text-pompeian"
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-0 opacity-0 transition duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="border border-line border-t-2 border-t-pompeian bg-paper p-2 shadow-[0_18px_40px_-20px_rgba(29,25,21,0.35)]">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-sm px-3 py-2 hover:bg-parchment focus-visible:bg-parchment">
                            <span className="block text-[0.93rem] font-semibold text-ink">{c.label}</span>
                            {c.description && <span className="block text-[0.82rem] text-ink-muted">{c.description}</span>}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-line pt-1">
                        <Link href={item.href} className="block px-3 py-2 text-[0.85rem] font-semibold text-pompeian hover:underline">
                          All {item.label.toLowerCase()} guides →
                        </Link>
                      </li>
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <Link href="/search/" className="flex h-11 w-11 items-center justify-center rounded-sm text-ink-soft hover:bg-parchment hover:text-pompeian" aria-label="Search the guide">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </Link>
          <Link href="/pompeii-tickets/" className="btn-primary hidden !min-h-10 !px-4 text-sm sm:inline-flex">
            Find tickets
          </Link>
          <MobileNav items={MAIN_NAV} />
        </div>
      </div>
    </header>
  );
}
