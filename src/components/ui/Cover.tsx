import { cn } from "@/lib/utils";

const PALETTES: Record<string, { bg: string; fg: string; accent: string }> = {
  "pompeii-tickets": { bg: "#9b2a1e", fg: "#f8f4ec", accent: "#e0b46a" },
  "pompeii-tours": { bg: "#24505b", fg: "#f8f4ec", accent: "#e0b46a" },
  "plan-your-visit": { bg: "#4d5a37", fg: "#f8f4ec", accent: "#efe7d8" },
  "what-to-see": { bg: "#b65a36", fg: "#fffdf8", accent: "#1d1915" },
  "travel-guide": { bg: "#1d1915", fg: "#f8f4ec", accent: "#b8862f" },
  "pompeii-and-beyond": { bg: "#7a1f15", fg: "#f8f4ec", accent: "#e0b46a" },
};

/**
 * Original typographic cover used wherever an article has no licensed photo yet.
 * Pure SVG/CSS — no copyrighted imagery, no layout shift, ~1 KB.
 */
export function Cover({ category, label, className, size = "md" }: { category: string; label: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const p = PALETTES[category] ?? PALETTES["travel-guide"];
  return (
    <div className={cn("relative isolate flex overflow-hidden", className)} style={{ background: p.bg, color: p.fg }} aria-hidden="true">
      <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.13]" preserveAspectRatio="xMidYMax slice" viewBox="0 0 400 225">
        {/* Vesuvius profile + colonnade, drawn for this site */}
        <path d="M0 170 L95 150 L150 92 L170 80 L186 88 L205 74 L230 96 L290 140 L400 160 V225 H0Z" fill={p.fg} />
        <g fill={p.bg} opacity="0.9">
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={40 + i * 40} y="160" width="10" height="65" />
          ))}
        </g>
        <rect x="30" y="150" width="340" height="10" fill={p.fg} />
      </svg>
      <div className="m-auto flex flex-col items-center gap-2 px-6 text-center">
        <span className="block h-px w-10" style={{ background: p.accent }} />
        <span className={cn("font-serif font-semibold leading-tight", size === "sm" ? "text-base" : size === "lg" ? "text-3xl sm:text-4xl" : "text-xl")}>{label}</span>
        <span className="block h-px w-10" style={{ background: p.accent }} />
      </div>
    </div>
  );
}
