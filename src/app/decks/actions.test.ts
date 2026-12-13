import { beforeEach, describe, expect, it, vi } from "vitest";

// The action is a thin wrapper; the database module is mocked.
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/cards", () => ({ insertCard: vi.fn() }));

import { insertCard } from "@/lib/cards";
import { MissingConfigError } from "@/lib/supabase";
import { addCard } from "./actions";

function form(front: string, back: string) {
  const data = new FormData();
  data.set("front", front);
  data.set("back", back);
  return data;
}

describe("addCard server action", () => {
  beforeEach(() => vi.mocked(insertCard).mockReset());

  it("returns field errors and never touches the database for invalid input", async () => {
    const state = await addCard("deck-1", {}, form("  ", "x".repeat(201)));
    expect(state.errors).toEqual({
      front: "Front is required",
      back: "Back must be 200 characters or fewer",
    });
    expect(insertCard).not.toHaveBeenCalled();
  });

  it("keeps what the student typed when validation fails", async () => {
    const state = await addCard("deck-1", {}, form("", "my answer"));
    expect(state.values).toEqual({ front: "", back: "my answer" });
  });

  it("saves a valid card with trimmed values", async () => {
    const state = await addCard("deck-1", {}, form(" Capital of France? ", " Paris "));
    expect(insertCard).toHaveBeenCalledWith("deck-1", {
      front: "Capital of France?",
      back: "Paris",
    });
    expect(state.errors).toBeUndefined();
    expect(state.savedAt).toBeTypeOf("number");
  });

  it("shows a friendly message when the database is not configured", async () => {
    vi.mocked(insertCard).mockRejectedValueOnce(new MissingConfigError());
    const state = await addCard("deck-1", {}, form("Q", "A"));
    expect(state.formError).toBe("Database not configured");
  });
});
