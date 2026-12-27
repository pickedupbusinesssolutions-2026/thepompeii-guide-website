import Link from "next/link";
import { cn } from "@/lib/utils";

/** Small grey disclosure shown right under the booking links in an article. */
export function PartnerLine({ plural = false, className }: { plural?: boolean; className?: string }) {
  return (
    <p className={cn("text-xs text-ink-muted", className)}>
      <Link href="/affiliate-disclosure/" className="hover:underline">
        {plural ? "Partner links" : "Partner link"}: we may earn a commission
      </Link>
    </p>
  );
}
