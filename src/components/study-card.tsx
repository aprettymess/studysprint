"use client";

import { useState, useTransition } from "react";
import { answerCard } from "@/app/decks/study-actions";

type Props = {
  card: { id: string; front: string; back: string; box: number };
};

// One card at a time: tap to flip, then grade yourself.
// The server action saves the new box and the page re-renders with the next card.
export function StudyCard({ card }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function answer(correct: boolean) {
    setError(null);
    startTransition(async () => {
      const result = await answerCard(card.id, correct);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setFlipped(false);
    });
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-sm">Box {card.box} of 5</p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "Show question" : "Show answer"}
        className="flex min-h-64 w-full items-center justify-center rounded border p-8 text-center text-2xl"
      >
        {flipped ? card.back : card.front}
      </button>

      {flipped ? (
        <div className="flex w-full gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(false)}
            className="flex-1 rounded border px-4 py-3"
          >
            Missed it
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(true)}
            className="flex-1 rounded border px-4 py-3"
          >
            Got it
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setFlipped(true)} className="rounded border px-4 py-3">
          Show answer
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
