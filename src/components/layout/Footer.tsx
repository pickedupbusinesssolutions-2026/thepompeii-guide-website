import Link from "next/link";
import { FOOTER_ABOUT, MAIN_NAV, SITE } from "@/lib/site";
import { getSettings } from "@/lib/content/queries";
import { getBookingUrls, withDirectBooking } from "@/lib/tickets/booking-urls";
import { Logo } from "@/components/layout/Logo";

export async function Footer() {
  const settings = await getSettings();
  const year = new Date().getFullYear();
  const columns = withDirectBooking(MAIN_NAV.slice(0, 5), await getBookingUrls());

  return (
    <footer className="mt-auto bg-ink text-ivory/80">
      <div className="meander opacity-40 invert" aria-hidden="true" />
      <div className="container-site grid gap-10 py-14 md:grid-cols-[1.3fr_repeat(3,1fr)] lg:grid-cols-[1.4fr_repeat(6,1fr)]">
        <div className="md:col-span-4 lg:col-span-1">
          <Link href="/" aria-label="The Pompeii Guide — home" className="inline-block">
            <Logo inverted />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/70">
            An independent, editorially-led guide to visiting Pompeii — tickets, tours, practical planning and the stories behind the ruins.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-ivory/55">
            Not affiliated with the Parco Archeologico di Pompei or the Italian Ministry of Culture. For official information visit{" "}
            <a href={SITE.officialParkUrl} className="underline hover:text-ivory" rel="noopener" target="_blank">
              pompeiisites.org
            </a>
            .
          </p>
        </div>

        {columns.map((col) => (
          <nav key={col.label} aria-label={col.label}>
            <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-ivory">
              {col.href ? <Link href={col.href} className="hover:text-ochre">{col.label}</Link> : col.label}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.children?.slice(0, 5).map((c) => (
                <li key={c.href}>
                  {c.bookHref ? (
                    <a href={c.bookHref} rel="sponsored nofollow noopener" target="_blank" className="hover:text-ivory hover:underline">{c.label}</a>
                  ) : (
                    <Link href={c.href} className="hover:text-ivory hover:underline">{c.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <nav aria-label="About The Pompeii Guide">
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-ivory">The Pompeii Guide</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {FOOTER_ABOUT.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ivory hover:underline">{l.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/pompeii-and-beyond/" className="hover:text-ivory hover:underline">Pompeii &amp; Beyond</Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-site flex flex-col gap-3 py-6 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.legalName || SITE.name}. Some links are affiliate links —{" "}
            <Link href="/affiliate-disclosure/" className="underline hover:text-ivory">how we earn money</Link>.
          </p>
          <div className="flex items-center gap-4">
            {settings.socials.map((s) => (
              <a key={s.url} href={s.url} rel="noopener me" target="_blank" className="hover:text-ivory">{s.label}</a>
            ))}
            <a href="/rss.xml" className="hover:text-ivory">RSS</a>
            <Link href="/search/" className="hover:text-ivory">Search</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
