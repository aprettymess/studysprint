"use client";

import { useActionState, useState } from "react";
import { addCard, type CardFormState } from "@/app/decks/actions";
import { CARD_SIDE_MAX } from "@/lib/validation";
import { btnPrimary, errorText, field, label } from "./ui";

const initialState: CardFormState = {};

type FieldProps = {
  name: "front" | "back";
  title: string;
  placeholder: string;
  state: CardFormState;
};

function Field({ name, title, placeholder, state }: FieldProps) {
  const [value, setValue] = useState(state.values?.[name] ?? "");
  const error = state.errors?.[name];
  const errorId = `${name}-error`;
  const counterId = `${name}-count`;
  const atLimit = value.length >= CARD_SIDE_MAX;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className={label}>
        {title}
      </label>
      <textarea
        id={name}
        name={name}
        rows={2}
        value={value}
        // The browser stops input at the limit; the counter tells the student why.
        maxLength={CARD_SIDE_MAX}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={`${counterId}${error ? ` ${errorId}` : ""}`}
        className={`${field} resize-y font-serif`}
      />
      <p id={counterId} aria-live="polite" className={`text-xs ${atLimit ? "font-medium text-danger" : "text-muted"}`}>
        {value.length}/{CARD_SIDE_MAX}
        {atLimit && " · Character limit reached"}
      </p>
      {error && (
        <p id={errorId} className={errorText}>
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
      className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-5"
      noValidate
    >
      <h2 className="font-serif text-xl">Add a card</h2>
      <Field name="front" title="Front — the question" placeholder="What is the powerhouse of the cell?" state={state} />
      <Field name="back" title="Back — the answer" placeholder="The mitochondria" state={state} />
      {state.formError && (
        <p role="alert" className={errorText}>
          {state.formError}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">Up to {CARD_SIDE_MAX} characters per side; longer text is never saved.</p>
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? "Saving…" : "Add card"}
        </button>
      </div>
    </form>
  );
}
