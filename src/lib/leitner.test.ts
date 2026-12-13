import { describe, expect, it } from "vitest";
import { countByBox, moveCard, nextCard, sortForStudy } from "./leitner";

function card(id: string, box: number, created_at: string) {
  return { id, box, created_at };
}

describe("moveCard", () => {
  it("moves a box 2 card up to box 3 when correct", () => {
    expect(moveCard(2, true)).toBe(3);
  });

  it("keeps a box 5 card in box 5 when correct", () => {
    expect(moveCard(5, true)).toBe(5);
  });

  it("sends a box 4 card back to box 1 when wrong", () => {
    expect(moveCard(4, false)).toBe(1);
  });

  it("keeps a box 1 card in box 1 when wrong", () => {
    expect(moveCard(1, false)).toBe(1);
  });

  it("moves a box 1 card to box 2 when correct", () => {
    expect(moveCard(1, true)).toBe(2);
  });
});

describe("nextCard / sortForStudy", () => {
  it("picks the box 1 card from cards in boxes 3, 1, 2", () => {
    const cards = [
      card("c3", 3, "2026-01-01T00:00:00Z"),
      card("c1", 1, "2026-01-03T00:00:00Z"),
      card("c2", 2, "2026-01-02T00:00:00Z"),
    ];
    expect(nextCard(cards)?.id).toBe("c1");
  });

  it("breaks ties in the same box by oldest created_at first", () => {
    const cards = [
      card("newer", 2, "2026-03-01T10:00:00Z"),
      card("oldest", 2, "2026-01-01T10:00:00Z"),
      card("middle", 2, "2026-02-01T10:00:00Z"),
    ];
    expect(nextCard(cards)?.id).toBe("oldest");
  });

  it("returns null for an empty list", () => {
    expect(nextCard([])).toBeNull();
  });

  it("sorts by box, then by created_at", () => {
    const cards = [
      card("b2-new", 2, "2026-02-02T00:00:00Z"),
      card("b1", 1, "2026-02-05T00:00:00Z"),
      card("b2-old", 2, "2026-02-01T00:00:00Z"),
      card("b5", 5, "2026-01-01T00:00:00Z"),
    ];
    expect(sortForStudy(cards).map((c) => c.id)).toEqual(["b1", "b2-old", "b2-new", "b5"]);
  });

  it("does not change the order of the input array", () => {
    const cards = [card("a", 3, "2026-01-01T00:00:00Z"), card("b", 1, "2026-01-02T00:00:00Z")];
    sortForStudy(cards);
    expect(cards.map((c) => c.id)).toEqual(["a", "b"]);
  });
});

describe("countByBox", () => {
  it("counts cards in each of the 5 boxes, including empty boxes", () => {
    const cards = [{ box: 1 }, { box: 1 }, { box: 3 }, { box: 5 }];
    expect(countByBox(cards)).toEqual([2, 0, 1, 0, 1]);
  });

  it("returns five zeros for an empty deck", () => {
    expect(countByBox([])).toEqual([0, 0, 0, 0, 0]);
  });
});
