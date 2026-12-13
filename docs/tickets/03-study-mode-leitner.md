# Ticket 03 — Study mode with Leitner boxes

**Depends on:** 02

## What it delivers (vertical slice)
- **Screen:** `/decks/[id]/study` shows the next card front-first. Click/tap the card (or
  "Show answer") to flip it. After flipping, "Got it" and "Missed it" buttons appear.
- **Server:** a server action `answerCard(cardId, correct)` loads the card, applies
  `moveCard(box, correct)`, saves the new box, and revalidates so the next card shows.
  The page picks the card with `nextCard(cards)`.
- **DB:** `update cards set box = ... where id = ...`.

## Leitner rules
- Correct: box + 1, max 5 (box 5 stays 5).
- Wrong: back to box 1.
- Order: lowest box first; tie-break oldest `created_at` first.

## Acceptance criteria
- [ ] The card shown is always the lowest-box card (oldest first on ties).
- [ ] "Got it" moves the card up one box; box 5 stays 5.
- [ ] "Missed it" sends the card to box 1.
- [ ] After answering, the next card is shown, front side up.
- [ ] Empty deck shows "Add a card to start studying" and a link back to the deck.
- [ ] Session loops until the student leaves the page.

## Tests to write (first)
- box 2 correct → 3
- box 5 correct → stays 5
- box 4 wrong → 1; box 1 wrong → 1
- given cards in boxes 3, 1, 2 the next card is the box-1 card
- tie-break by oldest `created_at`
- empty list → `null`
- `sortForStudy` does not mutate its input
