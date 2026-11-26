import { cn } from "@/lib/utils";

/** Text-based logo: a small temple-front mark + serif wordmark. Replace with a final asset later if wanted. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("shrink-0", className)}>
      <rect width="64" height="64" rx="4" fill="currentColor" />
      <path d="M14 50h36M16 46h32M19 22h26M17 18h30l-15-8z" stroke="#f8f4ec" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M22 23v22M29 23v22M35 23v22M42 23v22" stroke="#f8f4ec" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={cn("h-9 w-9", inverted ? "text-ivory/15" : "text-pompeian")} />
      <span className="flex flex-col leading-none">
        <span className={cn("text-[0.62rem] font-semibold uppercase tracking-[0.32em]", inverted ? "text-ivory/70" : "text-ink-muted")}>The</span>
        <span className={cn("font-serif text-[1.35rem] font-semibold tracking-tight", inverted ? "text-ivory" : "text-ink")}>
          Pompeii Guide
        </span>
      </span>
    </span>
  );
}
