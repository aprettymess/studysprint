# Ticket 02 — Add cards to a deck, with validation

**Depends on:** 01

## What it delivers (vertical slice)
- **Screen:** `/decks/[id]` shows the deck name, the list of cards (front, back, box) and an
  "Add card" form with Front and Back fields. Errors appear inline under each field
  (via `useActionState`), and typed values are kept.
- **Server:** a server action `addCard` runs `validateCard({ front, back })`, then inserts the
  card into the deck (box 1). Unknown deck id → Next.js 404 page.
- **DB:** inserts into `cards` (table from ticket 01). DB checks are a second safety net.

## Acceptance criteria
- [ ] Empty front shows "Front is required".
- [ ] Whitespace-only front shows "Front is required".
- [ ] Empty back shows "Back is required".
- [ ] Front over 200 characters shows "Front must be 200 characters or fewer".
- [ ] Back over 200 characters shows "Back must be 200 characters or fewer".
- [ ] Exactly 200 characters is accepted; inputs are never silently truncated.
- [ ] A valid card appears in the list in box 1 and the form clears.
- [ ] The deck page has a "Study" link to `/decks/[id]/study`.

## Tests to write (first)
- empty front rejected with "Front is required"
- whitespace-only front rejected
- empty back rejected with "Back is required"
- 201-character back rejected; 200-character back accepted
- 201-character front rejected
- valid card returns trimmed values
- both errors returned together when both fields are empty
- `addCard` server action: invalid input never calls the database (mocked Supabase module)
