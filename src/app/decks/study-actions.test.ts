import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/cards", () => ({ getCard: vi.fn(), updateCardBox: vi.fn() }));

import { getCard, updateCardBox } from "@/lib/cards";
import { answerCard } from "./study-actions";

const CARD_ID = "0b6f7c1e-2a3d-4e5f-8a9b-1c2d3e4f5a6b";
const DECK_ID = "1a2b3c4d-5e6f-4a1b-9c2d-3e4f5a6b7c8d";

describe("answerCard server action", () => {
  beforeEach(() => {
    vi.mocked(getCard).mockReset();
    vi.mocked(updateCardBox).mockReset();
  });

  it("moves the card up one box on 'Got it'", async () => {
    vi.mocked(getCard).mockResolvedValue({ id: CARD_ID, deck_id: DECK_ID, box: 2 });
    const result = await answerCard(CARD_ID, true);
    expect(updateCardBox).toHaveBeenCalledWith(CARD_ID, 3);
    expect(result).toEqual({ box: 3 });
  });

  it("sends the card back to box 1 on 'Missed it'", async () => {
    vi.mocked(getCard).mockResolvedValue({ id: CARD_ID, deck_id: DECK_ID, box: 4 });
    await answerCard(CARD_ID, false);
    expect(updateCardBox).toHaveBeenCalledWith(CARD_ID, 1);
  });

  it("rejects an invalid card id without touching the database", async () => {
    const result = await answerCard("not-a-uuid", true);
    expect(result).toEqual({ error: "Card not found" });
    expect(getCard).not.toHaveBeenCalled();
  });
});
