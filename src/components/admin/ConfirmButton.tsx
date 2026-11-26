"use client";

import { useTransition } from "react";
import { cn } from "@/lib/utils";

/** Runs a bound server action after a confirm() prompt. */
export function ConfirmButton({ action, confirm, children, className }: { action: () => Promise<unknown>; confirm?: string; children: React.ReactNode; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={cn("disabled:opacity-50", className)}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          await action();
        });
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}
