"use client";

import { useActionState, useState } from "react";
import { saveTicketProduct } from "@/server/actions/ticket.actions";
import { Check, Field, Input, Notice, Panel, Select, Textarea, adminBtn } from "@/components/admin/fields";
import { BADGE_LABEL, CATEGORY_LABEL, CLAIM_BADGES, TICKET_BADGES, TICKET_CATEGORIES } from "@/lib/tickets/meta";
import type { ActionState } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export type TicketProductValues = {
  id?: string;
  title: string; slug: string; subtitle: string; shortDescription: string; description: string;
  imageUrl: string; imageAlt: string;
  categories: string[]; badge: string;
  rating: string; reviewCount: string; ratingSource: string;
  priceFrom: string; currency: string; priceUnit: string; priceNote: string;
  duration: string; cancellation: string; mobileVoucher: boolean; groupSize: string; entryType: string; guide: string; bestFor: string; languages: string;
  inclusions: string;
  provider: string; externalId: string; affiliateUrl: string; ctaLabel: string; articlePath: string;
  featured: boolean; displayOrder: string; published: boolean; lastVerifiedAt: string;
};

export function TicketProductForm({ initial, articlePaths, notice }: { initial: TicketProductValues; articlePaths: { path: string; title: string }[]; notice?: string }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(saveTicketProduct, { ok: false });
  const e = state.errors ?? {};
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const v = initial;

  return (
    <form action={run} className="space-y-5" noValidate>
      {v.id && <input type="hidden" name="id" value={v.id} />}
      {notice && !state.message && <Notice ok>{notice}</Notice>}
      {state.message && <Notice ok={state.ok}>{state.message}</Notice>}

      <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Only enter facts you can verify on the booking page. Leave a field empty rather than guessing — empty fields are simply not shown. Ratings, review counts and
        “Most popular / Best seller / Top rated” badges must come from the provider.
      </div>

      <Panel title="Product">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="title" required error={e.title} className="sm:col-span-2">
            <Input id="title" name="title" defaultValue={v.title} error={e.title} onChange={(ev) => !slugTouched && setSlug(slugify(ev.target.value))} />
          </Field>
          <Field label="Slug" htmlFor="slug" required error={e.slug} hint={<>Booking button URL: <code>/go/p/{slug || "…"}/</code>. Don’t change once live.</>}>
            <Input id="slug" name="slug" value={slug} error={e.slug} onChange={(ev) => { setSlugTouched(true); setSlug(ev.target.value); }} />
          </Field>
          <Field label="Subtitle" htmlFor="subtitle" error={e.subtitle} hint="Optional one-liner (admin and comparison use).">
            <Input id="subtitle" name="subtitle" defaultValue={v.subtitle} error={e.subtitle} />
          </Field>
          <Field label="Short description (value proposition)" htmlFor="shortDescription" required error={e.shortDescription} className="sm:col-span-2" hint="Shown on the card. 1–2 sentences, max 320 characters.">
            <Textarea id="shortDescription" name="shortDescription" rows={3} defaultValue={v.shortDescription} error={e.shortDescription} />
          </Field>
          <Field label="Longer description" htmlFor="description" error={e.description} className="sm:col-span-2">
            <Textarea id="description" name="description" rows={4} defaultValue={v.description} error={e.description} />
          </Field>
          <Field label="What’s included (one per line)" htmlFor="inclusions" error={e.inclusions} className="sm:col-span-2" hint="The card shows the first 3, the booking box up to 6.">
            <Textarea id="inclusions" name="inclusions" rows={5} defaultValue={v.inclusions} error={e.inclusions} />
          </Field>
        </div>
      </Panel>

      <Panel title="Image" description="Without an image, the card shows an original illustration. Only use photos you have the rights to.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Image URL" htmlFor="imageUrl" error={e.imageUrl} hint="Upload in the Media library, then paste the /uploads/… path, or an https:// URL.">
            <Input id="imageUrl" name="imageUrl" defaultValue={v.imageUrl} error={e.imageUrl} placeholder="/uploads/…" />
          </Field>
          <Field label="Image alt text" htmlFor="imageAlt" error={e.imageAlt} hint="Describe what the photo shows.">
            <Input id="imageAlt" name="imageAlt" defaultValue={v.imageAlt} error={e.imageAlt} />
          </Field>
        </div>
      </Panel>

      <Panel title="Type & badge">
        <fieldset>
          <legend className="text-sm font-semibold text-stone-700">Types (filters) <span className="text-red-700">*</span></legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {TICKET_CATEGORIES.map((c) => (
              <label key={c} className="flex items-center gap-2 text-sm text-stone-700">
                <input type="checkbox" name="categories" value={c} defaultChecked={v.categories.includes(c)} className="h-4 w-4 accent-pompeian" />
                {CATEGORY_LABEL[c].one}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-stone-500">The first type ticked (in this order) is the card’s label.</p>
          {e.categories?.[0] && <p className="mt-1 text-xs font-medium text-red-700">{e.categories[0]}</p>}
        </fieldset>
        <Field label="Badge" htmlFor="badge" error={e.badge} hint="Optional. Only use claims the guide or provider data supports.">
          <Select id="badge" name="badge" defaultValue={v.badge} error={e.badge} className="max-w-sm">
            <option value="">No badge</option>
            {TICKET_BADGES.map((b) => (
              <option key={b} value={b}>{BADGE_LABEL[b]}{CLAIM_BADGES.includes(b) ? " (needs provider data)" : ""}</option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Rating (0–5)" htmlFor="rating" error={e.rating} hint="From the provider only.">
            <Input id="rating" name="rating" inputMode="decimal" defaultValue={v.rating} error={e.rating} />
          </Field>
          <Field label="Review count" htmlFor="reviewCount" error={e.reviewCount}>
            <Input id="reviewCount" name="reviewCount" inputMode="numeric" defaultValue={v.reviewCount} error={e.reviewCount} />
          </Field>
          <Field label="Rating source" htmlFor="ratingSource" error={e.ratingSource} hint="e.g. GetYourGuide">
            <Input id="ratingSource" name="ratingSource" defaultValue={v.ratingSource} error={e.ratingSource} />
          </Field>
        </div>
      </Panel>

      <Panel title="Price">
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Price from" htmlFor="priceFrom" error={e.priceFrom} hint="Leave empty to show “Check current price”.">
            <Input id="priceFrom" name="priceFrom" inputMode="decimal" defaultValue={v.priceFrom} error={e.priceFrom} />
          </Field>
          <Field label="Currency" htmlFor="currency" error={e.currency}>
            <Input id="currency" name="currency" defaultValue={v.currency || "EUR"} error={e.currency} maxLength={3} />
          </Field>
          <Field label="Per" htmlFor="priceUnit" error={e.priceUnit} hint="adult, person, group of up to 5…">
            <Input id="priceUnit" name="priceUnit" defaultValue={v.priceUnit} error={e.priceUnit} />
          </Field>
          <Field label="Price last checked" htmlFor="lastVerifiedAt" error={e.lastVerifiedAt}>
            <Input id="lastVerifiedAt" name="lastVerifiedAt" type="date" defaultValue={v.lastVerifiedAt} error={e.lastVerifiedAt} />
          </Field>
          <Field label="Price note" htmlFor="priceNote" error={e.priceNote} className="sm:col-span-4" hint="Admin note, e.g. “Under-18s pay less”.">
            <Input id="priceNote" name="priceNote" defaultValue={v.priceNote} error={e.priceNote} />
          </Field>
        </div>
      </Panel>

      <Panel title="Details" description="Shown as chips and in the comparison table. Empty fields are hidden.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Duration" htmlFor="duration" error={e.duration}><Input id="duration" name="duration" defaultValue={v.duration} error={e.duration} placeholder="2 hours" /></Field>
          <Field label="Cancellation policy" htmlFor="cancellation" error={e.cancellation}><Input id="cancellation" name="cancellation" defaultValue={v.cancellation} error={e.cancellation} placeholder="Free cancellation up to 24 hours before" /></Field>
          <Field label="Group size" htmlFor="groupSize" error={e.groupSize}><Input id="groupSize" name="groupSize" defaultValue={v.groupSize} error={e.groupSize} /></Field>
          <Field label="Entry" htmlFor="entryType" error={e.entryType}><Input id="entryType" name="entryType" defaultValue={v.entryType} error={e.entryType} /></Field>
          <Field label="Guide" htmlFor="guide" error={e.guide}><Input id="guide" name="guide" defaultValue={v.guide} error={e.guide} /></Field>
          <Field label="Best for" htmlFor="bestFor" error={e.bestFor}><Input id="bestFor" name="bestFor" defaultValue={v.bestFor} error={e.bestFor} /></Field>
          <Field label="Languages" htmlFor="languages" error={e.languages}><Input id="languages" name="languages" defaultValue={v.languages} error={e.languages} /></Field>
          <div className="flex items-end pb-2"><Check name="mobileVoucher" label="Mobile voucher accepted" defaultChecked={v.mobileVoucher} /></div>
        </div>
      </Panel>

      <Panel title="Booking & guide page">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Affiliate URL" htmlFor="affiliateUrl" error={e.affiliateUrl} className="sm:col-span-2" hint="https:// only, including your partner ID. Without it the card shows no booking button.">
            <Input id="affiliateUrl" name="affiliateUrl" defaultValue={v.affiliateUrl} error={e.affiliateUrl} placeholder="https://…" />
          </Field>
          <Field label="Provider" htmlFor="provider" error={e.provider}><Input id="provider" name="provider" defaultValue={v.provider} error={e.provider} placeholder="GetYourGuide" /></Field>
          <Field label="Provider product ID" htmlFor="externalId" error={e.externalId}><Input id="externalId" name="externalId" defaultValue={v.externalId} error={e.externalId} /></Field>
          <Field label="Button text" htmlFor="ctaLabel" error={e.ctaLabel} hint="Default: Check availability"><Input id="ctaLabel" name="ctaLabel" defaultValue={v.ctaLabel} error={e.ctaLabel} /></Field>
          <Field label="Guide article (More info link)" htmlFor="articlePath" error={e.articlePath}>
            <Input id="articlePath" name="articlePath" list="ticket-article-paths" defaultValue={v.articlePath} error={e.articlePath} placeholder="pompeii-tours/guided-tour" />
            <datalist id="ticket-article-paths">
              {articlePaths.map((a) => (
                <option key={a.path} value={a.path}>{a.title}</option>
              ))}
            </datalist>
          </Field>
        </div>
      </Panel>

      <Panel title="Display">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Display order" htmlFor="displayOrder" error={e.displayOrder} hint="Lower numbers first.">
            <Input id="displayOrder" name="displayOrder" inputMode="numeric" defaultValue={v.displayOrder} error={e.displayOrder} />
          </Field>
          <div className="space-y-3 sm:col-span-2 sm:pt-6">
            <Check name="featured" label="Featured" hint="Shown under “All experiences” on the homepage and Tickets hub." defaultChecked={v.featured} />
            <Check name="published" label="Published" hint="Unpublished products are hidden everywhere; their booking link falls back to the guide page." defaultChecked={v.published} />
          </div>
        </div>
      </Panel>

      <div className="sticky bottom-0 flex justify-end border-t border-stone-200 bg-stone-50/95 py-3 backdrop-blur">
        <button disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : v.id ? "Save product" : "Create product"}</button>
      </div>
    </form>
  );
}
