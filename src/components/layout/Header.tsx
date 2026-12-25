import Link from "next/link";
import { HEADER_FIND_TICKETS, MAIN_NAV } from "@/lib/site";
import { getLiveLink, liveNav } from "@/lib/content/live-links";
import { Logo } from "@/components/layout/Logo";
import { getBookingUrls, withDirectBooking } from "@/lib/tickets/booking-urls";
import { MobileNav } from "@/components/layout/MobileNav";
import { DesktopNav } from "@/components/layout/DesktopNav";

/** Server-rendered header. Navigation menus are small client components (DesktopNav, MobileNav). */
export async function Header() {
  const urls = await getBookingUrls();
  const nav = withDirectBooking(liveNav(MAIN_NAV.filter((n) => !n.footerOnly), await getLiveLink()), urls);
  const findTickets = HEADER_FIND_TICKETS;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory">
      <div className="bg-ink text-[0.78rem] text-ivory/80">
        <p className="container-site truncate py-1.5 text-center sm:text-left">
          Independent visitor guide of Pompeii Archaeological Park.
        </p>
      </div>
      <div className="container-site flex h-16 items-center justify-between gap-4 xl:h-[4.5rem]">
        <Link href="/" className="rounded-sm" aria-label="The Pompeii Guide — home">
          <Logo />
        </Link>

        <DesktopNav items={nav} />

        <div className="flex items-center gap-1.5">
          <Link href="/search/" className="flex h-11 w-11 items-center justify-center rounded-sm text-ink-soft hover:bg-parchment hover:text-pompeian" aria-label="Search the guide">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </Link>
          <a href={findTickets} rel="sponsored nofollow noopener" target="_blank" className="btn-primary hidden !min-h-10 !px-4 text-sm sm:inline-flex">
            Find tickets<span className="sr-only"> (opens the booking page in a new tab)</span>
          </a>
          <MobileNav items={nav} findTickets={findTickets} />
        </div>
      </div>
    </header>
  );
}
