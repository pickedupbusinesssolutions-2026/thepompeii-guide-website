"use client";

import { useEffect } from "react";
import { PartnerLine } from "@/components/affiliate/PartnerLine";

/** GetYourGuide partner settings used by every widget in the owner's docs. */
const GYG = { partnerId: "M17SZQL", locale: "en-US", currency: "EUR", variant: "horizontal" } as const;
const SCRIPT_SRC = "https://widget.getyourguide.com/dist/pa.umd.production.min.js";

/**
 * GetYourGuide availability widget, exactly as the code in the doc: the partner script turns this element
 * into the live widget (photo, rating, price, dates, "Check availability").
 * After client-side navigation the script is added again so it picks up the new widgets on the page.
 */
export function GygWidget({ tour, cmp }: { tour: string; cmp: string }) {
  useEffect(() => {
    document.querySelectorAll(`script[src="${SCRIPT_SRC}"]`).forEach((s) => s.remove());
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.dataset.gygPartnerId = GYG.partnerId;
    document.body.appendChild(s);
  }, [tour]);

  return (
    <div className="my-8">
      <div className="min-h-[23.5rem] sm:min-h-[22rem]">
        <div
          data-gyg-href="https://widget.getyourguide.com/default/availability.frame"
          data-gyg-tour-id={tour}
          data-gyg-locale-code={GYG.locale}
          data-gyg-currency={GYG.currency}
          data-gyg-widget="availability"
          data-gyg-variant={GYG.variant}
          data-gyg-partner-id={GYG.partnerId}
          data-gyg-cmp={cmp || undefined}
        >
          <span className="text-sm text-ink-muted">
            Powered by{" "}
            <a target="_blank" rel="sponsored noopener" href="https://www.getyourguide.com/pompei-campania-l156880/" className="underline">
              GetYourGuide
            </a>
          </span>
        </div>
      </div>
      <PartnerLine className="mt-2" />
    </div>
  );
}
