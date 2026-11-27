"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { planPhotosForAll } from "@/server/actions/article-image.actions";
import { adminBtn } from "@/components/admin/fields";

export function PlanAllButton({ count }: { count: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        disabled={pending}
        className={adminBtn.primary}
        onClick={() =>
          start(async () => {
            const r = await planPhotosForAll();
            setMsg(r.ok ? `Planned ${r.added} photos for ${r.articles} articles.` : r.error);
            router.refresh();
          })
        }
      >
        {pending ? "Planning…" : `Plan photos for ${count} article${count === 1 ? "" : "s"}`}
      </button>
      {msg && <span role="status" className="text-sm text-stone-600">{msg}</span>}
    </span>
  );
}
