import { beforeEach, describe, expect, it, vi } from "vitest";

// deleteDeck is a thin server action; the database module is mocked.
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/decks", () => ({ insertDeck: vi.fn(), deleteDeckById: vi.fn() }));

import { deleteDeckById } from "@/lib/decks";
import { MissingConfigError } from "@/lib/supabase";
import { deleteDeck } from "./actions";

const DECK_ID = "3f1c2b9e-8a4d-4c6e-9b7a-1d2e3f4a5b6c";

describe("deleteDeck server action", () => {
  beforeEach(() => vi.mocked(deleteDeckById).mockReset());

  it("rejects an invalid id without touching the database", async () => {
    expect(await deleteDeck("not-a-uuid")).toEqual({ error: "Unknown deck" });
    expect(deleteDeckById).not.toHaveBeenCalled();
  });

  it("deletes the deck for a valid id", async () => {
    vi.mocked(deleteDeckById).mockResolvedValueOnce(undefined);
    expect(await deleteDeck(DECK_ID)).toEqual({ ok: true });
    expect(deleteDeckById).toHaveBeenCalledWith(DECK_ID);
  });

  it("shows 'Database not configured' when the keys are missing", async () => {
    vi.mocked(deleteDeckById).mockRejectedValueOnce(new MissingConfigError());
    expect(await deleteDeck(DECK_ID)).toEqual({ error: "Database not configured" });
  });
});
