# Ticket 01 — Skeleton: create and list decks

**Depends on:** none (first ticket)

## What it delivers (vertical slice)
- **Screen:** `/` shows a list of decks (name + card count) and a "New deck" form.
- **Server:** a server action `createDeck` validates the name with `validateDeckName` and inserts the deck.
  A `server-only` module `src/lib/supabase.ts` creates the Supabase client lazily from
  `SUPABASE_URL` / `SUPABASE_SECRET_KEY`.
- **DB:** `decks` and `cards` tables (below), RLS enabled with no policies.
- Project scaffold: Next.js App Router + TypeScript + Tailwind, Vitest, ESLint.

## SQL (run in the Supabase SQL editor; also in `supabase/schema.sql`)
```sql
create table decks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  created_at timestamptz default now()
);
create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references decks(id) on delete cascade,
  front text not null check (char_length(front) between 1 and 200),
  back text not null check (char_length(back) between 1 and 200),
  box int not null default 1 check (box between 1 and 5),
  created_at timestamptz default now()
);
alter table decks enable row level security;
alter table cards enable row level security;
```

## Acceptance criteria
- [ ] `npm run dev`, `npm test`, `npm run lint`, `npm run build` all work.
- [ ] `npm run build` succeeds with no env vars set.
- [ ] Creating a deck with a valid name shows it in the list.
- [ ] Empty / whitespace-only name shows "Deck name is required".
- [ ] Name over 80 characters shows "Deck name must be 80 characters or fewer".
- [ ] Each deck shows its card count ("0 cards", "1 card", "3 cards").
- [ ] Missing env vars at runtime show "Database not configured", not a 500 error.
- [ ] `SUPABASE_SECRET_KEY` is only read in server code.

## Tests to write (first)
- `validateDeckName("")` → "Deck name is required"
- `validateDeckName("   ")` → "Deck name is required"
- `validateDeckName("a".repeat(81))` → "Deck name must be 80 characters or fewer"
- `validateDeckName("  Biology  ")` → ok, value "Biology"; 80 characters accepted
