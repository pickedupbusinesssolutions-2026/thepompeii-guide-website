"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Google Analytics 4, loaded only after the visitor opts in (GDPR / ePrivacy — many readers are in the EU).
 * Renders nothing at all when NEXT_PUBLIC_GA_ID is not set.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const KEY = "tpg-analytics-consent";

type Choice = "granted" | "denied" | null;
const listeners = new Set<() => void>();
const read = (): Choice => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return "denied";
  }
};
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
function setChoice(v: "granted" | "denied") {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function Analytics() {
  const choice = useSyncExternalStore(subscribe, read, () => "denied" as Choice);
  const pathname = usePathname();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded && choice === "granted") window.gtag?.("event", "page_view", { page_path: pathname });
  }, [pathname, loaded, choice]);

  if (!GA_ID) return null;

  return (
    <>
      {choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" onLoad={() => setLoaded(true)} />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true,send_page_view:false});`}
          </Script>
        </>
      )}
      {choice === null && (
        <ConsentBar pathname={pathname} />
      )}
    </>
  );
}

/**
 * Slim bar along the bottom edge: it doesn't cover the page, and Accept and Decline carry equal weight.
 * On articles it sits just above the sticky booking bar, so "Check availability" stays visible.
 */
function ConsentBar({ pathname }: { pathname: string }) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    // The observer fires once straight away, then whenever the page or the booking bar changes size.
    const update = () => setOffset(document.querySelector<HTMLElement>("[data-sticky-cta]")?.offsetHeight ?? 0);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    const cta = document.querySelector<HTMLElement>("[data-sticky-cta]");
    if (cta) ro.observe(cta);
    return () => ro.disconnect();
  }, [pathname]);

  return (
    <div role="region" aria-label="Analytics cookies" style={{ bottom: offset }} className="fixed inset-x-0 z-50 border-t border-ivory/15 bg-ink text-ivory shadow-[0_-6px_20px_-12px_rgba(0,0,0,0.5)]">
      <div className="container-site flex items-center gap-3 py-2 sm:gap-4 sm:py-2.5">
        <p className="min-w-0 flex-1 text-[0.8rem] leading-snug text-ivory/85 sm:text-[0.85rem]">
          We use Google Analytics cookies to see which guides help. No ad cookies.{" "}
          <Link href="/privacy-policy/" className="font-semibold text-ivory underline underline-offset-2">Privacy</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => setChoice("denied")} className="min-h-9 rounded-sm border border-ivory/40 px-3 text-[0.82rem] font-semibold text-ivory hover:border-ivory hover:bg-ivory/10">
            Decline
          </button>
          <button type="button" onClick={() => setChoice("granted")} className="min-h-9 rounded-sm border border-ivory bg-ivory px-3 text-[0.82rem] font-semibold text-ink hover:bg-white">
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
