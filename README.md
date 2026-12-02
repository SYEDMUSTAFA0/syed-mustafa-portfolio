# Syed Mustafa — Portfolio + Admin CMS

A premium dark-luxury personal portfolio and full content management system for
**Syed Mustafa, Full Stack Developer** (Bangalore, India).

Built with **Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Motion ·
React Three Fiber · Prisma · PostgreSQL/SQLite · bcrypt session auth**.

## Features

### Public portfolio
- Animated hero with interactive 3D scene (React Three Fiber)
- About, experience timeline, skills, achievements, education, certifications
- Project showcase: search, category & technology filters, featured section
- Project case-study pages at `/projects/[slug]`
- Live GitHub activity feed, contact form (honeypot + rate limited)
- SEO: metadata, Open Graph, Twitter cards, sitemap.xml, robots.txt, JSON-LD

### Admin CMS (`/admin`)
- Secure login (bcrypt, hashed session tokens, httpOnly cookies, rate limiting)
- Dashboard with content stats, recent projects & activity
- Projects: create/edit/delete/duplicate, publish/draft/archive, featured,
  ordering, gallery images, thumbnails, case studies, preview
- Content modules: Skills, Experience, Education, Certifications, Achievements
- Contact message inbox (read/replied/archive/delete)
- GitHub integration: sync public repos, import as drafts
- Manual / LinkedIn project import (saved as drafts)
- Website settings, SEO settings, resume upload, account & security pages,
  activity audit log

## Getting started

```bash
npm install
cp .env.example .env        # fill in values (see below)
npm run db:push             # create database schema
npm run db:seed             # seed content + admin user (uses ADMIN_EMAIL/ADMIN_PASSWORD)
npm run dev                 # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Prisma connection string (`file:./dev.db` for SQLite, `postgresql://…` for Postgres) |
| `SESSION_SECRET` | Long random string for session token hashing |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Bootstrap admin account (used by seed) |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL |
| `GITHUB_TOKEN` | Optional PAT for GitHub API rate limits |

### Useful scripts

```bash
npm run db:push      # sync schema
npm run db:seed      # seed content (idempotent)
npm run db:studio    # Prisma Studio
npm run admin:reset  # interactive admin password reset
```

## Production (Vercel)

1. Provision a Postgres database (e.g. Vercel Marketplace → Prisma Postgres)
   and set `DATABASE_URL` to the **direct** `postgres://` connection string.
2. Change `provider = "sqlite"` to `provider = "postgresql"` in
   `prisma/schema.prisma`.
3. Set `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
   `NEXT_PUBLIC_SITE_URL` in Vercel project env vars.
4. Run `npx prisma db push && npm run db:seed` once against the production DB.
5. Deploy — `postinstall` runs `prisma generate` automatically.

> SQLite is used for local development only; serverless filesystems are
> ephemeral, so a managed Postgres is required in production.

## Project structure

```
app/                  routes (public pages, /admin CMS, /api/contact, /dl/resume)
components/           public UI + admin components
app/admin/actions/    server actions (auth + all CMS mutations)
lib/                  prisma client, auth/session, data access, rate limit
prisma/               schema + seed
scripts/              admin password reset helper
```
