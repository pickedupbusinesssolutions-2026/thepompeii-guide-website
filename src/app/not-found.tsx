import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MAIN_NAV } from "@/lib/site";
import { getLiveLink, liveNav } from "@/lib/content/live-links";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const nav = liveNav(MAIN_NAV, await getLiveLink());
  return (
    <>
      <Header />
      <main id="main" className="container-site flex-1 py-20">
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">This page is lost under the ash</h1>
        <p className="mt-4 max-w-xl text-lg text-ink-soft">The page you were looking for doesn’t exist or has moved. Try searching, or start from one of our main sections.</p>
        <form action="/search/" method="get" role="search" className="mt-8 flex max-w-lg gap-2">
          <label htmlFor="nf-q" className="sr-only">Search</label>
          <input id="nf-q" name="q" type="search" placeholder="Search the guide" className="min-h-12 flex-1 rounded-[3px] border border-line bg-paper px-4" />
          <button className="btn-primary min-h-12">Search</button>
        </form>
        <ul className="mt-10 flex flex-wrap gap-3">
          {nav.flatMap((n) => (n.href ? [{ label: n.label, href: n.href }] : [])).map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="btn-secondary">{n.label}</Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
