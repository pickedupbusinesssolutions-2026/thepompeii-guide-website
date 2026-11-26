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
        <div role="dialog" aria-label="Analytics cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl border border-line bg-paper p-4 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.35)] sm:inset-x-auto sm:right-4">
          <p className="text-sm leading-relaxed text-ink-soft">
            May we use Google Analytics cookies to understand which guides are useful? No advertising cookies are set.{" "}
            <Link href="/privacy-policy/" className="font-semibold underline">Privacy policy</Link>
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setChoice("granted")} className="btn-primary !min-h-10 text-sm">Accept analytics</button>
            <button type="button" onClick={() => setChoice("denied")} className="btn-secondary !min-h-10 text-sm">Decline</button>
          </div>
        </div>
      )}
    </>
  );
}
