"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteDeck } from "@/app/actions";
import { btnGhost, errorText } from "./ui";

const btnDanger =
  "inline-flex items-center justify-center rounded-full bg-danger px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60";

// Two-step delete: first click asks "Are you sure?", second click deletes.
export function DeleteDeckButton({ deckId, cardCount }: { deckId: string; cardCount: number }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteDeck(deckId);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      router.push("/");
    });
  }

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={`${btnGhost} hover:border-danger hover:text-danger`}>
        Delete deck
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-label="Confirm delete" className="flex flex-col gap-3 rounded-2xl border border-danger/40 bg-card p-4">
      <p className="text-sm text-ink">
        <strong>Are you sure?</strong> This deletes the deck and its {cardCount}{" "}
        {cardCount === 1 ? "card" : "cards"}. It cannot be undone.
      </p>
      <div className="flex gap-2">
        <button type="button" disabled={pending} onClick={confirmDelete} className={btnDanger}>
          {pending ? "Deleting…" : "Yes, delete"}
        </button>
        <button type="button" disabled={pending} onClick={() => setConfirming(false)} className={btnGhost}>
          Cancel
        </button>
      </div>
      {error && <p className={errorText} role="alert">{error}</p>}
    </div>
  );
}
