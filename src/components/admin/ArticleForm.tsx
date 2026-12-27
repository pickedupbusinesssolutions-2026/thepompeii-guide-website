"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { saveArticle } from "@/server/actions/article.actions";
import { uploadImage } from "@/server/actions/media.actions";
import { RichEditor, type EditorLinkOption } from "@/components/editor/RichEditor";
import { Check, Counter, Field, Input, Notice, Panel, Select, Textarea, adminBtn, inputCls } from "@/components/admin/fields";
import { ListEditor } from "@/components/admin/ListEditor";
import { SeoChecks } from "@/components/admin/SeoChecks";
import { slugify } from "@/lib/utils";
import type { ActionState } from "@/lib/validations";

export type ArticleFormValues = {
  title: string; slug: string; rootLevel: boolean; excerpt: string; summary: string; content: string;
  categoryId: string; authorId: string; featured: boolean; showToc: boolean; showDisclosure: boolean; schemaType: string;
  publishedAt: string; contentUpdatedAt: string; status: string;
  featuredImageUrl: string; featuredImageAlt: string; featuredImageCaption: string; featuredImageWidth: string; featuredImageHeight: string;
  thumbnailUrl: string; ogImageUrl: string;
  ctaLinkKey: string; ctaTitle: string; ctaText: string; ctaLabel: string;
  seoTitle: string; seoDescription: string; canonicalUrl: string; focusKeyword: string; secondaryKeywords: string;
  noIndex: boolean; inSitemap: boolean; tags: string;
  faqs: { q: string; a: string }[]; quickFacts: { label: string; value: string }[]; sources: { title: string; url: string; note: string }[];
  related: string[];
};

type ArticleOption = { id: string; title: string; path: string; categoryId: string; tags: string[] };

export function ArticleForm({
  id,
  initial,
  categories,
  authors,
  articles,
  affiliateKeys,
  siteUrl,
  notice,
}: {
  id: string | null;
  initial: ArticleFormValues;
  categories: { id: string; name: string; slug: string }[];
  authors: { id: string; name: string }[];
  articles: ArticleOption[];
  affiliateKeys: EditorLinkOption[];
  siteUrl: string;
  notice?: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveArticle.bind(null, id), { ok: false });
  const e = state.errors ?? {};

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [rootLevel, setRootLevel] = useState(initial.rootLevel);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [content, setContent] = useState(initial.content);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [summary, setSummary] = useState(initial.summary);
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initial.seoDescription);
  const [focusKeyword, setFocusKeyword] = useState(initial.focusKeyword);
  const [canonical, setCanonical] = useState(initial.canonicalUrl);
  const [faqs, setFaqs] = useState<Record<string, string>[]>(initial.faqs);
  const [facts, setFacts] = useState<Record<string, string>[]>(initial.quickFacts);
  const [sources, setSources] = useState<Record<string, string>[]>(initial.sources);
  const [related, setRelated] = useState<string[]>(initial.related);
  const [image, setImage] = useState({ url: initial.featuredImageUrl, alt: initial.featuredImageAlt, w: initial.featuredImageWidth, h: initial.featuredImageHeight });
  const [imageError, setImageError] = useState("");
  const [dirty, setDirty] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const category = categories.find((c) => c.id === categoryId);
  const path = rootLevel ? slug : `${category?.slug ?? "category"}/${slug || "article-slug"}`;
  const urlPreview = `${siteUrl}/${path}/`;

  useEffect(() => {
    if (!dirty) return;
    const h = (ev: BeforeUnloadEvent) => ev.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  // A successful save clears the unsaved-changes flag (adjusted during render, not in an effect).
  const [seenState, setSeenState] = useState(state);
  if (seenState !== state) {
    setSeenState(state);
    if (state.ok) setDirty(false);
  }
  useEffect(() => {
    if (state.message && !state.ok) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state]);

  const internalLinks = useMemo(() => articles.filter((a) => a.id !== id).map((a) => ({ value: `/${a.path}/`, label: a.title })), [articles, id]);
  const touch = () => setDirty(true);

  const onFeaturedUpload = async (file: File) => {
    setImageError("");
    const fd = new FormData();
    fd.set("file", file);
    fd.set("alt", image.alt || title);
    const res = await uploadImage(fd);
    if (!res.ok) return setImageError(res.error);
    setImage({ url: res.url, alt: image.alt || res.alt, w: String(res.width ?? ""), h: String(res.height ?? "") });
    touch();
  };

  const suggestRelated = () => {
    const me = articles.find((a) => a.id === id);
    const myTags = new Set(me?.tags ?? []);
    const scored = articles
      .filter((a) => a.id !== id && !related.includes(a.id))
      .map((a) => ({ a, score: a.tags.filter((t) => myTags.has(t)).length * 2 + (a.categoryId === categoryId ? 1 : 0) }))
      .filter((x) => x.score > 0)
      .sort((x, y) => y.score - x.score)
      .slice(0, Math.max(0, 4 - related.length));
    setRelated([...related, ...scored.map((x) => x.a.id)]);
    touch();
  };

  const serpTitle = seoTitle || `${title || "Article title"} | The Pompeii Guide`;
  const serpDesc = seoDescription || excerpt || "Short description shown in search results.";

  return (
    <form ref={formRef} action={action} onChange={touch} className="space-y-5" noValidate>
      <input type="hidden" name="content" value={content} />
      <input type="hidden" name="faqs" value={JSON.stringify(faqs)} />
      <input type="hidden" name="quickFacts" value={JSON.stringify(facts)} />
      <input type="hidden" name="sources" value={JSON.stringify(sources)} />
      <input type="hidden" name="related" value={JSON.stringify(related)} />
      <input type="hidden" name="featuredImageUrl" value={image.url} />
      <input type="hidden" name="featuredImageWidth" value={image.w} />
      <input type="hidden" name="featuredImageHeight" value={image.h} />

      {notice && !state.message && <Notice ok>{notice}</Notice>}
      {state.message && (
        <Notice ok={state.ok}>
          {state.message}
          {!state.ok && Object.keys(e).length > 0 && (
            <ul className="mt-1 list-disc pl-5 font-normal">
              {Object.entries(e).map(([k, v]) => v?.[0] && <li key={k}>{k}: {v[0]}</li>)}
            </ul>
          )}
        </Notice>
      )}

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* ───────────── Main column ───────────── */}
        <div className="min-w-0 space-y-5">
          <Panel title="Article">
            <Field label="Title (H1)" htmlFor="title" required error={e.title} hint="Specific and useful, e.g. “How to get from Naples to Pompeii by train”.">
              <Input id="title" name="title" value={title} onChange={(ev) => { setTitle(ev.target.value); if (!slugTouched) setSlug(slugify(ev.target.value)); }} className="font-serif text-xl font-semibold" error={e.title} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
              <Field label="URL slug" htmlFor="slug" required error={e.slug} hint={<span className="break-all">{urlPreview}</span>}>
                <Input id="slug" name="slug" value={slug} onChange={(ev) => { setSlugTouched(true); setSlug(ev.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-")); }} error={e.slug} />
              </Field>
              <label className="flex items-center gap-2 pt-7 text-sm text-stone-700" title="Publish at /slug/ instead of /category/slug/">
                <input type="checkbox" name="rootLevel" checked={rootLevel} onChange={(ev) => setRootLevel(ev.target.checked)} className="h-4 w-4 accent-pompeian" /> Root-level URL
              </label>
            </div>
            <Field label="Short description (standfirst)" htmlFor="excerpt" required error={e.excerpt} hint={<>Shown under the H1, on cards and as the default meta description. <Counter value={excerpt} min={70} max={160} /></>}>
              <Textarea id="excerpt" name="excerpt" rows={2} value={excerpt} onChange={(ev) => setExcerpt(ev.target.value)} error={e.excerpt} />
            </Field>
            <Field label="The short answer" htmlFor="summary" error={e.summary} hint="1–3 factual sentences that directly answer the main question. Shown in a highlighted box at the top.">
              <Textarea id="summary" name="summary" rows={3} value={summary} onChange={(ev) => setSummary(ev.target.value)} />
            </Field>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-stone-700">Content <span className="text-red-700">*</span></p>
              <RichEditor initialHtml={initial.content} internalLinks={internalLinks} affiliateKeys={affiliateKeys} onChange={(html) => { setContent(html); touch(); }} />
              {e.content?.[0] && <p className="text-xs font-medium text-red-700">{e.content[0]}</p>}
            </div>
          </Panel>

          <Panel title="Quick facts" description="Short label/value rows shown in a table near the top (e.g. Location · Pompei, Campania). Only verified facts.">
            <ListEditor items={facts} onChange={(v) => { setFacts(v); touch(); }} columns={[{ key: "label", label: "Label", placeholder: "e.g. Nearest station" }, { key: "value", label: "Value", placeholder: "e.g. Pompei Scavi – Villa dei Misteri (Circumvesuviana)" }]} addLabel="Add fact" max={20} />
          </Panel>

          <Panel title="FAQ" description="Real questions readers ask. Shown at the end and marked up as FAQPage. Answers must be visible and accurate.">
            <ListEditor items={faqs} onChange={(v) => { setFaqs(v); touch(); }} columns={[{ key: "q", label: "Question" }, { key: "a", label: "Answer", textarea: true }]} addLabel="Add question" />
          </Panel>

          <Panel title="Sources" description="Official and reputable sources used for this guide (shown at the end).">
            <ListEditor items={sources} onChange={(v) => { setSources(v); touch(); }} columns={[{ key: "title", label: "Source name", placeholder: "Pompeii Archaeological Park — visitor information" }, { key: "url", label: "URL", placeholder: "https://…" }, { key: "note", label: "Note (optional)" }]} addLabel="Add source" max={20} />
          </Panel>

          <Panel title="Related articles" description="Hand-picked links shown under the article. Empty slots are filled automatically from the same tags and category.">
            <ol className="space-y-2">
              {related.map((rid, i) => {
                const a = articles.find((x) => x.id === rid);
                return (
                  <li key={rid} className="flex items-center justify-between gap-3 rounded-md border border-stone-200 px-3 py-2 text-sm">
                    <span><span className="text-stone-400">{i + 1}.</span> {a?.title ?? "(deleted article)"} <span className="text-xs text-stone-400">/{a?.path}/</span></span>
                    <button type="button" className="text-xs font-semibold text-red-700" onClick={() => { setRelated(related.filter((r) => r !== rid)); touch(); }}>Remove</button>
                  </li>
                );
              })}
            </ol>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Add related article" className={`${inputCls} max-w-md flex-1`} value="" onChange={(ev) => { if (ev.target.value) { setRelated([...related, ev.target.value].slice(0, 8)); touch(); } }}>
                <option value="">＋ Add an article…</option>
                {articles.filter((a) => a.id !== id && !related.includes(a.id)).map((a) => (
                  <option key={a.id} value={a.id}>{a.title}</option>
                ))}
              </select>
              <button type="button" onClick={suggestRelated} className={adminBtn.secondary}>Suggest from tags</button>
            </div>
          </Panel>

          <Panel title="Search & social" description="Optional overrides. Empty fields fall back to the title and short description.">
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3">
              <p className="text-xs text-stone-500">Search result preview</p>
              <p className="truncate text-xs text-green-800">{urlPreview}</p>
              <p className="line-clamp-1 text-lg text-[#1a0dab]">{serpTitle}</p>
              <p className="line-clamp-2 text-sm text-stone-600">{serpDesc}</p>
            </div>
            <Field label="SEO title" htmlFor="seoTitle" error={e.seoTitle} hint={<>Used exactly as written (site name not added). <Counter value={seoTitle} min={30} max={60} /></>}>
              <Input id="seoTitle" name="seoTitle" value={seoTitle} onChange={(ev) => setSeoTitle(ev.target.value)} error={e.seoTitle} />
            </Field>
            <Field label="Meta description" htmlFor="seoDescription" error={e.seoDescription} hint={<Counter value={seoDescription} min={70} max={160} />}>
              <Textarea id="seoDescription" name="seoDescription" rows={2} value={seoDescription} onChange={(ev) => setSeoDescription(ev.target.value)} error={e.seoDescription} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Focus keyword" htmlFor="focusKeyword" error={e.focusKeyword} hint="The main search the guide answers.">
                <Input id="focusKeyword" name="focusKeyword" value={focusKeyword} onChange={(ev) => setFocusKeyword(ev.target.value)} />
              </Field>
              <Field label="Secondary keywords" htmlFor="secondaryKeywords" error={e.secondaryKeywords} hint="Comma-separated. Also searchable on the site.">
                <Input id="secondaryKeywords" name="secondaryKeywords" defaultValue={initial.secondaryKeywords} />
              </Field>
            </div>
            <Field label="Tags" htmlFor="tags" error={e.tags} hint="Comma-separated, e.g. Naples, Train, Day trip. Drive automatic related articles.">
              <Input id="tags" name="tags" defaultValue={initial.tags} />
            </Field>
            <Field label="Canonical URL" htmlFor="canonicalUrl" error={e.canonicalUrl} hint="Leave empty (self-canonical). Only set if this page duplicates another URL.">
              <Input id="canonicalUrl" name="canonicalUrl" type="url" value={canonical} onChange={(ev) => setCanonical(ev.target.value)} error={e.canonicalUrl} />
            </Field>
            <Field label="Social share image URL" htmlFor="ogImageUrl" error={e.ogImageUrl} hint="Optional 1200×630 image. Default: the featured image, or a generated branded card.">
              <Input id="ogImageUrl" name="ogImageUrl" defaultValue={initial.ogImageUrl} placeholder="/uploads/… or https://…" />
            </Field>
            <div className="grid gap-2 sm:grid-cols-2">
              <Check name="noIndex" label="Hide from search engines (noindex)" defaultChecked={initial.noIndex} />
              <Check name="inSitemap" label="Include in XML sitemap" defaultChecked={initial.inSitemap} />
            </div>
            <Field label="Structured data type" htmlFor="schemaType" hint="“Sight” adds a TouristAttraction entity for guides about one place inside Pompeii.">
              <Select id="schemaType" name="schemaType" defaultValue={initial.schemaType}>
                <option value="ARTICLE">Article (guides)</option>
                <option value="BLOG_POSTING">BlogPosting (news / opinion)</option>
                <option value="TOURIST_ATTRACTION">Article about a sight (TouristAttraction)</option>
              </Select>
            </Field>
          </Panel>
        </div>

        {/* ───────────── Sidebar ───────────── */}
        <div className="space-y-5 xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:self-start xl:overflow-y-auto">
          <Panel title="Publish">
            <p className="text-sm text-stone-600">Status: <strong>{initial.status.toLowerCase()}</strong></p>
            <Field label="Publish date & time (Rome)" htmlFor="publishedAt" error={e.publishedAt} hint="Empty = now. A future time schedules the article.">
              <Input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={initial.publishedAt} error={e.publishedAt} />
            </Field>
            <Field label="“Updated” date readers see" htmlFor="contentUpdatedAt" error={e.contentUpdatedAt}>
              <Input id="contentUpdatedAt" name="contentUpdatedAt" type="date" defaultValue={initial.contentUpdatedAt} />
            </Field>
            {id && <Check name="markUpdated" label="Mark as updated today" hint="Only for meaningful changes, not typo fixes." />}
            <div className="grid gap-2">
              <button name="intent" value="publish" disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : initial.status === "PUBLISHED" ? "Update" : "Publish"}</button>
              <div className="grid grid-cols-2 gap-2">
                <button name="intent" value="draft" disabled={pending} className={adminBtn.secondary}>{initial.status === "PUBLISHED" ? "Unpublish" : "Save draft"}</button>
                <button name="intent" value="schedule" disabled={pending} className={adminBtn.secondary}>Schedule</button>
              </div>
              {id && <Link href={`/admin/articles/${id}/preview/`} target="_blank" className={`${adminBtn.link} text-center`}>Preview last saved version ↗</Link>}
              {dirty ? (
                <p className="text-center text-xs text-amber-700">Unsaved changes</p>
              ) : (
                state.message && (
                  <p className={`text-center text-xs ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</p>
                )
              )}
            </div>
          </Panel>

          <Panel title="SEO checks">
            <SeoChecks
              title={title}
              seoTitle={seoTitle}
              seoDescription={seoDescription}
              excerpt={excerpt}
              slug={slug}
              content={content}
              featuredImage={image.url}
              featuredImageAlt={image.alt}
              focusKeyword={focusKeyword}
              faqCount={faqs.filter((f) => f.q && f.a).length}
              canonical={canonical}
              summary={summary}
            />
          </Panel>

          <Panel title="Organise">
            <Field label="Category" htmlFor="categoryId" required error={e.categoryId}>
              <Select id="categoryId" name="categoryId" value={categoryId} onChange={(ev) => setCategoryId(ev.target.value)} error={e.categoryId}>
                <option value="">Choose…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Author" htmlFor="authorId">
              <Select id="authorId" name="authorId" defaultValue={initial.authorId}>
                <option value="">— none —</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </Select>
            </Field>
            <Check name="featured" label="Featured (home page & “Popular guides”)" defaultChecked={initial.featured} />
            <Check name="showToc" label="Show table of contents" defaultChecked={initial.showToc} />
            {/* The note is no longer shown on articles; the saved value is kept. */}
            {initial.showDisclosure && <input type="hidden" name="showDisclosure" value="on" />}
          </Panel>

          <Panel title="Featured image" description="Licensed images only. 1600×900 or larger, WebP preferred.">
            {image.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt="" className="aspect-video w-full rounded border border-stone-200 object-cover" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload featured image" className="block w-full text-sm file:mr-3 file:rounded-[3px] file:border-0 file:bg-pompeian-soft file:px-3 file:py-2 file:font-semibold file:text-pompeian-dark" onChange={(ev) => { const f = ev.target.files?.[0]; if (f) void onFeaturedUpload(f); }} />
            {(imageError || e.featuredImageUrl?.[0]) && <p className="text-xs font-medium text-red-700">{imageError || e.featuredImageUrl?.[0]}</p>}
            {image.url && <button type="button" className="text-xs font-semibold text-red-700 hover:underline" onClick={() => { setImage({ url: "", alt: image.alt, w: "", h: "" }); touch(); }}>Remove image</button>}
            <Field label="Alt text" htmlFor="featuredImageAlt" error={e.featuredImageAlt} hint="Describe what is in the photo.">
              <Input id="featuredImageAlt" name="featuredImageAlt" value={image.alt} onChange={(ev) => setImage({ ...image, alt: ev.target.value })} />
            </Field>
            <Field label="Caption / credit" htmlFor="featuredImageCaption"><Input id="featuredImageCaption" name="featuredImageCaption" defaultValue={initial.featuredImageCaption} /></Field>
            <Field label="Thumbnail URL (optional)" htmlFor="thumbnailUrl" error={e.thumbnailUrl} hint="Card image if different from the featured image."><Input id="thumbnailUrl" name="thumbnailUrl" defaultValue={initial.thumbnailUrl} /></Field>
          </Panel>

          <Panel title="Call to action" description="Booking box shown after the article and in the sidebar.">
            <Field label="Partner link" htmlFor="ctaLinkKey">
              <Select id="ctaLinkKey" name="ctaLinkKey" defaultValue={initial.ctaLinkKey}>
                <option value="">— no CTA —</option>
                {affiliateKeys.map((k) => (
                  <option key={k.value} value={k.value}>{k.label}</option>
                ))}
              </Select>
            </Field>
            <Field label="Heading" htmlFor="ctaTitle"><Input id="ctaTitle" name="ctaTitle" defaultValue={initial.ctaTitle} placeholder="Pompeii tickets" /></Field>
            <Field label="Text" htmlFor="ctaText"><Textarea id="ctaText" name="ctaText" rows={2} defaultValue={initial.ctaText} placeholder="Check current ticket options, availability and prices." /></Field>
            <Field label="Button" htmlFor="ctaLabel"><Input id="ctaLabel" name="ctaLabel" defaultValue={initial.ctaLabel} placeholder="View ticket options" /></Field>
          </Panel>
        </div>
      </div>
    </form>
  );
}
