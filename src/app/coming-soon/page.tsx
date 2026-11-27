import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — Coming soon` },
  description: "An independent guide to visiting Pompeii. Coming soon.",
  robots: { index: false, follow: false },
};

/** Shown to visitors while the site is in private mode (see src/proxy.ts). */
export default function ComingSoonPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-pompeian px-6 py-20 text-center text-ivory">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-ivory/75">{SITE.name}</p>
      <h1 className="mt-5 max-w-2xl text-[2.4rem] font-semibold leading-[1.08] tracking-tight text-ivory sm:text-6xl">Coming soon</h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85">
        We are putting the finishing touches to an independent guide to visiting Pompeii — tickets, tours, travel advice and the sights not to miss.
      </p>
      <Link href="/login/" className="mt-12 text-xs text-ivory/50 hover:text-ivory/80">Editor login</Link>
    </main>
  );
}
