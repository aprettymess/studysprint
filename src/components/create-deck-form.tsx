"use client";

import { useActionState } from "react";
import { createDeck, type DeckFormState } from "@/app/actions";
import { DECK_NAME_MAX, DECK_NAME_MIN } from "@/lib/validation";
import { btnPrimary, errorText, field, label } from "./ui";

const initialState: DeckFormState = {};

export function CreateDeckForm() {
  const [state, formAction, pending] = useActionState(createDeck, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2" noValidate>
      <label htmlFor="deck-name" className={label}>
        New deck
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          // Remount after a successful save so the field clears.
          key={state.savedAt ?? "deck-name"}
          id="deck-name"
          name="name"
          defaultValue={state.name ?? ""}
          placeholder="e.g. Biology: the cell"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "deck-name-error" : "deck-name-hint"}
          className={field}
        />
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? "Creating…" : "Create deck"}
        </button>
      </div>
      {state.error ? (
        <p id="deck-name-error" role="alert" className={errorText}>
          {state.error}
        </p>
      ) : (
        <p id="deck-name-hint" className="text-xs text-muted">
          {DECK_NAME_MIN}–{DECK_NAME_MAX} characters.
        </p>
      )}
    </form>
  );
}
