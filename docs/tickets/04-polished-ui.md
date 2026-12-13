# Ticket 04 — Polished, calm study UI

**Depends on:** 03

## What it delivers (vertical slice)
- **Screen:** all three pages restyled (frontend-design direction): a calm study app with a warm
  off-white background (`#FAF7F2`), one strong accent (deep teal), a readable serif for card text,
  a big centred card in study mode with a flip animation, clear buttons, and layouts that work at
  phone widths (360px). Respects `prefers-reduced-motion`.
- **Server:** deck queries also return the card count per box (stretch).
- **DB:** no schema change; counts are computed from `cards.box`.

## Acceptance criteria
- [ ] Background is warm off-white, a single accent colour is used for primary actions.
- [ ] Study card is large, centred, flips on click/tap, and is keyboard accessible.
- [ ] "Got it" / "Missed it" are big, clearly different buttons.
- [ ] Deck list and deck page show a small per-box count (Box 1–5).
- [ ] No horizontal scrolling at 360px width.
- [ ] Error messages are readable and linked to their fields (`aria-describedby`).

## Tests to write
- `countByBox(cards)` returns counts for boxes 1–5 (zeros included)
- Existing logic tests still pass (no test removed or weakened)
