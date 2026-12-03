import Link from "next/link";
import { ENTRY_TICKET_BOOKING, MAIN_NAV } from "@/lib/site";
import { Logo } from "@/components/layout/Logo";
import { MobileNav } from "@/components/layout/MobileNav";
import { DesktopNav } from "@/components/layout/DesktopNav";

/** Server-rendered header. Navigation menus are small client components (DesktopNav, MobileNav). */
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

        <DesktopNav items={MAIN_NAV} />

        <div className="flex items-center gap-1.5">
          <Link href="/search/" className="flex h-11 w-11 items-center justify-center rounded-sm text-ink-soft hover:bg-parchment hover:text-pompeian" aria-label="Search the guide">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </Link>
          <a href={ENTRY_TICKET_BOOKING} rel="sponsored nofollow noopener" target="_blank" className="btn-primary hidden !min-h-10 !px-4 text-sm sm:inline-flex">
            Find tickets<span className="sr-only"> (opens the booking page in a new tab)</span>
          </a>
          <MobileNav items={MAIN_NAV} />
        </div>
      </div>
    </header>
  );
}
