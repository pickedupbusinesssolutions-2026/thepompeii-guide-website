# Database notes

PostgreSQL via Prisma 6. The source of truth is `prisma/schema.prisma`; migrations live in `prisma/migrations/`.

## Models

| Model | Purpose |
| --- | --- |
| `User` | Admin/editor logins. `passwordHash` is scrypt. `passwordChangedAt` invalidates older sessions. |
| `Author` | Public bylines, kept separate from logins so no email is ever exposed. One author has `isDefault`. |
| `Category` | The six hubs: name, nav label, intro HTML, SEO fields, order. |
| `Tag` | Free tagging, used for "related" suggestions. |
| `Article` | Content, status, dates, images, quick facts, FAQs and sources (JSON), CTA, SEO fields, and the `noIndex` and `inSitemap` flags. |
| `RelatedArticle` | Hand-picked related articles, in order. |
| `AffiliateLink` | Partner URLs by `key`, the active flag and a click counter. |
| `Media` | Uploaded image metadata: URL, alt text, caption, size. |
| `Redirect` | Old path to new path, created automatically on slug or category changes. |
| `SiteSettings` | A single row (id = 1) holding the contact email, legal name and address, and social accounts. |

## Paths

`Article.path` is stored without slashes and is unique:

- normal articles use `"<category.slug>/<slug>"`
- root-level articles use `"<slug>"`

The public URL is `/${path}/`. Reserved slugs (admin, login, go, search, rss.xml, the legal pages and so on) are rejected by validation.

## Visibility

An article is public when **status is PUBLISHED or SCHEDULED** and **publishedAt ≤ now**. Scheduled articles go live on their own at that time; pages revalidate every hour.

## JSON field shapes

```jsonc
// quickFacts
[{ "label": "Location", "value": "Pompei (NA), Campania" }]
// faqs  (rendered + FAQPage JSON-LD)
[{ "q": "Question?", "a": "Answer." }]
// sources
[{ "title": "Pompeii Archaeological Park", "url": "https://pompeiisites.org/en/", "note": "hours and tickets" }]
```

## Backups

On Neon, use the built-in branch and restore history. For a manual dump, run `pg_dump "$DATABASE_URL" > backup.sql`. Uploaded images live in `UPLOAD_DIR`, so back that folder up separately.
