import Link from "next/link";
import { cn } from "@/lib/utils";

/** Short, visible disclosure placed next to product areas. */
export function AffiliateNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-[0.78rem] leading-relaxed text-ink-muted", className)}>
      Some booking links are affiliate links: if you book through them we may earn a commission, at no extra cost to you. It never changes which options we recommend.{" "}
      <Link href="/affiliate-disclosure/" className="underline decoration-line underline-offset-2 hover:text-ink">
        How this works
      </Link>
    </p>
  );
}
