"use client";

import { useActionState } from "react";
import { addCard, type CardFormState } from "@/app/decks/actions";
import { CARD_SIDE_MAX } from "@/lib/validation";

const initialState: CardFormState = {};

type FieldProps = {
  name: "front" | "back";
  label: string;
  placeholder: string;
  state: CardFormState;
};

function Field({ name, label, placeholder, state }: FieldProps) {
  const error = state.errors?.[name];
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={2}
        defaultValue={state.values?.[name] ?? ""}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="rounded border px-3 py-2"
      />
      {error && (
        <p id={errorId} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function AddCardForm({ deckId }: { deckId: string }) {
  const [state, formAction, pending] = useActionState(
    addCard.bind(null, deckId),
    initialState,
  );

  return (
    <form
      // Remount after each result so fields show the right default values.
      key={state.savedAt ?? JSON.stringify(state.values ?? {})}
      action={formAction}
      className="flex flex-col gap-3"
      noValidate
    >
      <Field name="front" label="Front (question)" placeholder="What is the powerhouse of the cell?" state={state} />
      <Field name="back" label="Back (answer)" placeholder="Mitochondria" state={state} />
      <p className="text-xs">Up to {CARD_SIDE_MAX} characters per side.</p>
      {state.formError && (
        <p role="alert" className="text-sm text-red-700">
          {state.formError}
        </p>
      )}
      <button type="submit" disabled={pending} className="self-start rounded border px-4 py-2">
        {pending ? "Saving…" : "Add card"}
      </button>
    </form>
  );
}
