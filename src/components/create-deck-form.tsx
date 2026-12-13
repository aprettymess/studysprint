"use client";

import { useActionState } from "react";
import { createDeck, type DeckFormState } from "@/app/actions";

const initialState: DeckFormState = {};

export function CreateDeckForm() {
  const [state, formAction, pending] = useActionState(createDeck, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2" noValidate>
      <label htmlFor="deck-name" className="text-sm font-medium">
        New deck
      </label>
      <div className="flex gap-2">
        <input
          // Remount after a successful save so the field clears.
          key={state.savedAt ?? "deck-name"}
          id="deck-name"
          name="name"
          defaultValue={state.name ?? ""}
          placeholder="e.g. Biology: cells"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "deck-name-error" : undefined}
          className="flex-1 rounded border px-3 py-2"
        />
        <button type="submit" disabled={pending} className="rounded border px-4 py-2">
          {pending ? "Saving…" : "Create"}
        </button>
      </div>
      {state.error && (
        <p id="deck-name-error" role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
