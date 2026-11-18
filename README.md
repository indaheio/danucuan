<p align="center">
  <img src="./public/assets/logo.svg" alt="Danucuan Logo" width="184" height="184" />
</p>

<h1 align="center">Danucuan</h1>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.4.2-black?logo=next.js" />
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=black" />
  <img alt="Payload CMS" src="https://img.shields.io/badge/Payload_CMS-4.0_beta-000000?logo=payloadcms&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Postgres" src="https://img.shields.io/badge/Postgres-Neon-4169E1?logo=postgresql&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white" />
</p>

Danucuan is a student food-and-snack marketplace for Universitas Mercu Buana, built with Next.js and Payload CMS. Buyers can search products, save favorites, place orders, and confirm them with sellers over WhatsApp, while sellers get their own portal to manage products, pre-orders, and sales reports.

## Features

- Product search with price filters and sorting (best selling, newest, price, rating)
- Favorites, orders, and WhatsApp order confirmation
- Reviews and ratings, limited to buyers with a completed order (one review per product)
- Seller portal at `/penjual` with open/close pre-order and deadlines
- Seller reports: best sellers, most clicked products, and click-to-sold conversion
- Automatic student verification via campus email or valid student ID (NIM)
- Featured and latest products on the home page
- Admin panel at `/admin`

## Stack

- Next.js `16.4.2` (App Router), React `19.3.x`, plain JavaScript (no TypeScript)
- Payload CMS `4.0.0-beta.8` for backend, database layer, and admin panel
- Postgres via `@payloadcms/db-postgres` (Neon recommended)
- Vercel Blob (`@payloadcms/storage-vercel-blob`) for product photos, local `media/` folder in development
- Tailwind CSS v4 + Poppins via `next/font`
- sharp for image processing
- Vercel for build and deploy

## Local setup

### Requirements

- Node.js 24.22.1+
- pnpm 9+

### Install

```bash
git clone https://github.com/indaheio/danucuan.git
cd danucuan
pnpm install
```

### Environment

Create a `.env` file in the project root:

```env
DATABASE_URI=postgresql://user:password@host/dbname?sslmode=require
PAYLOAD_SECRET=your-long-random-string
```

| Variable                | Description                                                   | Required   |
| ----------------------- | ------------------------------------------------------------- | ---------- |
| `DATABASE_URI`          | Postgres connection string                                    | Yes        |
| `PAYLOAD_SECRET`        | Long random string (e.g. `openssl rand -hex 32`)              | Yes        |
| `NEXT_PUBLIC_SITE_URL`  | Public site URL, e.g. `https://danucuan.vercel.app`          | Production |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token for photo uploads                           | Production |

Never commit `.env`.

### Run

```bash
pnpm dev
```

- App: <http://localhost:3000>
- Seller portal: <http://localhost:3000/penjual>
- Admin panel: <http://localhost:3000/admin> (the first admin account is created on the signup screen)

## Database

There are no migration files. Payload pushes the schema to Postgres automatically in development, so run `pnpm dev` once against your database before the first production build. Without this, `pnpm build` fails with `relation "products" does not exist`.

## Deploy (Vercel)

1. Create a Postgres database (Neon via Vercel Storage works). Vercel exposes it as `DATABASE_URL`, so copy its value into a new `DATABASE_URI` variable.
2. Run `pnpm dev` locally once with that `DATABASE_URI` and open `/admin` to create the tables.
3. Push the code to GitHub (without `.env`) and import the repo in Vercel.
4. Create a Blob store under Storage and connect it to the project. `BLOB_READ_WRITE_TOKEN` is added automatically.
5. Add `DATABASE_URI`, `PAYLOAD_SECRET`, and `NEXT_PUBLIC_SITE_URL` under Environment Variables, then deploy.

Photo uploads are limited to 4 MB per file and about 4.5 MB per request (Vercel limit).

## Scripts

- `pnpm dev` - Next.js dev server
- `pnpm build` - production build
- `pnpm start` - run the production build
- `pnpm generate:importmap` - regenerate the admin panel import map
- `pnpm payload` - Payload CLI
- `pnpm format` - format code with oxfmt

## Project structure

```text
src/
├── access/          access rules (admin, buyer, seller)
├── app/
│   ├── (frontend)/  buyer site and seller portal
│   └── (payload)/   admin panel and Payload API
├── collections/     data schemas: Users, Products, Orders, Reviews, ...
├── components/      UI components
├── lib/             helpers (auth, product queries, formatting, WhatsApp)
└── payload.config.js
public/assets/       logo and mascot
```