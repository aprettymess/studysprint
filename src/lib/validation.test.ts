import { describe, expect, it } from "vitest";
import { validateDeckName } from "./validation";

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
