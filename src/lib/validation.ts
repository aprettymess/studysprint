// Pure validation rules shared by server actions and tests.
// Inputs are trimmed before checking; over-long input is rejected, never truncated.

export const DECK_NAME_MAX = 80;

export type DeckNameResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

function clean(input: unknown): string {
  return typeof input === "string" ? input.trim() : "";
}

export function validateDeckName(input: unknown): DeckNameResult {
  const name = clean(input);
  if (name.length === 0) {
    return { ok: false, error: "Deck name is required" };
  }
  if (name.length > DECK_NAME_MAX) {
    return { ok: false, error: `Deck name must be ${DECK_NAME_MAX} characters or fewer` };
  }
  return { ok: true, value: name };
}
