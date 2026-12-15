// Pure validation rules shared by server actions and tests.
// Inputs are trimmed before checking; over-long input is rejected, never truncated.

export const DECK_NAME_MIN = 3;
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
  if (name.length < DECK_NAME_MIN) {
    return { ok: false, error: `Deck name must be at least ${DECK_NAME_MIN} characters` };
  }
  if (name.length > DECK_NAME_MAX) {
    return { ok: false, error: `Deck name must be ${DECK_NAME_MAX} characters or fewer` };
  }
  return { ok: true, value: name };
}

export const CARD_SIDE_MAX = 200;

export type CardInput = { front: unknown; back: unknown };
export type CardErrors = { front?: string; back?: string };
export type CardResult =
  | { ok: true; value: { front: string; back: string } }
  | { ok: false; errors: CardErrors };

function checkSide(value: string, label: "Front" | "Back"): string | undefined {
  if (value.length === 0) return `${label} is required`;
  if (value.length > CARD_SIDE_MAX) {
    return `${label} must be ${CARD_SIDE_MAX} characters or fewer`;
  }
  return undefined;
}

export function validateCard(input: CardInput): CardResult {
  const front = clean(input.front);
  const back = clean(input.back);
  const errors: CardErrors = {};
  const frontError = checkSide(front, "Front");
  const backError = checkSide(back, "Back");
  if (frontError) errors.front = frontError;
  if (backError) errors.back = backError;
  if (frontError || backError) return { ok: false, errors };
  return { ok: true, value: { front, back } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): boolean {
  return typeof value === "string" && UUID.test(value);
}
