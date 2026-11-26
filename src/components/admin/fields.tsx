import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-[3px] border border-stone-300 bg-white px-3 py-2 text-[15px] text-ink placeholder:text-stone-400 focus:border-pompeian focus:outline-none focus:ring-2 focus:ring-pompeian/15 aria-[invalid=true]:border-red-600";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
  required,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  error?: string[];
  children: ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-stone-700">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      {children}
      {error?.[0] ? (
        <p id={`${htmlFor}-error`} className="text-xs font-medium text-red-700">{error[0]}</p>
      ) : (
        hint && <p className="text-xs text-stone-500">{hint}</p>
      )}
    </div>
  );
}

export function Input({ error, ...props }: ComponentProps<"input"> & { error?: string[] }) {
  return <input {...props} aria-invalid={!!error?.[0] || undefined} aria-describedby={error?.[0] ? `${props.id}-error` : undefined} className={cn(inputCls, props.className)} />;
}

export function Textarea({ error, ...props }: ComponentProps<"textarea"> & { error?: string[] }) {
  return <textarea {...props} aria-invalid={!!error?.[0] || undefined} className={cn(inputCls, props.className)} />;
}

export function Select({ error, ...props }: ComponentProps<"select"> & { error?: string[] }) {
  return <select {...props} aria-invalid={!!error?.[0] || undefined} className={cn(inputCls, props.className)} />;
}

export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-sm text-stone-700">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-pompeian" />
      <span>
        {label}
        {hint && <span className="block text-xs text-stone-500">{hint}</span>}
      </span>
    </label>
  );
}

export function Panel({ title, children, className, description, actions }: { title: string; children: ReactNode; className?: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-md border border-stone-200 bg-white", className)}>
      <header className="flex items-start justify-between gap-3 border-b border-stone-100 px-4 py-3">
        <div>
          <h2 className="font-sans text-[0.95rem] font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-stone-500">{description}</p>}
        </div>
        {actions}
      </header>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

export function Counter({ value, min, max }: { value: string; min?: number; max: number }) {
  const n = [...value].length;
  const bad = n > max || (min !== undefined && n > 0 && n < min);
  return <span className={cn("tabular-nums", bad ? "font-semibold text-red-700" : "text-stone-400")}>{n}/{max}</span>;
}

export function Notice({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div role="status" className={ok ? "rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800" : "rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800"}>
      {children}
    </div>
  );
}

export const adminBtn = {
  primary: "inline-flex min-h-10 items-center justify-center rounded-[3px] bg-pompeian px-4 text-sm font-semibold text-white hover:bg-pompeian-dark disabled:opacity-60",
  secondary: "inline-flex min-h-10 items-center justify-center rounded-[3px] border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-50 disabled:opacity-60",
  danger: "inline-flex min-h-10 items-center justify-center rounded-[3px] border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50",
  link: "text-sm font-semibold text-pompeian hover:underline",
};
