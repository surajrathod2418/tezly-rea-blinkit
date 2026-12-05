<div align="center">

# 🛒 Tezly

### Bangalore groceries. Smarter baskets. Delivered in minutes.

A full-stack quick-commerce experience with store-aware inventory, transparent cart pricing, useful reorders, personalized deals, and an optional AI shopping assistant.

[Features](#-what-makes-tezly-different) · [Quick start](#-run-locally) · [Architecture](#-how-it-works) · [Setup guide](docs/SETUP.md)

![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Backend-Supabase-3FCF8E?logo=supabase&logoColor=white)

</div>

---

Tezly is a personal learning project exploring how a modern grocery delivery app can connect location, inventory, pricing, checkout, and order history into one coherent experience. It has its own name, design, and demo data, informed by quick-commerce product patterns.

## ✨ What makes Tezly different

| Feature | What it does |
|---|---|
| **Bangalore-aware delivery** | Choose Indiranagar, Koramangala, Whitefield, HSR Layout, or Jayanagar. PostGIS finds a serving store and the app uses that store's stock, prices, and ETA. |
| **Smart substitutions** | When an item is unavailable, see similar in-stock picks with the price difference per pack and for your requested quantity. |
| **One-tap reorder** | Reorder from the order list or order details. Tezly checks current stock and prices, adds available items to your cart, and reports anything unavailable or quantity-limited. |
| **Personalized offers** | Signed-in shoppers see discounted, in-stock products from the categories they buy most often. Recommendations use order history; they appear after the shopper has placed an order. |
| **A cart the server prices** | Stock limits and delivery, handling, small-cart, and surge fees are calculated on the server. The bill shows savings, tips, and an optional donation. |
| **Useful discovery** | Browse categories and product packs, use autosuggest and typo-tolerant search, and find similar items. Semantic search is available when embeddings are seeded. |
| **Optional AI assistant** | Add an Anthropic key for natural-language shopping search, a cart-editing assistant, and order support. The shop and fallback substitutions work without AI. |
| **End-to-end demo flow** | Email-code sign-in, saved addresses, checkout, simulated payment, order tracking, cancellation before packing, and reorder. |

> **Demo project:** stores, prices, riders, delivery progress, and payments are simulated. This app does not place real orders or collect payments.

## 🧰 Built with

- **App:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4
- **Data and auth:** Supabase Postgres, PostGIS, pgvector, Row Level Security, and email OTP
- **AI:** LangChain and LangGraph with an optional Anthropic API key
- **Embeddings:** Transformers.js with a local MiniLM model

## 🚀 Run locally

### Requirements

- Node.js 20 or newer
- npm
- A Supabase project
- An Anthropic API key only if you want the AI features

### 1. Install and configure

```bash
npm install
cp .env.example .env.local
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

Fill in the Supabase values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_secret_key
```

Keep `SUPABASE_SERVICE_ROLE_KEY` server-side. Never commit it or rename it to a `NEXT_PUBLIC_` variable. Add `ANTHROPIC_API_KEY` only when enabling AI features.

### 2. Create the database

Run these files in order in the Supabase SQL Editor:

1. [`supabase/migrations/0001_schema.sql`](supabase/migrations/0001_schema.sql)
2. [`supabase/migrations/0002_functions.sql`](supabase/migrations/0002_functions.sql)
3. [`supabase/migrations/0003_rls.sql`](supabase/migrations/0003_rls.sql)

### 3. Load the Bangalore demo catalog

```bash
npm run db:seed:fast
npm run check:setup
```

`db:seed:fast` skips product embeddings, so the catalog loads without the model download. Use `npm run db:seed` to also create embeddings for semantic search; the first run downloads the model.

> **Seeding resets demo data.** Running either seed command again clears catalog tables and existing orders before rebuilding them. Avoid rerunning it on a database whose orders you want to keep.

### 4. Start Tezly

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then choose one of the five Bangalore areas.

## 🧭 How it works

1. **Location selects a store.** A PostGIS function finds stores serving the chosen coordinates.
2. **The store controls availability.** Product shelves and search use inventory for that store.
3. **The server prices the cart.** The browser sends product IDs and quantities; the server checks stock and calculates the bill.
4. **Checkout creates an order after simulated payment.** The order page tracks simulated fulfillment and can be reordered using current availability and prices.
5. **Purchase history improves discovery.** Personalized offers rank currently discounted products in a shopper's most-purchased categories.

For the full system diagram and code map, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). For database setup and troubleshooting, see [`docs/DATABASE.md`](docs/DATABASE.md) and [`docs/SETUP.md`](docs/SETUP.md).

## 🧪 Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |
| `npm run db:seed:fast` | Rebuild demo data without embeddings; resets existing demo orders |
| `npm run db:seed` | Rebuild demo data and embeddings; resets existing demo orders |
| `npm run check:setup` | Check environment, schema, seed data, and RLS |

## 🔐 Environment and security

- `.env.local` is ignored by Git. Keep project secrets there for local development.
- The Supabase publishable key is used by the browser; the secret/service-role key is server-only.
- AI is optional. Without an Anthropic key, AI controls stay off and the core grocery flow remains available.

---

<div align="center">

**Tezly** · A quick-commerce learning project built around the details that make a basket feel dependable.

</div>
