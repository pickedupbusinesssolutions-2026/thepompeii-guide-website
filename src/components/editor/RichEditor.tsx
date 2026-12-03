"use client";

import { useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import { AffLink, BOX_OPTIONS, Box, CtaBlock, Figure, ProductsBlock } from "@/components/editor/extensions";
import { useFormDialog } from "@/components/admin/Dialog";
import { uploadImage } from "@/server/actions/media.actions";
import { cn } from "@/lib/utils";

export type EditorLinkOption = { value: string; label: string };

const TEMPLATES: { label: string; html: string }[] = [
  {
    label: "Comparison table",
    html:
      "<table><thead><tr><th>Option</th><th>Best for</th><th>Duration</th><th>Notes</th></tr></thead><tbody>" +
      "<tr><td>…</td><td>…</td><td>…</td><td>…</td></tr><tr><td>…</td><td>…</td><td>…</td><td>…</td></tr></tbody></table><p></p>",
  },
  {
    label: "Price table (verify prices)",
    html:
      "<table><thead><tr><th>Ticket</th><th>Who it’s for</th><th>Price</th><th>Where to buy</th></tr></thead><tbody>" +
      "<tr><td>…</td><td>…</td><td>Check official site</td><td>…</td></tr></tbody></table>" +
      '<aside data-box="verify"><p>Prices change. Confirm the current price on the official website before booking.</p></aside><p></p>',
  },
  {
    label: "Pros & cons",
    html: '<aside data-box="pros"><ul><li>…</li><li>…</li></ul></aside><aside data-box="cons"><ul><li>…</li><li>…</li></ul></aside><p></p>',
  },
  {
    label: "Step-by-step",
    html: "<h2>Step by step</h2><ol><li><strong>…</strong> …</li><li><strong>…</strong> …</li><li><strong>…</strong> …</li></ol><p></p>",
  },
];

/**
 * Long-form article editor (admin only — never shipped to public pages).
 * Output is semantic HTML (headings, lists, tables, figure, aside) that the server sanitises again on save.
 */
export function RichEditor({
  initialHtml,
  onChange,
  internalLinks,
  affiliateKeys,
  minimal = false,
}: {
  initialHtml: string;
  onChange: (html: string) => void;
  internalLinks: EditorLinkOption[];
  affiliateKeys: EditorLinkOption[];
  minimal?: boolean;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto", "tel"], HTMLAttributes: { rel: null, target: null } },
      }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder: "Start with a direct answer, then the detail. Paste from Google Docs or Word keeps headings, lists and tables." }),
      Box,
      CtaBlock,
      ProductsBlock,
      AffLink,
      Figure,
    ],
    content: initialHtml,
    editorProps: { attributes: { class: "tiptap article-body px-4 py-5 sm:px-8", "aria-label": "Article content" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  if (!editor) return <div className="min-h-[30rem] rounded-md border border-stone-300 bg-white" aria-busy="true" />;

  return (
    <div className="rounded-md border border-stone-300 bg-white focus-within:border-pompeian">
      <Toolbar editor={editor} internalLinks={internalLinks} affiliateKeys={affiliateKeys} minimal={minimal} />
      <EditorContent editor={editor} />
    </div>
  );
}

function Btn({ onClick, active, title, children, disabled }: { onClick: () => void; active?: boolean; title: string; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn("flex h-9 min-w-9 items-center justify-center rounded-[3px] px-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-30", active && "bg-pompeian-soft text-pompeian-dark")}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-6 w-px bg-stone-200" aria-hidden="true" />;

function Toolbar({ editor, internalLinks, affiliateKeys, minimal }: { editor: Editor; internalLinks: EditorLinkOption[]; affiliateKeys: EditorLinkOption[]; minimal: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { ask, element } = useFormDialog();
  const c = () => editor.chain().focus();

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      p: e.isActive("paragraph"),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      aff: e.isActive("affLink"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      table: e.isActive("table"),
      box: e.isActive("box"),
      figure: e.isActive("figure"),
      cta: e.isActive("ctaBlock"),
      products: e.isActive("productsBlock"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });

  const externalLink = async () => {
    const prev = (editor.getAttributes("link").href as string | undefined) ?? "";
    const v = await ask("Link", [
      { name: "href", label: "URL", value: prev || "https://", hint: "Full https:// address, or a path on this site like /plan-your-visit/opening-hours/. Leave empty to remove." },
      { name: "rel", label: "Link type", type: "select", value: (editor.getAttributes("link").rel as string) || "", options: [{ value: "", label: "Normal editorial link" }, { value: "sponsored", label: "Paid / sponsored link (rel=sponsored)" }, { value: "nofollow", label: "Untrusted link (rel=nofollow)" }] },
    ], "Apply");
    if (!v) return;
    if (!v.href || v.href === "https://") return c().extendMarkRange("link").unsetLink().run();
    if (!/^(https?:\/\/|mailto:|tel:|\/)/i.test(v.href)) return window.alert("Links must start with https://, mailto:, tel: or /");
    c().extendMarkRange("link").setLink({ href: v.href, rel: v.rel || null } as { href: string }).run();
  };

  const internalLink = async () => {
    const v = await ask("Internal link", [
      { name: "href", label: "Page on this site", list: internalLinks, value: (editor.getAttributes("link").href as string) || "", hint: "Start typing an article title or path. Use descriptive anchor text, not “click here”." },
    ]);
    if (!v?.href) return;
    if (!v.href.startsWith("/")) return window.alert("Internal links start with / (pick from the list)");
    const href = v.href.endsWith("/") || v.href.includes("#") ? v.href : `${v.href}/`;
    if (editor.state.selection.empty) {
      const label = internalLinks.find((l) => l.value === v.href)?.label ?? href;
      c().insertContent({ type: "text", text: label, marks: [{ type: "link", attrs: { href } }] }).run();
    } else c().extendMarkRange("link").setLink({ href }).run();
  };

  const affiliateLink = async () => {
    if (!affiliateKeys.length) return window.alert("Create an affiliate link first (Admin → Affiliate links).");
    if (s.aff) return c().extendMarkRange("affLink").unsetMark("affLink").run();
    const v = await ask("Affiliate link", [{ name: "key", label: "Partner link", type: "select", options: affiliateKeys, value: affiliateKeys[0]?.value }], "Apply");
    if (!v?.key) return;
    if (editor.state.selection.empty) {
      const label = affiliateKeys.find((k) => k.value === v.key)?.label.split(" — ")[0] ?? "See options";
      c().insertContent({ type: "text", text: label, marks: [{ type: "affLink", attrs: { key: v.key } }] }).run();
    } else c().setMark("affLink", { key: v.key }).run();
  };

  const ctaBlock = async () => {
    if (!affiliateKeys.length) return window.alert("Create an affiliate link first (Admin → Affiliate links).");
    const cur = s.cta ? editor.getAttributes("ctaBlock") : {};
    const v = await ask("Booking / CTA box", [
      { name: "key", label: "Partner link", type: "select", options: affiliateKeys, value: cur.key || affiliateKeys[0]?.value },
      { name: "title", label: "Heading", value: cur.title || "Pompeii tickets", required: true },
      { name: "text", label: "Short text", type: "textarea", value: cur.text || "Check current ticket options, availability and prices." },
      { name: "label", label: "Button text", value: cur.label || "View ticket options", hint: "Honest and specific: “Check availability”, “Compare tours”." },
    ], s.cta ? "Update" : "Insert");
    if (!v) return;
    if (s.cta) c().updateAttributes("ctaBlock", v).run();
    else c().insertContent({ type: "ctaBlock", attrs: v }).run();
  };

  const productsBlock = async () => {
    const cur = s.products ? editor.getAttributes("productsBlock") : {};
    const v = await ask("Products block", [
      { name: "products", label: "Product slugs", value: cur.products || "", hint: "Comma-separated slugs from Admin → Tickets & tours, or “all”. The first Top Tickets block of an article becomes its Top Tickets list." },
      {
        name: "variant",
        label: "Layout",
        type: "select",
        options: [
          { value: "grid", label: "Top Tickets list" },
          { value: "widget", label: "GetYourGuide availability widget" },
          { value: "feature", label: "Wide booking box" },
          { value: "table", label: "Comparison table" },
        ],
        value: cur.variant || "grid",
      },
      { name: "labels", label: "Top Tickets wording", value: cur.labels || "", hint: "Optional. One label per product, in the same order, separated by |" },
      { name: "gygTour", label: "GetYourGuide tour ID", value: cur.gygTour || "", hint: "For the widget layout: the data-gyg-tour-id number from the widget code." },
      { name: "gygCmp", label: "GetYourGuide campaign code", value: cur.gygCmp || "", hint: "For the widget layout: the data-gyg-cmp value from the widget code." },
    ], s.products ? "Update" : "Insert");
    if (!v) return;
    const products = v.products.split(",").map((x) => x.trim().toLowerCase()).filter((x) => /^[a-z0-9][a-z0-9-]*$/.test(x)).join(",");
    const gygTour = /^\d{1,9}$/.test(v.gygTour?.trim() ?? "") ? v.gygTour.trim() : "";
    const gygCmp = /^[a-z0-9-]{1,80}$/i.test(v.gygCmp?.trim() ?? "") ? v.gygCmp.trim() : "";
    if (v.variant === "widget" ? !gygTour : !products) return;
    const labels = (v.labels ?? "").replace(/[<>"]/g, "").trim();
    const attrs = { products, variant: v.variant, labels, gygTour, gygCmp };
    if (s.products) c().updateAttributes("productsBlock", attrs).run();
    else c().insertContent({ type: "productsBlock", attrs }).run();
  };

  const insertBox = async () => {
    if (s.box) return c().lift("box").run();
    const v = await ask("Box", [{ name: "kind", label: "Box type", type: "select", options: BOX_OPTIONS.map((b) => ({ value: b.kind, label: b.label })), value: "info" }], "Wrap selection");
    if (!v) return;
    c().wrapIn("box", { kind: v.kind }).run();
  };

  const onImage = async (file: File) => {
    const v = await ask("Image details", [
      { name: "alt", label: "Alt text (describe the image)", required: true, hint: "e.g. “Columns of the Temple of Apollo with Vesuvius behind”. Also used for the file name." },
      { name: "caption", label: "Caption (optional)", hint: "Credit the photographer if required by the licence." },
    ], "Upload");
    if (!v) return;
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    fd.set("alt", v.alt);
    fd.set("caption", v.caption);
    const res = await uploadImage(fd);
    setUploading(false);
    if (!res.ok) return window.alert(res.error);
    c().insertContent({ type: "figure", attrs: { src: res.url, alt: v.alt, caption: v.caption, width: res.width, height: res.height } }).run();
  };

  const editImage = async () => {
    const a = editor.getAttributes("figure");
    const v = await ask("Edit image", [
      { name: "alt", label: "Alt text", value: a.alt, required: true },
      { name: "caption", label: "Caption", value: a.caption },
    ], "Save");
    if (v) c().updateAttributes("figure", v).run();
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-md border-b border-stone-200 bg-stone-50 p-1.5">
      {element}
      <span className="px-1.5 text-[0.7rem] font-semibold text-stone-400" title="The article title is the page's only H1">H1 = title</span>
      <Btn title="Heading 2 (main section)" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>H2</Btn>
      <Btn title="Heading 3 (sub-section)" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>H3</Btn>
      {!minimal && <Btn title="Heading 4" active={s.h4} onClick={() => c().toggleHeading({ level: 4 }).run()}>H4</Btn>}
      <Btn title="Paragraph" active={s.p} onClick={() => c().setParagraph().run()}>¶</Btn>
      <Sep />
      <Btn title="Bold" active={s.bold} onClick={() => c().toggleBold().run()}><b>B</b></Btn>
      <Btn title="Italic" active={s.italic} onClick={() => c().toggleItalic().run()}><i>I</i></Btn>
      <Btn title="External or custom link" active={s.link} onClick={externalLink}>Link</Btn>
      <Btn title="Link to another guide on this site" onClick={internalLink}>⇢ Internal</Btn>
      <Btn title="Affiliate link (rel=sponsored, via /go/)" active={s.aff} onClick={affiliateLink}>$ Affiliate</Btn>
      <Sep />
      <Btn title="Bullet list" active={s.ul} onClick={() => c().toggleBulletList().run()}>• List</Btn>
      <Btn title="Numbered list" active={s.ol} onClick={() => c().toggleOrderedList().run()}>1. List</Btn>
      <Btn title="Quote" active={s.quote} onClick={() => c().toggleBlockquote().run()}>❝</Btn>
      <Btn title="Divider" onClick={() => c().setHorizontalRule().run()}>―</Btn>
      <Sep />
      <Btn title="Insert table" onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>▦ Table</Btn>
      {s.table && (
        <>
          <Btn title="Add row below" onClick={() => c().addRowAfter().run()}>+Row</Btn>
          <Btn title="Add column right" onClick={() => c().addColumnAfter().run()}>+Col</Btn>
          <Btn title="Delete row" onClick={() => c().deleteRow().run()}>−Row</Btn>
          <Btn title="Delete column" onClick={() => c().deleteColumn().run()}>−Col</Btn>
          <Btn title="Toggle header row" onClick={() => c().toggleHeaderRow().run()}>Hdr</Btn>
          <Btn title="Delete table" onClick={() => c().deleteTable().run()}>✕</Btn>
        </>
      )}
      {!minimal && (
        <>
          <Btn title="Upload image" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? "Uploading…" : "Image"}</Btn>
          {s.figure && <Btn title="Edit image alt text / caption" onClick={editImage}>Edit image</Btn>}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onImage(f);
              e.target.value = "";
            }}
          />
        </>
      )}
      <Sep />
      <Btn title={s.box ? "Remove box" : "Wrap in a box (info, tip, warning, verify, pros/cons)"} active={s.box} onClick={insertBox}>☐ Box</Btn>
      <Btn title="Insert booking / CTA box" active={s.cta} onClick={ctaBlock}>
        <span className="rounded-[2px] bg-pompeian px-1.5 text-white">CTA</span>
      </Btn>
      <Btn title="Insert ticket / tour cards" active={s.products} onClick={productsBlock}>
        <span className="rounded-[2px] border border-pompeian px-1.5 text-pompeian">Tickets</span>
      </Btn>
      {!minimal && (
        <select
          aria-label="Insert template"
          className="h-9 rounded-[3px] border border-stone-200 bg-white px-2 text-sm text-stone-700"
          value=""
          onChange={(e) => {
            const t = TEMPLATES.find((x) => x.label === e.target.value);
            if (t) c().insertContent(t.html).run();
          }}
        >
          <option value="">＋ Template…</option>
          {TEMPLATES.map((t) => (
            <option key={t.label} value={t.label}>{t.label}</option>
          ))}
        </select>
      )}
      <Sep />
      <Btn title="Undo" disabled={!s.undo} onClick={() => c().undo().run()}>↶</Btn>
      <Btn title="Redo" disabled={!s.redo} onClick={() => c().redo().run()}>↷</Btn>
    </div>
  );
}
