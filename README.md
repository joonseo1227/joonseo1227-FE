# Joonseo1227

Personal website for Joonseo Jung, built with Next.js App Router and Supabase.

The site is organized around:

- `Home`: curated first impression with selected works and recent posts
- `Profile`: static profile and CV-style information
- `Blog`: writing archive
- `Works`: work and case-study archive

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase
- Vercel-ready deployment

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Fill in the required Supabase values:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_GOOGLE_ANALYTICS=
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Supabase

The public content schema lives in:

```txt
supabase/migrations/
```

The current schema includes:

- posts
- works
- work sections
- work links
- gallery images
- tags
- home featured works
- admin allowlist

Public reads are protected with RLS policies that expose published content. Admin writes are intended to be guarded by Supabase Auth and the `admin_users` allowlist.

## Notes

- `.env*` files are ignored except `.env.example`.
- Generated build output and local tool files are ignored.
- Profile content currently lives in static TypeScript data under `content/`.
- Blog and Works content is read from Supabase.
