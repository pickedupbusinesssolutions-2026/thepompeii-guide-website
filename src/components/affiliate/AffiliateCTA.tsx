import Link from "next/link";
import { affiliateHref } from "@/lib/content/render";
import { cn } from "@/lib/utils";

/**
 * Contextual, non-aggressive affiliate call to action.
 * Always links through /go/<key>/ (click counted, rel="sponsored") and labels itself as a partner link.
 */
export function AffiliateCTA({
  linkKey,
  title,
  text,
  label,
  className,
  tone = "light",
}: {
  linkKey: string;
  title: string;
  text?: string;
  label: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <aside aria-label={title} className={cn("border p-6 sm:p-7", dark ? "border-transparent bg-ink text-ivory" : "border-line border-t-[3px] border-t-pompeian bg-paper", className)}>
      <p className={cn("font-serif text-[1.35rem] font-semibold leading-tight", dark ? "text-ivory" : "text-ink")}>{title}</p>
      {text && <p className={cn("mt-2 text-[1rem] leading-relaxed", dark ? "text-ivory/75" : "text-ink-soft")}>{text}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={affiliateHref(linkKey)} rel="sponsored nofollow noopener" target="_blank" className={dark ? "btn bg-ivory text-ink hover:bg-white" : "btn-primary"}>
          {label} <span aria-hidden="true">→</span>
          <span className="sr-only"> (opens partner site in a new tab)</span>
        </a>
        <Link href="/affiliate-disclosure/" className={cn("text-xs underline", dark ? "text-ivory/60 hover:text-ivory" : "text-ink-muted hover:text-ink")}>
          Partner link — we may earn a commission
        </Link>
      </div>
    </aside>
  );
}

/** Short disclosure shown near the top of articles that contain affiliate links. */
export function AffiliateNote() {
  return (
    <p className="border-l-2 border-ochre bg-ochre-soft/60 px-4 py-2.5 text-[0.85rem] leading-relaxed text-ink-soft">
      Some links in this guide are affiliate links: if you book through them we may earn a commission, at no extra cost to you.
      It never changes what we recommend. <Link href="/affiliate-disclosure/" className="font-semibold underline">Read our disclosure</Link>.
    </p>
  );
}
