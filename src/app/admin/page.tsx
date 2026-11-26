import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { adminBtn } from "@/components/admin/fields";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const [total, published, drafts, scheduled, categories, recent, updated, seoRows, affiliates] = await Promise.all([
    db.article.count(),
    db.article.count({ where: { status: "PUBLISHED" } }),
    db.article.count({ where: { status: "DRAFT" } }),
    db.article.count({ where: { status: "SCHEDULED" } }),
    db.category.count(),
    db.article.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, title: true, status: true, createdAt: true, category: { select: { name: true } } } }),
    db.article.findMany({ orderBy: { updatedAt: "desc" }, take: 6, select: { id: true, title: true, status: true, updatedAt: true } }),
    db.article.findMany({
      where: { status: { in: ["PUBLISHED", "SCHEDULED"] } },
      select: { id: true, title: true, seoTitle: true, seoDescription: true, featuredImageUrl: true, featuredImageAlt: true, focusKeyword: true, content: true, faqs: true },
    }),
    db.affiliateLink.findMany({ orderBy: { clicks: "desc" }, take: 5, select: { key: true, label: true, clicks: true, isActive: true } }),
  ]);

  const checks = [
    { label: "Custom SEO title", ok: (a: (typeof seoRows)[number]) => !!a.seoTitle },
    { label: "Meta description", ok: (a: (typeof seoRows)[number]) => !!a.seoDescription },
    { label: "Focus keyword", ok: (a: (typeof seoRows)[number]) => !!a.focusKeyword },
    { label: "Featured image", ok: (a: (typeof seoRows)[number]) => !!a.featuredImageUrl },
    { label: "Internal links", ok: (a: (typeof seoRows)[number]) => /href="\/[a-z]/.test(a.content) },
    { label: "FAQ section", ok: (a: (typeof seoRows)[number]) => Array.isArray(a.faqs) && a.faqs.length > 0 },
  ].map((c) => {
    const missing = seoRows.filter((a) => !c.ok(a));
    return { label: c.label, done: seoRows.length - missing.length, missing: missing.slice(0, 3) };
  });

  const stats = [
    { label: "Total articles", value: total, href: "/admin/articles/" },
    { label: "Published", value: published, href: "/admin/articles/?status=PUBLISHED" },
    { label: "Drafts", value: drafts, href: "/admin/articles/?status=DRAFT" },
    { label: "Scheduled", value: scheduled, href: "/admin/articles/?status=SCHEDULED" },
    { label: "Categories", value: categories, href: "/admin/categories/" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <Link href="/admin/articles/new/" className={adminBtn.primary}>＋ New article</Link>
      </div>

      <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block rounded-md border border-stone-200 bg-white p-4 hover:border-stone-400">
              <span className="block text-3xl font-bold tabular-nums">{s.value}</span>
              <span className="text-sm text-stone-600">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-md border border-stone-200 bg-white">
          <h2 className="border-b border-stone-100 px-4 py-3 font-sans text-[0.95rem] font-bold">Recently created</h2>
          <ul className="divide-y divide-stone-100">
            {recent.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <Link href={`/admin/articles/${a.id}/edit/`} className="truncate font-medium hover:text-pompeian">{a.title}</Link>
                <span className="shrink-0 text-xs text-stone-500">{a.category.name} · {formatDate(a.createdAt)} · <StatusBadge status={a.status} /></span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-md border border-stone-200 bg-white">
          <h2 className="border-b border-stone-100 px-4 py-3 font-sans text-[0.95rem] font-bold">Recently updated</h2>
          <ul className="divide-y divide-stone-100">
            {updated.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <Link href={`/admin/articles/${a.id}/edit/`} className="truncate font-medium hover:text-pompeian">{a.title}</Link>
                <span className="shrink-0 text-xs text-stone-500">{formatDate(a.updatedAt)} · <StatusBadge status={a.status} /></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-md border border-stone-200 bg-white">
          <h2 className="border-b border-stone-100 px-4 py-3 font-sans text-[0.95rem] font-bold">SEO fields — published articles ({seoRows.length})</h2>
          <ul className="divide-y divide-stone-100">
            {checks.map((c) => {
              const pct = seoRows.length ? Math.round((c.done / seoRows.length) * 100) : 100;
              return (
                <li key={c.label} className="px-4 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.label}</span>
                    <span className="tabular-nums text-stone-600">{c.done}/{seoRows.length}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-stone-100">
                    <div className={pct === 100 ? "h-full rounded-full bg-green-600" : "h-full rounded-full bg-ochre"} style={{ width: `${pct}%` }} />
                  </div>
                  {c.missing.length > 0 && (
                    <p className="mt-1.5 text-xs text-stone-500">
                      Missing on:{" "}
                      {c.missing.map((m, i) => (
                        <span key={m.id}>
                          {i > 0 && ", "}
                          <Link href={`/admin/articles/${m.id}/edit/`} className="underline hover:text-pompeian">{m.title}</Link>
                        </span>
                      ))}
                      {c.done + c.missing.length < seoRows.length && " …"}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="border-t border-stone-100 px-4 py-2 text-xs text-stone-500">Guidance only — a missing custom field falls back to sensible defaults (title, excerpt, generated social image).</p>
        </section>
        <section className="rounded-md border border-stone-200 bg-white">
          <h2 className="border-b border-stone-100 px-4 py-3 font-sans text-[0.95rem] font-bold">Affiliate clicks</h2>
          <ul className="divide-y divide-stone-100">
            {affiliates.map((l) => (
              <li key={l.key} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span>
                  <span className="font-medium">{l.label}</span> <code className="text-xs text-stone-500">{l.key}</code>
                  {!l.isActive && <span className="ml-2 rounded bg-stone-100 px-1.5 text-xs text-stone-500">inactive</span>}
                </span>
                <span className="tabular-nums text-stone-700">{l.clicks}</span>
              </li>
            ))}
          </ul>
          <p className="border-t border-stone-100 px-4 py-2 text-xs"><Link href="/admin/affiliate-links/" className={adminBtn.link}>Manage links →</Link></p>
        </section>
      </div>
    </div>
  );
}
