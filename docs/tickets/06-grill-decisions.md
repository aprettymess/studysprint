# Ticket 06: Apply the /grill-me decisions

## What it delivers
The changes decided in the grilling session (PRD §8), each as a full vertical slice:
- Deck names must be 3–80 characters (validation, form hint and SQL check).
- Delete a deck from the deck list, behind an "Are you sure?" step (button, server action, cascade delete in the database).
- Card fields stop at 200 characters, with a live counter that says "Character limit reached" (no silent cutting).
- Study mode shows the Feynman prompt "Feynman check: explain it in your own words first, then flip."

## Acceptance criteria
- [ ] "ab" as a deck name shows "Deck name must be at least 3 characters"; "abc" is accepted.
- [ ] Deleting asks "Are you sure?"; Cancel keeps the deck; Delete removes it and its cards.
- [ ] Typing past 200 characters is blocked and the counter shows "200/200 · Character limit reached".
- [ ] The server still rejects more than 200 characters (existing tests stay green).
- [ ] The Feynman prompt is visible on the question side of the card.

## Tests to write first
- validateDeckName: 2 characters rejected, 3 characters accepted, 2 characters plus spaces rejected.
- deleteDeck action: a bad id never reaches the database; a valid id calls the delete; a missing config gives "Database not configured".

## Depends on
- 01 (decks), 02 (card form), 03 (study mode)
