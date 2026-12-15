# StudySprint — Product Requirements (PRD)

Created with `/to-spec` after a `/grill-me` session. Tickets live in `docs/tickets/`.

## 1. Problem & users

Students and self-learners who want to memorise facts (vocabulary, definitions,
formulas, exam questions) usually re-read notes, which is slow and gives no signal
about what they actually remember. Paid flashcard apps are heavy, need accounts and
push features they do not need. StudySprint is a tiny, free flashcard app: a student
makes a deck, types question/answer cards, and studies them with Leitner boxes so
the cards they keep missing come back first and the ones they know drift to the back.

## 2. User stories

- As a student, I can create a deck with a name so I can group cards by subject.
- As a student, I can see all my decks with how many cards each one has.
- As a student, I can add a card (front = question, back = answer) to a deck.
- As a student, I can see a clear error when a card is missing a side or is too long.
- As a student, I can see all cards in a deck and which box each card is in.
- As a student, I can study a deck one card at a time, flipping the card to reveal the answer.
- As a student, I can mark a card "Got it" or "Missed it" so the app knows what I remember.
- As a student, I see the cards I struggle with (lowest box) first.
- As a student, I can use the app comfortably on my phone.

## 3. Acceptance criteria (testable)

### Decks
- Creating a deck with a valid name (3–80 characters after trimming) saves it and it appears in the deck list on `/`.
- Creating a deck with an empty or whitespace-only name shows "Deck name is required" and saves nothing.
- Creating a deck with a name shorter than 3 characters shows "Deck name must be at least 3 characters" and saves nothing.
- Creating a deck with a name longer than 80 characters shows "Deck name must be 80 characters or fewer" and saves nothing.
- Deleting a deck asks "Are you sure?" first; confirming deletes the deck and all its cards, cancelling changes nothing.
- Each deck in the list shows its name and its card count (e.g. "3 cards", "1 card", "0 cards").

### Cards
- Saving a card with an empty front shows "Front is required".
- Saving a card whose front is only spaces shows "Front is required" (input is trimmed before checking).
- Saving a card with an empty back shows "Back is required".
- Front longer than 200 characters shows "Front must be 200 characters or fewer".
- Back longer than 200 characters shows "Back must be 200 characters or fewer".
- A front or back of exactly 200 characters is accepted.
- The text fields stop at 200 characters and show a live counter; at 200 they show "Character limit reached".
- Errors are shown inline next to the field; the typed values are kept so the student can fix them.
- A valid card is saved in box 1 and appears in the deck's card list.
- Validation runs on the server; the database also enforces the same limits.

### Study mode
- `/decks/[id]/study` shows one card at a time, front first.
- Before flipping, the card shows the Feynman prompt "Feynman check: explain it in your own words first, then flip."
- Clicking/tapping the card (or pressing "Show answer") flips it to show the back.
- "Got it" moves the card up one box (max 5) and shows the next card.
- "Missed it" sends the card back to box 1 and shows the next card.
- The next card is always the one in the lowest box; ties go to the oldest card (earliest `created_at`).
- A deck with no cards shows "Add a card to start studying" with a link back to the deck.
- The study session continues until the student leaves the page (there is no "end" state).

### Errors & config
- If `SUPABASE_URL` or `SUPABASE_SECRET_KEY` is missing at runtime, pages show a friendly "Database not configured" message instead of crashing.

## 4. Out of scope (MVP)

- Login, accounts, sharing decks between users.
- Editing or renaming decks.
- Editing cards.
- Images, rich text, Markdown, import/export (CSV, Anki).
- Stats pages, charts, streaks, reminders, notifications.
- Spaced-by-date scheduling (due dates, intervals). Order is by box only.
- Anything that needs a paid service or an API key other than Supabase. No AI.

## 5. Data model

**decks**
| column | type | rules |
|---|---|---|
| id | uuid | primary key, `gen_random_uuid()` |
| name | text | not null, 3–80 characters |
| created_at | timestamptz | default `now()` |

**cards**
| column | type | rules |
|---|---|---|
| id | uuid | primary key, `gen_random_uuid()` |
| deck_id | uuid | not null, FK → `decks.id`, `on delete cascade` |
| front | text | not null, 1–200 characters |
| back | text | not null, 1–200 characters |
| box | int | not null, default 1, between 1 and 5 |
| created_at | timestamptz | default `now()` |

Row Level Security is enabled on both tables with **no policies**, so the public
anon key can read nothing. All database access happens on the server with
`SUPABASE_SECRET_KEY`. SQL: `supabase/schema.sql`.

## 6. Leitner rules

- There are 5 boxes, numbered 1 to 5. New cards start in box 1.
- Correct answer ("Got it"): the card moves up one box. A card in box 5 stays in box 5.
- Wrong answer ("Missed it"): the card goes back to box 1, from any box.
- Study order: the card in the lowest box comes first. If two cards are in the same box, the one with the oldest `created_at` comes first.

## 7. Test seams (pure functions, no database)

| function | file | purpose |
|---|---|---|
| `moveCard(box, correct)` | `src/lib/leitner.ts` | returns the new box (1–5) |
| `sortForStudy(cards)` | `src/lib/leitner.ts` | returns cards sorted by box, then `created_at` |
| `nextCard(cards)` | `src/lib/leitner.ts` | returns the first card of `sortForStudy`, or `null` if empty |
| `validateCard({ front, back })` | `src/lib/validation.ts` | returns trimmed values or field errors |
| `validateDeckName(name)` | `src/lib/validation.ts` | returns trimmed name or an error |

Server actions are thin wrappers: validate → call the database → revalidate.

## 8. Decisions log (from /grill-me)

Grilling session run by Muhammad Ramish Saeed on 15 Dec 2026. Each question shows
Claude's recommendation and my decision.

1. **Q: What is a deck?**
   Recommended: a name only, 1–80 characters. **Decision: name only, but 3–80 characters.**
   A one- or two-letter deck name ("a", "xy") is almost always a typo, and a minimum length keeps the deck list readable.
   Changes: the "Deck name must be at least 3 characters" error, plus the SQL check `between 3 and 80`.

2. **Q: Does input made only of spaces count as empty?**
   Recommended: yes, trim before checking and before saving. **Decision: accepted.**

3. **Q: What happens if a card's front or back is longer than 200 characters?**
   Recommended: quietly cut it to 200 characters and save it, with no error.
   **Decision: REJECTED (my disagreement).** The text stops at 200 characters, and the student is *told* the limit has been reached
   (a live counter such as "200/200 · Character limit reached"). If more than 200 characters still reach the server, it
   rejects them with "Front/Back must be 200 characters or fewer" and never cuts them silently.
   Why: silently cutting a student's answer corrupts the card, and the student never finds out.

4. **Q: Should deleting a deck be in the MVP?**
   Recommended: yes, with an "Are you sure?" step. **Decision: accepted, with confirmation.**
   Deleting a deck also deletes its cards (`on delete cascade`).

5. **Q: When does a study session end?**
   Recommended: never on its own; keep showing the next lowest-box card until "Back to deck". **Decision: accepted.**

6. **Q: How is the answer revealed?**
   Recommended: tap the card to flip it; "Got it" / "Missed it" appear only after the flip. **Decision: accepted.**

7. **Q: Order within the same box?**
   Recommended: the oldest card first (deterministic and testable). **Decision: accepted.**
   Reasoning: this is spaced repetition, so cards you miss come back sooner and cards you know come back less often.
   I also want study mode to follow the **Feynman technique**: before flipping, the card prompts
   "Feynman check: explain it in your own words first, then flip." (copy only, no new data).

8. **Q: What does study mode show for an empty deck?**
   Recommended: "Add a card to start studying" with a link back to the add-card form. **Decision: accepted.**
