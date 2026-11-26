"use client";

import { inputCls } from "@/components/admin/fields";

type Col = { key: string; label: string; textarea?: boolean; placeholder?: string };

/** Editable list of small records (FAQs, quick facts, sources, social links). */
export function ListEditor({
  items,
  onChange,
  columns,
  addLabel,
  max = 30,
}: {
  items: Record<string, string>[];
  onChange: (items: Record<string, string>[]) => void;
  columns: Col[];
  addLabel: string;
  max?: number;
}) {
  const set = (i: number, key: string, v: string) => onChange(items.map((x, j) => (j === i ? { ...x, [key]: v } : x)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="space-y-2 rounded-md border border-stone-200 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-500">#{i + 1}</span>
            <span className="flex gap-3 font-semibold">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-stone-500 disabled:opacity-30" aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="text-stone-500 disabled:opacity-30" aria-label="Move down">↓</button>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-red-700 hover:underline">Remove</button>
            </span>
          </div>
          {columns.map((c) =>
            c.textarea ? (
              <textarea key={c.key} aria-label={`${c.label} ${i + 1}`} placeholder={c.placeholder ?? c.label} rows={3} className={inputCls} value={it[c.key] ?? ""} onChange={(e) => set(i, c.key, e.target.value)} />
            ) : (
              <input key={c.key} aria-label={`${c.label} ${i + 1}`} placeholder={c.placeholder ?? c.label} className={inputCls} value={it[c.key] ?? ""} onChange={(e) => set(i, c.key, e.target.value)} />
            ),
          )}
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, Object.fromEntries(columns.map((c) => [c.key, ""]))])} className="w-full rounded-md border border-dashed border-stone-400 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50">
          ＋ {addLabel}
        </button>
      )}
    </div>
  );
}
