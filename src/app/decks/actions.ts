"use server";

import { revalidatePath } from "next/cache";
import { insertCard } from "@/lib/cards";
import { MissingConfigError } from "@/lib/supabase";
import { validateCard, type CardErrors } from "@/lib/validation";

// Thin server actions for cards: validate on the server, save, refresh.

export type CardFormState = {
  errors?: CardErrors;
  formError?: string;
  values?: { front: string; back: string };
  savedAt?: number;
};

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function friendly(err: unknown): string {
  return err instanceof MissingConfigError
    ? "Database not configured"
    : "Could not save the card. Please try again.";
}

export async function addCard(
  deckId: string,
  _prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  const values = { front: text(formData.get("front")), back: text(formData.get("back")) };
  const result = validateCard(values);
  if (!result.ok) return { errors: result.errors, values };
  try {
    await insertCard(deckId, result.value);
  } catch (err) {
    return { formError: friendly(err), values };
  }
  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/");
  return { savedAt: Date.now() };
}
