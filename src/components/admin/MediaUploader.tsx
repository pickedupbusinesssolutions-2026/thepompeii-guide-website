"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadImage } from "@/server/actions/media.actions";
import { adminBtn, inputCls } from "@/components/admin/fields";

export function MediaUploader() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="grid gap-3 rounded-md border border-stone-200 bg-white p-4 md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-end"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        const res = await uploadImage(new FormData(form));
        setBusy(false);
        setMsg(res.ok ? { ok: true, text: `Uploaded: ${res.url}` } : { ok: false, text: res.error });
        if (res.ok) {
          form.reset();
          router.refresh();
        }
      }}
    >
      <label className="text-sm font-semibold text-stone-700">
        Image (JPG, PNG, WebP, GIF · max 5 MB)
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required className="mt-1 block w-full text-sm file:mr-3 file:rounded-[3px] file:border-0 file:bg-pompeian-soft file:px-3 file:py-2 file:font-semibold file:text-pompeian-dark" />
      </label>
      <label className="text-sm font-semibold text-stone-700">
        Alt text
        <input name="alt" required className={`${inputCls} mt-1 font-normal`} placeholder="Describe the image" />
      </label>
      <label className="text-sm font-semibold text-stone-700">
        Caption / credit
        <input name="caption" className={`${inputCls} mt-1 font-normal`} placeholder="Photo: …, licence …" />
      </label>
      <button disabled={busy} className={adminBtn.primary}>{busy ? "Uploading…" : "Upload"}</button>
      {msg && <p role="status" className={msg.ok ? "text-sm text-green-700 md:col-span-4" : "text-sm text-red-700 md:col-span-4"}>{msg.text}</p>}
    </form>
  );
}
