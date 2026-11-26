"use client";

import { useActionState, useState } from "react";
import { saveAffiliateLink, saveAuthor, saveCategory, saveSettings } from "@/server/actions/taxonomy.actions";
import { createUser } from "@/server/actions/user.actions";
import { changePasswordAction } from "@/server/actions/auth.actions";
import { RichEditor } from "@/components/editor/RichEditor";
import { ListEditor } from "@/components/admin/ListEditor";
import { Check, Counter, Field, Input, Notice, Select, Textarea, adminBtn } from "@/components/admin/fields";
import type { ActionState } from "@/lib/validations";
import type { EditorLinkOption } from "@/components/editor/RichEditor";
import { slugify } from "@/lib/utils";

function useForm(action: (p: ActionState, f: FormData) => Promise<ActionState>) {
  const [state, run, pending] = useActionState<ActionState, FormData>(action, { ok: false });
  return { state, run, pending, e: state.errors ?? {} };
}

function Status({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return <Notice ok={state.ok}>{state.message}</Notice>;
}

// ─────────────────────────── Category ───────────────────────────

export type CategoryValues = {
  id?: string; name: string; navLabel: string; slug: string; description: string; intro: string;
  seoTitle: string; seoDescription: string; imageUrl: string; imageAlt: string; sortOrder: number; showInNav: boolean;
};

export function CategoryForm({ initial, internalLinks, affiliateKeys }: { initial: CategoryValues; internalLinks: EditorLinkOption[]; affiliateKeys: EditorLinkOption[] }) {
  const { state, run, pending, e } = useForm(saveCategory);
  const [intro, setIntro] = useState(initial.intro);
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initial.seoDescription);
  const [slug, setSlug] = useState(initial.slug);
  return (
    <form action={run} className="space-y-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="intro" value={intro} />
      <Status state={state} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Name (H1)" htmlFor="name" required error={e.name}><Input id="name" name="name" defaultValue={initial.name} onChange={(ev) => !initial.id && setSlug(slugify(ev.target.value))} /></Field>
        <Field label="Menu label" htmlFor="navLabel" error={e.navLabel}><Input id="navLabel" name="navLabel" defaultValue={initial.navLabel} /></Field>
        <Field label="Slug" htmlFor="slug" required error={e.slug} hint={initial.id ? "Changing it redirects old URLs automatically." : undefined}>
          <Input id="slug" name="slug" value={slug} onChange={(ev) => setSlug(ev.target.value)} />
        </Field>
      </div>
      <Field label="One-line description" htmlFor="description" error={e.description}><Input id="description" name="description" defaultValue={initial.description} /></Field>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-stone-700">Intro (shown above the article list)</p>
        <RichEditor initialHtml={initial.intro} onChange={setIntro} internalLinks={internalLinks} affiliateKeys={affiliateKeys} minimal />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SEO title" htmlFor="seoTitle" error={e.seoTitle} hint={<Counter value={seoTitle} min={30} max={60} />}><Input id="seoTitle" name="seoTitle" value={seoTitle} onChange={(ev) => setSeoTitle(ev.target.value)} /></Field>
        <Field label="Meta description" htmlFor="seoDescription" error={e.seoDescription} hint={<Counter value={seoDescription} min={70} max={160} />}><Input id="seoDescription" name="seoDescription" value={seoDescription} onChange={(ev) => setSeoDescription(ev.target.value)} /></Field>
        <Field label="Category image URL" htmlFor="imageUrl" error={e.imageUrl} hint="From the media library (/uploads/…)."><Input id="imageUrl" name="imageUrl" defaultValue={initial.imageUrl} /></Field>
        <Field label="Image alt text" htmlFor="imageAlt" error={e.imageAlt}><Input id="imageAlt" name="imageAlt" defaultValue={initial.imageAlt} /></Field>
        <Field label="Sort order" htmlFor="sortOrder" error={e.sortOrder}><Input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={initial.sortOrder} /></Field>
        <div className="pt-7"><Check name="showInNav" label="Show in navigation" defaultChecked={initial.showInNav} /></div>
      </div>
      <button disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : initial.id ? "Save category" : "Create category"}</button>
    </form>
  );
}

// ─────────────────────────── Author ───────────────────────────

export type AuthorValues = { id?: string; name: string; slug: string; role: string; bio: string; photoUrl: string; website: string; socials: { label: string; url: string }[]; isDefault: boolean };

export function AuthorForm({ initial }: { initial: AuthorValues }) {
  const { state, run, pending, e } = useForm(saveAuthor);
  const [socials, setSocials] = useState<Record<string, string>[]>(initial.socials);
  return (
    <form action={run} className="space-y-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="socials" value={JSON.stringify(socials)} />
      <Status state={state} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Name" htmlFor="a-name" required error={e.name}><Input id="a-name" name="name" defaultValue={initial.name} /></Field>
        <Field label="Slug" htmlFor="a-slug" required error={e.slug}><Input id="a-slug" name="slug" defaultValue={initial.slug} /></Field>
        <Field label="Role" htmlFor="a-role" error={e.role}><Input id="a-role" name="role" defaultValue={initial.role} placeholder="e.g. Editorial team" /></Field>
      </div>
      <Field label="Bio" htmlFor="a-bio" error={e.bio} hint="Real, verifiable experience only — never invented credentials."><Textarea id="a-bio" name="bio" rows={3} defaultValue={initial.bio} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Photo URL" htmlFor="a-photo" error={e.photoUrl}><Input id="a-photo" name="photoUrl" defaultValue={initial.photoUrl} /></Field>
        <Field label="Website" htmlFor="a-web" error={e.website}><Input id="a-web" name="website" defaultValue={initial.website} /></Field>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-stone-700">Social profiles (real accounts only)</p>
        <ListEditor items={socials} onChange={setSocials} columns={[{ key: "label", label: "Label" }, { key: "url", label: "https:// URL" }]} addLabel="Add profile" max={8} />
      </div>
      <Check name="isDefault" label="Default author for new articles" defaultChecked={initial.isDefault} />
      <button disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : "Save author"}</button>
    </form>
  );
}

// ─────────────────────────── Affiliate link ───────────────────────────

export type AffiliateValues = { id?: string; key: string; label: string; url: string; partner: string; description: string; isActive: boolean };

export function AffiliateForm({ initial }: { initial: AffiliateValues }) {
  const { state, run, pending, e } = useForm(saveAffiliateLink);
  return (
    <form action={run} className="grid gap-3 sm:grid-cols-2">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="sm:col-span-2"><Status state={state} /></div>
      <Field label="Key" htmlFor={`k-${initial.id ?? "new"}`} required error={e.key} hint="Used in /go/<key>/. Don’t change once in use.">
        <Input id={`k-${initial.id ?? "new"}`} name="key" defaultValue={initial.key} placeholder="pompeii-tickets" />
      </Field>
      <Field label="Default button text" htmlFor={`l-${initial.id ?? "new"}`} required error={e.label}><Input id={`l-${initial.id ?? "new"}`} name="label" defaultValue={initial.label} placeholder="See ticket options" /></Field>
      <Field label="Destination URL" htmlFor={`u-${initial.id ?? "new"}`} required error={e.url} className="sm:col-span-2" hint="The partner URL including your affiliate ID.">
        <Input id={`u-${initial.id ?? "new"}`} name="url" defaultValue={initial.url} placeholder="https://…" />
      </Field>
      <Field label="Partner" htmlFor={`p-${initial.id ?? "new"}`} error={e.partner}><Input id={`p-${initial.id ?? "new"}`} name="partner" defaultValue={initial.partner} placeholder="e.g. GetYourGuide" /></Field>
      <Field label="Note" htmlFor={`d-${initial.id ?? "new"}`} error={e.description}><Input id={`d-${initial.id ?? "new"}`} name="description" defaultValue={initial.description} /></Field>
      <div className="flex items-center justify-between gap-3 sm:col-span-2">
        <Check name="isActive" label="Active (hidden from the site when off)" defaultChecked={initial.isActive} />
        <button disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : initial.id ? "Save" : "Add link"}</button>
      </div>
    </form>
  );
}

// ─────────────────────────── Settings ───────────────────────────

export function SettingsForm({ initial }: { initial: { contactEmail: string; legalName: string; legalAddress: string; socials: { label: string; url: string }[] } }) {
  const { state, run, pending, e } = useForm(saveSettings);
  const [socials, setSocials] = useState<Record<string, string>[]>(initial.socials);
  return (
    <form action={run} className="space-y-4">
      <input type="hidden" name="socials" value={JSON.stringify(socials)} />
      <Status state={state} />
      <Field label="Public contact email" htmlFor="contactEmail" error={e.contactEmail} hint="Shown on /contact/ and in the privacy policy. Use a role address, not a personal one.">
        <Input id="contactEmail" name="contactEmail" type="email" defaultValue={initial.contactEmail} />
      </Field>
      <Field label="Legal name (person or business)" htmlFor="legalName" error={e.legalName}><Input id="legalName" name="legalName" defaultValue={initial.legalName} /></Field>
      <Field label="Legal address" htmlFor="legalAddress" error={e.legalAddress}><Textarea id="legalAddress" name="legalAddress" rows={2} defaultValue={initial.legalAddress} /></Field>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-stone-700">Social accounts (only real ones — shown in the footer and Organization schema)</p>
        <ListEditor items={socials} onChange={setSocials} columns={[{ key: "label", label: "Label" }, { key: "url", label: "https:// URL" }]} addLabel="Add account" max={8} />
      </div>
      <button disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : "Save settings"}</button>
    </form>
  );
}

// ─────────────────────────── Users ───────────────────────────

export function UserForm() {
  const { state, run, pending, e } = useForm(createUser);
  return (
    <form action={run} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2"><Status state={state} /></div>
      <Field label="Name" htmlFor="u-name" required error={e.name}><Input id="u-name" name="name" /></Field>
      <Field label="Email" htmlFor="u-email" required error={e.email}><Input id="u-email" name="email" type="email" autoComplete="off" /></Field>
      <Field label="Role" htmlFor="u-role" error={e.role}>
        <Select id="u-role" name="role" defaultValue="EDITOR">
          <option value="EDITOR">Editor — articles, media, affiliate links</option>
          <option value="ADMIN">Administrator — everything</option>
        </Select>
      </Field>
      <Field label="Initial password" htmlFor="u-pass" required error={e.password} hint="12+ characters. Ask them to change it after signing in."><Input id="u-pass" name="password" type="password" autoComplete="new-password" /></Field>
      <div className="sm:col-span-2"><button disabled={pending} className={adminBtn.primary}>{pending ? "Creating…" : "Create account"}</button></div>
    </form>
  );
}

export function PasswordForm() {
  const { state, run, pending, e } = useForm(changePasswordAction);
  return (
    <form action={run} className="max-w-md space-y-4">
      <Status state={state} />
      <Field label="Current password" htmlFor="current" error={e.current}><Input id="current" name="current" type="password" autoComplete="current-password" /></Field>
      <Field label="New password" htmlFor="password" error={e.password} hint="At least 12 characters. A passphrase of several words works well."><Input id="password" name="password" type="password" autoComplete="new-password" /></Field>
      <Field label="Repeat new password" htmlFor="confirm" error={e.confirm}><Input id="confirm" name="confirm" type="password" autoComplete="new-password" /></Field>
      <button disabled={pending} className={adminBtn.primary}>{pending ? "Saving…" : "Change password"}</button>
    </form>
  );
}
