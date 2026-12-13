# StudySprint

A small, calm flashcard app. Create a deck, add question/answer cards, and study
with **Leitner boxes**: "Got it" moves a card up one box (max 5), "Missed it" sends
it back to box 1, and you always see the lowest-box card first (oldest first on ties).

No login, no AI, no paid APIs.

- **Stack:** Next.js (App Router, TypeScript), Tailwind CSS, Supabase Postgres
  (`@supabase/supabase-js`), Vitest. Package manager: npm. Deployed on Vercel.
- **Docs:** [PRD](docs/PRD.md) · [Tickets](docs/tickets/) · [Project rules for Claude](CLAUDE.md)

## Setup

Requires Node 22+ and a free Supabase project.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create the database tables: open the Supabase dashboard → **SQL Editor**, paste
   [`supabase/schema.sql`](supabase/schema.sql) and run it. This creates `decks` and
   `cards` and enables Row Level Security with no policies (so the public anon key can
   read nothing; the app only talks to the database from the server).
3. Create a file called `.env.local` in the project root (it is git-ignored by `.env*`):
   ```bash
   SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
   SUPABASE_SECRET_KEY=your-secret-key
   ```
   - `SUPABASE_URL`: Project Settings → Data API → Project URL.
   - `SUPABASE_SECRET_KEY`: Project Settings → API Keys → a **secret** key
     (`sb_secret_...`; the legacy `service_role` key also works).
   - These are **server-only**. Never prefix them with `NEXT_PUBLIC_`, never commit
     them, never import `src/lib/supabase.ts` from a client component.
4. Run the app:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000. If the env vars are missing you will see a friendly
   "Database not configured" message instead of an error page.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the Vitest suite once (`vitest run`) |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build (works without env vars) |
| `npm start` | Serve the production build |

## How it is built

- `src/lib/leitner.ts` — pure Leitner rules: `moveCard`, `sortForStudy`, `nextCard`, `countByBox`.
- `src/lib/validation.ts` — pure input rules: `validateCard`, `validateDeckName`, `isUuid`.
- `src/lib/supabase.ts` — `server-only` lazy Supabase client from `process.env`.
- `src/lib/decks.ts`, `src/lib/cards.ts` — `server-only` data access.
- `src/app/actions.ts`, `src/app/decks/*actions.ts` — thin server actions (validate → save → revalidate).
- Pages: `/` (decks), `/decks/[id]` (cards + add form), `/decks/[id]/study` (study mode).
- Tests live next to the code as `*.test.ts`.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project → Import** the GitHub repo. Framework preset:
   Next.js (defaults are fine: `npm install`, `npm run build`).
3. Under **Settings → Environment Variables** add `SUPABASE_URL` and
   `SUPABASE_SECRET_KEY` for Production (and Preview if you use preview deploys).
4. Deploy. If you add the env vars after the first deploy, click **Redeploy**.
5. Smoke test the live URL: create a deck → add a card → Study → Got it.

The DB pages use `export const dynamic = "force-dynamic"` and the Supabase client is
created lazily, so the build never needs the secrets.

## CI

`.github/workflows/test.yml` runs `npm ci` and `npm test` on Node 22 for every push and
pull request.
