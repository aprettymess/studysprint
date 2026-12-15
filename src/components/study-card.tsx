"use client";

import { useState, useTransition } from "react";
import { answerCard } from "@/app/decks/study-actions";
import { btnGhost, btnPrimary } from "./ui";

type Props = {
  card: { id: string; front: string; back: string; box: number };
};

const face =
  "flip-face flex flex-col items-center justify-center gap-4 rounded-3xl border border-line bg-card p-8 text-center shadow-[0_18px_40px_-24px_rgba(31,42,46,0.35)]";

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
      <div className="flex items-center gap-1.5" aria-label={`Box ${card.box} of 5`}>
        {[1, 2, 3, 4, 5].map((b) => (
          <span key={b} className={`h-1.5 w-6 rounded-full ${b <= card.box ? "bg-accent" : "bg-line"}`} />
        ))}
        <span className="ml-2 text-xs text-muted">Box {card.box}</span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? "Answer shown. Tap to see the question" : "Tap to show the answer"}
        className="flip-scene block h-72 w-full sm:h-80"
      >
        <span className="flip-inner block h-full w-full" data-flipped={flipped}>
          <span className={face} aria-hidden={flipped}>
            <span className="text-xs uppercase tracking-[0.2em] text-muted">Question</span>
            <span className="break-words font-serif text-2xl leading-snug sm:text-3xl">{card.front}</span>
            <span className="max-w-xs text-sm italic text-muted">
              Feynman check: explain it in your own words first, then flip.
            </span>
          </span>
          <span className={`${face} flip-back`} aria-hidden={!flipped}>
            <span className="text-xs uppercase tracking-[0.2em] text-accent">Answer</span>
            <span className="break-words font-serif text-2xl leading-snug sm:text-3xl">{card.back}</span>
          </span>
        </span>
      </button>

      {flipped ? (
        <div className="grid w-full grid-cols-2 gap-3">
          <button type="button" disabled={pending} onClick={() => answer(false)} className={`${btnGhost} py-4 text-base`}>
            Missed it
          </button>
          <button type="button" disabled={pending} onClick={() => answer(true)} className={`${btnPrimary} py-4 text-base`}>
            Got it
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setFlipped(true)} className={`${btnGhost} w-full py-4 text-base`}>
          Show answer
        </button>
      )}
      <p className="min-h-5 text-sm text-danger" role="alert">
        {error}
      </p>
    </div>
  );
}
