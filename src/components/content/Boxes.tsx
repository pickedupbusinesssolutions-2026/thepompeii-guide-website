import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * React versions of the editor's boxes, for hand-built pages (home, legal, about).
 * They share the .article-body styles, so they must be rendered inside an `.article-body` container.
 */
type Kind = "info" | "tip" | "warning" | "verify" | "highlight" | "pros" | "cons";

export function Box({ kind, children, className }: { kind: Kind; children: ReactNode; className?: string }) {
  return (
    <aside data-box={kind} className={className}>
      {children}
    </aside>
  );
}

export const InfoBox = (p: { children: ReactNode; className?: string }) => <Box kind="info" {...p} />;
export const TipBox = (p: { children: ReactNode; className?: string }) => <Box kind="tip" {...p} />;
export const WarningBox = (p: { children: ReactNode; className?: string }) => <Box kind="warning" {...p} />;
export const VerifyBox = (p: { children: ReactNode; className?: string }) => <Box kind="verify" {...p} />;

/** Owner-to-complete placeholder on legal pages. Highly visible on purpose. */
export function Placeholder({ children }: { children: ReactNode }) {
  return <mark className={cn("rounded-sm bg-ochre-soft px-1 font-semibold text-pompeian-dark")}>[{children}]</mark>;
}
