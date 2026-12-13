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
- Creating a deck with a valid name (1–80 characters after trimming) saves it and it appears in the deck list on `/`.
- Creating a deck with an empty or whitespace-only name shows "Deck name is required" and saves nothing.
- Creating a deck with a name longer than 80 characters shows "Deck name must be 80 characters or fewer" and saves nothing.
- Each deck in the list shows its name and its card count (e.g. "3 cards", "1 card", "0 cards").

### Cards
- Saving a card with an empty front shows "Front is required".
- Saving a card whose front is only spaces shows "Front is required" (input is trimmed before checking).
- Saving a card with an empty back shows "Back is required".
- Front longer than 200 characters shows "Front must be 200 characters or fewer".
- Back longer than 200 characters shows "Back must be 200 characters or fewer".
- A front or back of exactly 200 characters is accepted.
- Errors are shown inline next to the field; the typed values are kept so the student can fix them.
- A valid card is saved in box 1 and appears in the deck's card list.
- Validation runs on the server; the database also enforces the same limits.

### Study mode
- `/decks/[id]/study` shows one card at a time, front first.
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
- Editing or renaming decks; deleting decks (stretch goal only).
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
| name | text | not null, 1–80 characters |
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

1. **Q: Does a whitespace-only front count as empty?**
   Recommended: yes, trim before checking. **Decision: accepted.** "   " shows "Front is required". Saved values are trimmed.

2. **Q: What happens if a card's front or back is longer than 200 characters?**
   Recommended (Claude): auto-trim the input to 200 characters silently so the save always succeeds.
   **Decision: REJECTED.** Show an explicit error instead ("Front/Back must be 200 characters or fewer").
   Reason: silently truncating a student's answer corrupts the card and hides the problem; the student
   would later study a cut-off answer without knowing why. This also matches the CLAUDE.md rule that
   input is validated on the server, not quietly changed.

3. **Q: Should delete deck be in the MVP?**
   Recommended: yes. **Decision: no — stretch goal only** (scope cut to keep ticket 1 small; cascade delete is already in the schema so it is easy to add later).

4. **Q: What is a study session?**
   Recommended: loop through the cards sorted by box until the user exits. **Decision: accepted.** No session length, no "done" screen; after each answer the next lowest-box card is shown.

5. **Q: How is the answer revealed?**
   Recommended: the card flips to reveal the answer (click/tap, or a "Show answer" button for keyboard users). **Decision: accepted.**

6. **Q: How does the student grade themselves?**
   Recommended: two buttons, "Got it" and "Missed it", shown only after the card is flipped. **Decision: accepted.**

7. **Q: What does study mode show for an empty deck?**
   Recommended: the message "Add a card to start studying" with a link back to the deck. **Decision: accepted.**

8. **Q: Do cards get due dates (classic spaced repetition)?**
   Recommended: no due dates in the MVP; order by box only. **Decision: accepted.** Spaced-by-date scheduling is out of scope.

9. **Q: Deck name limits?**
   Recommended: required, 1–80 characters after trimming, matching the database check. **Decision: accepted.**
