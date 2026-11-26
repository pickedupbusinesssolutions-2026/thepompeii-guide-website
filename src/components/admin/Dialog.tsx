"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { inputCls } from "@/components/admin/fields";

export type DialogField = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "select" | "url";
  value?: string;
  options?: { value: string; label: string }[];
  list?: { value: string; label: string }[]; // datalist suggestions
  hint?: string;
  required?: boolean;
};

type Request = { title: string; fields: DialogField[]; submitLabel?: string; resolve: (v: Record<string, string> | null) => void };

/** Small accessible modal form (native <dialog>) used by the editor instead of window.prompt. */
export function useFormDialog() {
  const [req, setReq] = useState<Request | null>(null);
  const ask = useCallback(
    (title: string, fields: DialogField[], submitLabel?: string) =>
      new Promise<Record<string, string> | null>((resolve) => setReq({ title, fields, submitLabel, resolve })),
    [],
  );
  const element = req ? <FormDialog key={req.title + req.fields.map((f) => f.name).join()} req={req} onDone={() => setReq(null)} /> : null;
  return { ask, element };
}

function FormDialog({ req, onDone }: { req: Request; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const close = (v: Record<string, string> | null) => {
    req.resolve(v);
    ref.current?.close();
    onDone();
  };
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close(null);
      }}
      className="w-[min(34rem,calc(100vw-2rem))] rounded-md border border-stone-300 bg-white p-0 shadow-2xl backdrop:bg-black/40"
    >
      <form
        className="space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          close(Object.fromEntries(req.fields.map((f) => [f.name, String(fd.get(f.name) ?? "").trim()])));
        }}
      >
        <h2 className="font-sans text-lg font-bold">{req.title}</h2>
        {req.fields.map((f) => {
          const id = `dlg-${f.name}`;
          return (
            <div key={f.name} className="space-y-1">
              <label htmlFor={id} className="block text-sm font-semibold text-stone-700">{f.label}</label>
              {f.type === "textarea" ? (
                <textarea id={id} name={f.name} defaultValue={f.value} rows={3} className={inputCls} required={f.required} />
              ) : f.type === "select" ? (
                <select id={id} name={f.name} defaultValue={f.value} className={inputCls} required={f.required}>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : (
                <>
                  <input id={id} name={f.name} defaultValue={f.value} className={inputCls} required={f.required} list={f.list ? `${id}-list` : undefined} autoComplete="off" />
                  {f.list && (
                    <datalist id={`${id}-list`}>
                      {f.list.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </datalist>
                  )}
                </>
              )}
              {f.hint && <p className="text-xs text-stone-500">{f.hint}</p>}
            </div>
          );
        })}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => close(null)} className="min-h-10 rounded-[3px] border border-stone-300 px-4 text-sm font-semibold">Cancel</button>
          <button type="submit" className="min-h-10 rounded-[3px] bg-pompeian px-4 text-sm font-semibold text-white">{req.submitLabel ?? "Insert"}</button>
        </div>
      </form>
    </dialog>
  );
}
