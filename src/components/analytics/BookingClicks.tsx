"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { campaignSuffix, withCampaign } from "@/lib/tickets/campaign";

const SPONSORED = 'a[rel~="sponsored"]';
const isPartner = (a: HTMLAnchorElement) => /^https?:$/.test(a.protocol) && a.host !== location.host;

/**
 * Booking buttons link straight to the partner site (rel="sponsored"). This:
 * 1. sets each link's campaign code for the page it is on (…-home, …-tours, …-tickets; lib/tickets/campaign.ts),
 *    including menus that open later;
 * 2. counts each click in the background without delaying the visitor: one small beacon with the clicked URL, no cookies.
 */
export function BookingClicks() {
  const pathname = usePathname();

  useEffect(() => {
    const section = document.querySelector("[data-booking-section]")?.getAttribute("data-booking-section");
    const suffix = campaignSuffix(pathname, section);
    const apply = () => {
      for (const a of document.querySelectorAll<HTMLAnchorElement>(SPONSORED)) {
        if (!isPartner(a)) continue;
        const next = withCampaign(a.href, suffix);
        if (next !== a.href) a.href = next;
      }
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button > 1) return;
      const a = (e.target as Element | null)?.closest?.(SPONSORED) as HTMLAnchorElement | null;
      if (!a || !isPartner(a)) return;
      const data = new Blob([JSON.stringify({ url: a.href })], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/book-click", data)) fetch("/api/book-click", { method: "POST", body: data, keepalive: true }).catch(() => {});
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return null;
}
