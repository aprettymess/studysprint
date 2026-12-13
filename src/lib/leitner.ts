// Pure Leitner-box rules. No database, easy to test.
//  - Correct: up one box, max 5.  - Wrong: back to box 1.
//  - Study order: lowest box first, then oldest created_at first.

export const MIN_BOX = 1;
export const MAX_BOX = 5;

export function moveCard(box: number, correct: boolean): number {
  if (!correct) return MIN_BOX;
  return Math.min(box + 1, MAX_BOX);
}

export type StudyCard = { box: number; created_at: string };

export function sortForStudy<T extends StudyCard>(cards: readonly T[]): T[] {
  return [...cards].sort(
    (a, b) =>
      a.box - b.box ||
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );
}

export function nextCard<T extends StudyCard>(cards: readonly T[]): T | null {
  return sortForStudy(cards)[0] ?? null;
}

// Counts per box as an array: index 0 = box 1 ... index 4 = box 5.
export function countByBox(cards: readonly { box: number }[]): number[] {
  const counts = Array.from({ length: MAX_BOX }, () => 0);
  for (const { box } of cards) {
    if (box >= MIN_BOX && box <= MAX_BOX) counts[box - 1] += 1;
  }
  return counts;
}
