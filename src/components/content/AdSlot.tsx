/**
 * Reserved position for future display ads. Renders nothing today, so it costs no layout space.
 * When ads are added, give the slot a fixed min-height here to avoid layout shift (CLS).
 */
export function AdSlot({ name }: { name: "article-mid" | "article-end" | "sidebar" | "category" }) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return null;
  return <div data-ad-slot={name} className="my-10 min-h-[280px]" aria-hidden="true" />;
}
