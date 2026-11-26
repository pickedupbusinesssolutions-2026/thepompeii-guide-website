# The Pompeii Guide — thepompeii-guide.com

An independent, SEO-first travel and affiliate guide to visiting Pompeii, with a built-in admin CMS.

- **Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL · Zod · TipTap editor
- **Dependencies:** free and open source only. No paid APIs and no external CMS.
- **Hosting target:** Hostinger Node.js web app, with a free [Neon](https://neon.tech) PostgreSQL database.

---

## 1. Requirements

- **Node.js 20.9 or newer** (Node 22 LTS recommended). Check with `node -v`.
  - On Windows with nvm: `nvm use 22.12.0`.
- **npm 10 or newer.**
- **PostgreSQL 14 or newer.** For local work, the bundled PGlite server needs no installation.

## 2. Local development

```bash
npm install                 # also runs `prisma generate`
cp .env.example .env        # then fill in the values (see section 4)
npm run db:local            # terminal 1: local PostgreSQL (PGlite) on 127.0.0.1:5433
npm run db:migrate          # terminal 2: create the tables
npm run db:seed             # categories, sample articles, placeholder affiliate links, first admin
npm run dev                 # http://localhost:3000
```

For local development, `DATABASE_URL` in `.env` should be:

```
postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable&connection_limit=1&pgbouncer=true
```

Local database files are stored in `./.local-db/`, which is gitignored. To start over, stop `db:local`, delete that folder, then run the migrate and seed commands again.

> **Local admin login:** the seed creates the first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your local `.env`. Use test values that you don't use anywhere else; they are for local development only.

### Quality checks

```bash
npm run lint          # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck     # tsc --noEmit
npm run build:app     # production build (the database must be running: pages are prerendered)
```

## 3. Project structure

```
prisma/
  schema.prisma             data model (see docs/DATABASE.md)
  migrations/               SQL migrations — applied with `prisma migrate deploy`
  seed.ts                   idempotent seed (only creates what's missing)
  content/                  the 30 starter articles + categories + affiliate link keys
scripts/
  local-db.mjs              local PostgreSQL (PGlite) server
  create-admin.ts           create/reset an admin without writing the password anywhere
src/
  proxy.ts                  protects /admin (Next 16 "proxy", formerly middleware)
  app/(site)/               public pages; [...path] resolves categories, articles and redirects
  app/admin/                CMS
  app/go/[key]/             affiliate redirect + click counter
  app/sitemap.ts, robots.ts, rss.xml, og/   SEO routes
  components/               UI (layout, article, affiliate, editor, admin…)
  lib/                      db, auth, SEO (metadata + JSON-LD), sanitising, content queries
  server/actions/           server actions (all re-check the signed-in user)
```

### URL rules

| Content | URL |
| --- | --- |
| Category hub | `/pompeii-tickets/`, with pages `/pompeii-tickets/page/2/` |
| Article | `/<category>/<slug>/`, e.g. `/pompeii-tickets/skip-the-line/` |
| Root-level article ("Root-level URL" ticked) | `/<slug>/`, e.g. `/pompeii-and-vesuvius/` |
| Search (noindex) | `/search/?q=…` |
| Affiliate redirect | `/go/<key>/` |

All URLs end with a trailing slash. When you change a slug or move an article to another category, a **301/308 redirect** from the old URL is created automatically.

## 4. Environment variables

`.env.example` lists every variable with comments. Never commit `.env`; it is gitignored.

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://thepompeii-guide.com`, with no trailing slash |
| `DATABASE_URL` | yes | Neon connection string (see section 5) |
| `AUTH_SECRET` | yes | 32+ random characters. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | first deploy only | Creates the first admin if no user exists. **Remove `ADMIN_PASSWORD` afterwards.** |
| `UPLOAD_DIR` | yes on Hostinger | Absolute folder **outside** the app directory, e.g. `/home/<user>/pompeii-uploads` |
| `NEXT_PUBLIC_GA_ID` | optional | GA4 ID `G-…`. Loads only after the visitor accepts analytics cookies. |
| `NEXT_PUBLIC_GSC_VERIFICATION` | optional | Google Search Console meta-tag code |
| `NEXT_PUBLIC_BING_VERIFICATION` | optional | Bing Webmaster code |
| `NEXT_PUBLIC_CONTACT_EMAIL` | optional | Shown on /contact/ (Admin → Settings overrides it) |
| `NEXT_PUBLIC_NEWSLETTER_URL` | optional | External signup page. If empty, the newsletter box is hidden. |
| `IMAGE_HOSTS` | optional | Extra image hostnames for `next/image`, comma-separated |

## 5. Database (Neon, free)

1. Create a free account at https://neon.tech and create a project in an EU region (e.g. Frankfurt, close to Italian visitors).
2. Under **Connection details**, copy the **direct** connection string (not the "pooled" one). It ends in `?sslmode=require`.
3. Use it as `DATABASE_URL` in Hostinger.

Migrations are applied automatically by `npm run build` (`prisma migrate deploy`). The seed then runs and only adds rows that are missing, so it never overwrites edits made in the admin.

**Schema changes later:** edit `prisma/schema.prisma`, then create a migration against a development database with `npx prisma migrate dev --name <change>`, and commit the new folder in `prisma/migrations/`.

## 6. Deploying to Hostinger (Node.js web app)

1. Put the code in a **private** GitHub repository (or upload a zip in hPanel).
2. In **hPanel → Websites → Add website → Node.js app**, connect the repository and set:
   - **Node version:** 22.x
   - **Build command:** `npm run build`
   - **Start command:** `npm run start`
   - **Environment variables:** everything from section 4. `UPLOAD_DIR` must be an absolute path outside the app folder, or uploaded images will be deleted on every redeploy.
3. Deploy. The build runs migrations, then the seed, then `next build`.
4. Open `https://<your-domain>/login/`, sign in, and **change the password** under Admin → Your account. Then delete `ADMIN_PASSWORD` from the Hostinger environment variables.
5. To create or reset an admin later from an SSH session, run `npm run admin:create -- you@example.com "Your Name"`. You'll be prompted for the password, and the input is hidden.

### Domain and SSL

- In hPanel, point **thepompeii-guide.com** to the Node.js app and enable the free SSL certificate.
- `www.thepompeii-guide.com` is redirected to the apex domain by `next.config.ts`. Add `www` as an alias in hPanel so it reaches the app.

### After going live

- **Google Search Console:** add the domain property (DNS verification is best), or set `NEXT_PUBLIC_GSC_VERIFICATION` and redeploy. Then submit `https://thepompeii-guide.com/sitemap.xml`.
- **Bing Webmaster Tools:** import the site from Search Console, or set `NEXT_PUBLIC_BING_VERIFICATION`.
- **Google Analytics 4:** create a GA4 property, set `NEXT_PUBLIC_GA_ID`, and redeploy.

## 7. Using the admin

URL: `/login/`. Roles: **Admin** (everything) and **Editor** (content only).

- **Articles:** draft, publish, unpublish, schedule (future date and time, Rome time), preview, duplicate and delete. Every SEO field is in the sidebar, with a live **SEO checklist**.
- **Editor toolbar:** H2–H4, lists, tables, quotes, images with captions, internal links, affiliate links, CTA blocks, info, tip, warning and "verify" boxes, pros and cons, and templates for price and comparison tables. All output is clean semantic HTML, sanitised on the server.
- **Categories, Authors, Media library, Settings and Users.** Media files are named from their alt text (e.g. `pompeii-forum-ancient-ruins-3f2a.webp`).
- **Affiliate links:** each link has a *key* that articles reference. Change the URL once and every button updates.

### Setting up affiliate links (important)

The site launches with **inactive placeholder** links, because no partnerships exist yet. Every affiliate button stays hidden until a link is activated.

1. Join the programmes you want, such as GetYourGuide, Viator, Tiqets or Klook. Each has a free partner sign-up.
2. Go to **Admin → Affiliate links**, paste your tracked partner URL for each key, and tick **Active**.
3. Buttons appear on the relevant articles. Clicks go through `/go/<key>/`, which are counted, marked `rel="sponsored nofollow"`, and excluded in robots.txt.

## 8. Content and compliance

- The 30 starter articles contain **no prices, opening hours or timetables presented as fact**. Anything that changes is flagged with a "Check before you go" box and linked to the official source (pompeiisites.org, EAV, Trenitalia and others). Before publishing an update, verify any fact you add.
- No fake reviews, ratings, prices or partnerships appear in the content or in structured data.
- **Legal pages** (`/privacy-policy/`, `/terms-and-conditions/`, `/affiliate-disclosure/`, `/contact/`) contain bracketed placeholders, such as the business name and address. Fill them in Admin → Settings and have them reviewed for your jurisdiction.
- Use only images you own or have a licence for, and credit them in the caption when required. Until real photos are added, the site uses original SVG artwork.

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| `Can't reach database server` during build | `DATABASE_URL` is wrong or the database is asleep. Neon wakes on connect, so retry. Locally, start `npm run db:local`. |
| `prepared statement "s0" already exists` (local) | Add `&pgbouncer=true` to the local `DATABASE_URL`. |
| Build fails with a `node` / syntax error | Hostinger is using an old Node. Select 22.x. |
| Login redirects back to /login | `AUTH_SECRET` is missing or changed (old sessions become invalid), or the site is served over plain http in production (the cookie is `Secure`). |
| Uploaded images disappear after a redeploy | Set `UPLOAD_DIR` to a folder outside the app directory. |
| Edits not visible on the site | Pages refresh on save. If you edited the DB directly, wait up to 1 hour (ISR) or redeploy. |
| Affiliate buttons missing | The link is inactive or its URL is not `https://…`. See Admin → Affiliate links. |
| 404 for an old URL | Add it under the `Redirect` table (Prisma Studio: `npm run db:studio`). Changes made through the admin add redirects automatically. |
