import { describe, expect, it } from "vitest";
import { validateCard, validateDeckName } from "./validation";

describe("validateDeckName", () => {
  it("rejects an empty name", () => {
    expect(validateDeckName("")).toEqual({
      ok: false,
      error: "Deck name is required",
    });
  });

  it("rejects a whitespace-only name", () => {
    expect(validateDeckName("    ")).toEqual({
      ok: false,
      error: "Deck name is required",
    });
  });

  it("rejects a 2-character name with 'Deck name must be at least 3 characters'", () => {
    expect(validateDeckName("ab")).toEqual({
      ok: false,
      error: "Deck name must be at least 3 characters",
    });
  });

  it("accepts a 3-character name", () => {
    expect(validateDeckName("abc")).toEqual({ ok: true, value: "abc" });
  });

  it("checks the minimum after trimming spaces", () => {
    expect(validateDeckName("  ab  ")).toEqual({
      ok: false,
      error: "Deck name must be at least 3 characters",
    });
  });

  it("rejects a name longer than 80 characters", () => {
    expect(validateDeckName("a".repeat(81))).toEqual({
      ok: false,
      error: "Deck name must be 80 characters or fewer",
    });
  });

  it("accepts an 80-character name", () => {
    expect(validateDeckName("a".repeat(80))).toEqual({
      ok: true,
      value: "a".repeat(80),
    });
  });

  it("trims surrounding spaces from a valid name", () => {
    expect(validateDeckName("  Biology  ")).toEqual({
      ok: true,
      value: "Biology",
    });
  });

  it("treats a missing value as empty", () => {
    expect(validateDeckName(null)).toEqual({
      ok: false,
      error: "Deck name is required",
    });
  });
});

describe("validateCard", () => {
  it("rejects an empty front with 'Front is required'", () => {
    const result = validateCard({ front: "", back: "Mitochondria" });
    expect(result).toEqual({ ok: false, errors: { front: "Front is required" } });
  });

  it("rejects a whitespace-only front", () => {
    const result = validateCard({ front: "   \n\t ", back: "Mitochondria" });
    expect(result).toEqual({ ok: false, errors: { front: "Front is required" } });
  });

  it("rejects an empty back with 'Back is required'", () => {
    const result = validateCard({ front: "Powerhouse of the cell?", back: "" });
    expect(result).toEqual({ ok: false, errors: { back: "Back is required" } });
  });

  it("rejects a 201-character back", () => {
    const result = validateCard({ front: "Q", back: "b".repeat(201) });
    expect(result).toEqual({
      ok: false,
      errors: { back: "Back must be 200 characters or fewer" },
    });
  });

  it("accepts a 200-character back without truncating it", () => {
    const result = validateCard({ front: "Q", back: "b".repeat(200) });
    expect(result).toEqual({ ok: true, value: { front: "Q", back: "b".repeat(200) } });
  });

  it("rejects a 201-character front", () => {
    const result = validateCard({ front: "f".repeat(201), back: "A" });
    expect(result).toEqual({
      ok: false,
      errors: { front: "Front must be 200 characters or fewer" },
    });
  });

  it("returns both errors when both sides are empty", () => {
    const result = validateCard({ front: "", back: " " });
    expect(result).toEqual({
      ok: false,
      errors: { front: "Front is required", back: "Back is required" },
    });
  });

  it("trims a valid card's front and back", () => {
    const result = validateCard({ front: "  2 + 2?  ", back: " 4 " });
    expect(result).toEqual({ ok: true, value: { front: "2 + 2?", back: "4" } });
  });

  it("treats missing values as empty", () => {
    const result = validateCard({ front: null, back: undefined });
    expect(result.ok).toBe(false);
  });
});
