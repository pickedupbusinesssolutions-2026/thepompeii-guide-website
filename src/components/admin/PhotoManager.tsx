"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { makeVariants } from "@/lib/images/resize-client";
import { variantAt } from "@/lib/images/variants";
import {
  createArticleImage,
  deleteArticleImage,
  moveArticleImage,
  planPhotosForArticle,
  updateArticleImage,
  uploadArticleImage,
  type SlotInput,
} from "@/server/actions/article-image.actions";
import { adminBtn, inputCls } from "@/components/admin/fields";
import { cn } from "@/lib/utils";

type Role = "FEATURED" | "INLINE" | "GALLERY";
type Shape = "WIDE" | "LANDSCAPE" | "PORTRAIT" | "SQUARE";
type Source = "PHOTO" | "LICENSED" | "AI_GENERATED";

export type Slot = {
  id: string;
  role: Role;
  sectionId: string | null;
  subject: string;
  shape: Shape;
  brief: string | null;
  url: string | null;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string | null;
  credit: string | null;
  source: Source;
};

type Section = { id: string; text: string; level: 2 | 3 };

const SHAPES: Record<Shape, { label: string; ratio: string }> = {
  WIDE: { label: "Wide 16:9 — hero, establishing view (1920 × 1080)", ratio: "16 / 9" },
  LANDSCAPE: { label: "Landscape 3:2 — standard photo (1800 × 1200)", ratio: "3 / 2" },
  PORTRAIT: { label: "Portrait 4:5 — architecture, detail (1200 × 1500)", ratio: "4 / 5" },
  SQUARE: { label: "Square 1:1 — gallery detail (1400 × 1400)", ratio: "1 / 1" },
};
const ROLES: Record<Role, string> = { FEATURED: "Featured (hero, cards, social)", INLINE: "Inline in a section", GALLERY: "Gallery (grouped in a section)" };
const SOURCES: Record<Source, string> = { AI_GENERATED: "AI-generated (labelled on the page)", PHOTO: "Own photograph", LICENSED: "Licensed / stock (credit required)" };

const baseName = (name: string) => name.replace(/\.[a-z0-9]+$/i, "").toLowerCase();

async function sendPhoto(id: string, file: File) {
  const set = await makeVariants(file);
  const fd = new FormData();
  fd.set("width", String(set.width));
  fd.set("height", String(set.height));
  for (const f of set.files) fd.set(`w${f.w}`, new File([f.blob], `${f.w}.webp`, { type: "image/webp" }));
  return uploadArticleImage(id, fd);
}

export function PhotoManager({ articleId, sections, slots }: { articleId: string; sections: Section[]; slots: Slot[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [bulk, setBulk] = useState<string | null>(null);
  const bulkRef = useRef<HTMLInputElement>(null);
  const sectionIds = new Set(sections.map((s) => s.id));
  const ready = slots.filter((s) => s.url).length;

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) =>
    start(async () => {
      const r = await fn();
      setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error ?? "Something went wrong." });
      router.refresh();
    });

  const bulkUpload = async (files: FileList) => {
    const bySubject = new Map(slots.map((s) => [s.subject, s]));
    const matched: [Slot, File][] = [];
    const unmatched: string[] = [];
    for (const f of Array.from(files)) {
      const slot = bySubject.get(baseName(f.name));
      if (slot) matched.push([slot, f]);
      else unmatched.push(f.name);
    }
    let done = 0;
    const errors: string[] = [];
    for (const [slot, f] of matched) {
      setBulk(`Resizing and uploading ${done + 1} of ${matched.length}: ${f.name}`);
      try {
        const r = await sendPhoto(slot.id, f);
        if (r.ok) done++;
        else errors.push(`${f.name}: ${r.error}`);
      } catch (e) {
        errors.push(`${f.name}: ${e instanceof Error ? e.message : "could not read the image"}`);
      }
    }
    setBulk(null);
    setMsg({
      ok: errors.length === 0 && unmatched.length === 0,
      text: [
        `${done} photo${done === 1 ? "" : "s"} uploaded.`,
        unmatched.length ? `No slot with that file name: ${unmatched.join(", ")}.` : "",
        errors.length ? `Failed: ${errors.join("; ")}` : "",
      ].filter(Boolean).join(" "),
    });
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <section className="rounded-md border border-stone-200 bg-white p-4 text-sm text-stone-700">
        <p className="font-semibold text-stone-900">
          {slots.length ? `${ready} of ${slots.length} photos ready` : "No photos planned yet"}
          {slots.length > ready && <span className="font-normal text-stone-500"> · planned photos are not shown on the site until a file is uploaded</span>}
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-stone-600">
          <li><strong>Plan</strong>: “Create photo plan” reads the article and proposes photos for the sections that need one, each with a brief written for that section.</li>
          <li><strong>Make the photos</strong>: download the briefs and generate them in Antigravity / Gemini (or shoot / license them) at the stated size, saved under the given file name.</li>
          <li><strong>Upload</strong>: “Upload several” matches files to slots by name. Photos are resized into fast WebP sizes in your browser first, so large PNGs are fine.</li>
          <li><strong>Check</strong>: every photo must show the real site accurately, and its alt text must describe what the final picture shows.</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={pending} className={adminBtn.primary} onClick={() => run(() => planPhotosForArticle(articleId), "Photo plan updated.")}>
            {slots.length ? "Plan photos for sections without one" : "Create photo plan"}
          </button>
          {slots.length > ready && (
            <a href={`/admin/articles/${articleId}/photos/briefs/`} download className={adminBtn.secondary}>Download briefs (.md)</a>
          )}
          <button type="button" disabled={pending || !!bulk || !slots.length} className={adminBtn.secondary} onClick={() => bulkRef.current?.click()}>
            Upload several…
          </button>
          <input ref={bulkRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.length && void bulkUpload(e.target.files)} />
          <button
            type="button"
            disabled={pending}
            className={adminBtn.secondary}
            onClick={() =>
              run(
                () => createArticleImage(articleId, { role: "INLINE", sectionId: sections[0]?.id ?? null, subject: "pompeii-photo", shape: "LANDSCAPE", brief: null, alt: "", caption: null, credit: null, source: "PHOTO" }),
                "Empty photo slot added at the end.",
              )
            }
          >
            ＋ Add photo
          </button>
        </div>
        {bulk && <p role="status" className="mt-3 text-sm text-stone-700">{bulk}</p>}
        {msg && !bulk && <p role="status" className={cn("mt-3 text-sm", msg.ok ? "text-green-700" : "text-red-700")}>{msg.text}</p>}
      </section>

      <ol className="space-y-4">
        {slots.map((s, i) => (
          <SlotCard key={`${s.id}-${s.url ?? ""}`} slot={s} index={i} total={slots.length} sections={sections} missingSection={!!s.sectionId && !sectionIds.has(s.sectionId)} />
        ))}
      </ol>
    </div>
  );
}

function SlotCard({ slot, index, total, sections, missingSection }: { slot: Slot; index: number; total: number; sections: Section[]; missingSection: boolean }) {
  const router = useRouter();
  const [v, setV] = useState<SlotInput>({
    role: slot.role,
    sectionId: slot.sectionId,
    subject: slot.subject,
    shape: slot.shape,
    brief: slot.brief,
    alt: slot.alt,
    caption: slot.caption,
    credit: slot.credit,
    source: slot.source,
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof SlotInput>(k: K, val: SlotInput[K]) => setV((x) => ({ ...x, [k]: val }));

  const act = async (label: string, fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) => {
    setBusy(label);
    try {
      const r = await fn();
      setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error ?? "Something went wrong." });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Something went wrong." });
    }
    setBusy(null);
    router.refresh();
  };

  const label = "block text-xs font-semibold uppercase tracking-wide text-stone-500";
  return (
    <li className="grid gap-4 rounded-md border border-stone-200 bg-white p-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div>
        <div className="relative overflow-hidden rounded bg-stone-100" style={{ aspectRatio: slot.url && slot.width && slot.height ? `${slot.width} / ${slot.height}` : SHAPES[slot.shape].ratio }}>
          {slot.url ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of the stored WebP
            <img src={variantAt(slot.url, 480)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 grid place-items-center p-3 text-center text-xs text-stone-500">
              Planned photo
              <br />
              {SHAPES[slot.shape].label.split(" — ")[0]}
            </div>
          )}
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-stone-500">#{index + 1}</span>
          <span className={cn("rounded px-1.5 py-0.5 font-semibold", slot.url ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800")}>{slot.url ? "On the page" : "Planned"}</span>
          {slot.url && slot.width && <span className="text-stone-500">{slot.width} × {slot.height}px</span>}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={adminBtn.secondary} disabled={!!busy} onClick={() => fileRef.current?.click()}>
            {busy === "upload" ? "Uploading…" : slot.url ? "Replace" : "Upload"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void act("upload", () => sendPhoto(slot.id, f), "Photo uploaded.");
            }}
          />
          <button type="button" className={adminBtn.secondary} aria-label="Move up" disabled={!!busy || index === 0} onClick={() => act("move", () => moveArticleImage(slot.id, -1), "Moved.")}>↑</button>
          <button type="button" className={adminBtn.secondary} aria-label="Move down" disabled={!!busy || index === total - 1} onClick={() => act("move", () => moveArticleImage(slot.id, 1), "Moved.")}>↓</button>
          <button
            type="button"
            className={adminBtn.danger}
            disabled={!!busy}
            onClick={() => window.confirm("Remove this photo from the article? The file stays in the media library.") && act("delete", () => deleteArticleImage(slot.id), "Removed.")}
          >
            Delete
          </button>
        </div>
      </div>

      <form
        className="grid gap-3 md:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          void act("save", () => updateArticleImage(slot.id, v), "Saved.");
        }}
      >
        <label className={label}>
          Role
          <select className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.role} onChange={(e) => set("role", e.target.value as Role)}>
            {Object.entries(ROLES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
        <label className={label}>
          Position in the article
          <select
            className={`${inputCls} mt-1 font-normal normal-case tracking-normal`}
            value={v.sectionId ?? ""}
            disabled={v.role === "FEATURED"}
            onChange={(e) => set("sectionId", e.target.value || null)}
          >
            <option value="">After the introduction</option>
            {missingSection && <option value={slot.sectionId!}>⚠ Heading no longer in the article</option>}
            {sections.map((s) => <option key={s.id} value={s.id}>{s.level === 3 ? "— " : ""}{s.text}</option>)}
          </select>
        </label>
        <label className={label}>
          File name (subject)
          <input className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.subject} onChange={(e) => set("subject", e.target.value)} placeholder="pompeii-forum-temple-of-jupiter" />
        </label>
        <label className={label}>
          Composition
          <select className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.shape} onChange={(e) => set("shape", e.target.value as Shape)}>
            {Object.entries(SHAPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}
          </select>
        </label>
        <label className={cn(label, "md:col-span-2")}>
          Alt text — describe what the photo shows
          <input className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.alt} maxLength={200} onChange={(e) => set("alt", e.target.value)} />
          {slot.url && !v.alt.trim() && <span className="mt-1 block font-normal normal-case tracking-normal text-red-700">Alt text is required for published photos.</span>}
        </label>
        <label className={label}>
          Caption (optional, only if it adds context)
          <input className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.caption ?? ""} maxLength={300} onChange={(e) => set("caption", e.target.value || null)} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>
            Source
            <select className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.source} onChange={(e) => set("source", e.target.value as Source)}>
              {Object.entries(SOURCES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
          </label>
          <label className={label}>
            Credit
            <input className={`${inputCls} mt-1 font-normal normal-case tracking-normal`} value={v.credit ?? ""} maxLength={200} onChange={(e) => set("credit", e.target.value || null)} placeholder="Photo: Name / licence" />
          </label>
        </div>
        <label className={cn(label, "md:col-span-2")}>
          <span className="flex items-center justify-between gap-2">
            Brief / image prompt
            {v.brief && (
              <button type="button" className="font-semibold normal-case tracking-normal text-pompeian hover:underline" onClick={() => void navigator.clipboard.writeText(v.brief ?? "").then(() => setMsg({ ok: true, text: "Prompt copied." }))}>
                Copy prompt
              </button>
            )}
          </span>
          <textarea className={`${inputCls} mt-1 min-h-40 font-mono text-[0.8rem] font-normal normal-case tracking-normal`} value={v.brief ?? ""} onChange={(e) => set("brief", e.target.value || null)} />
        </label>
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button className={adminBtn.primary} disabled={!!busy}>{busy === "save" ? "Saving…" : "Save"}</button>
          {missingSection && <span className="text-sm text-amber-800">This photo’s heading was renamed or removed — choose a new position.</span>}
          {msg && <span role="status" className={cn("text-sm", msg.ok ? "text-green-700" : "text-red-700")}>{msg.text}</span>}
        </div>
      </form>
    </li>
  );
}
