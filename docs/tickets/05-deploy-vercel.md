# Ticket 05 — Deploy to Vercel (+ CI tests)

**Depends on:** 01 (only — deploy can happen as soon as the skeleton works)

## What it delivers (vertical slice)
- **Screen:** the live app on a Vercel URL.
- **Server:** `SUPABASE_URL` and `SUPABASE_SECRET_KEY` set as Vercel environment variables
  (Production + Preview). Never `NEXT_PUBLIC_`.
- **DB:** the Supabase project with `supabase/schema.sql` applied.
- **CI (stretch):** `.github/workflows/test.yml` runs `npm ci` and `npm test` on every push (Node 22).
- README deploy notes.

## Acceptance criteria
- [ ] Repo pushed to GitHub; no `.env*` files in git (`git ls-files | grep -i env` is empty).
- [ ] Vercel project imported from GitHub, framework preset Next.js, build `npm run build`.
- [ ] Env vars added in Vercel; the deployed `/` lists decks (no "Database not configured").
- [ ] Creating a deck, adding a card and studying work on the live URL.
- [ ] GitHub Actions "Tests" workflow is green on `main`.

## Tests to write
- No new unit tests; CI runs the full suite on every push.
- Manual smoke test on the live URL (create deck → add card → study → Got it).
