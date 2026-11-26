import Link from "next/link";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  href,
  linkLabel,
  id,
  className,
  as: H = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  href?: string;
  linkLabel?: string;
  id?: string;
  className?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <H id={id} className="mt-1 text-[1.75rem] font-semibold leading-tight sm:text-[2.1rem]">{title}</H>
        {intro && <p className="mt-2 text-[1.02rem] leading-relaxed text-ink-soft">{intro}</p>}
      </div>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-pompeian hover:underline">
          {linkLabel ?? "View all"} →
        </Link>
      )}
    </div>
  );
}
