"use server";

import { revalidatePath } from "next/cache";
import { deleteDeckById, insertDeck } from "@/lib/decks";
import { MissingConfigError } from "@/lib/supabase";
import { isUuid, validateDeckName } from "@/lib/validation";

// Thin server action: validate on the server, save, refresh the list.

export type DeckFormState = { error?: string; name?: string; savedAt?: number };

export async function createDeck(
  _prev: DeckFormState,
  formData: FormData,
): Promise<DeckFormState> {
  const raw = formData.get("name");
  const result = validateDeckName(raw);
  if (!result.ok) {
    return { error: result.error, name: typeof raw === "string" ? raw : "" };
  }
  try {
    await insertDeck(result.value);
  } catch (err) {
    const message =
      err instanceof MissingConfigError
        ? "Database not configured"
        : "Could not save the deck. Please try again.";
    return { error: message, name: result.value };
  }
  revalidatePath("/");
  return { savedAt: Date.now() };
}

export type DeleteResult = { ok: true } | { error: string };

// Called only after the user confirms "Are you sure?" in the UI.
export async function deleteDeck(deckId: string): Promise<DeleteResult> {
  if (!isUuid(deckId)) return { error: "Unknown deck" };
  try {
    await deleteDeckById(deckId);
  } catch (err) {
    return {
      error:
        err instanceof MissingConfigError
          ? "Database not configured"
          : "Could not delete the deck. Please try again.",
    };
  }
  revalidatePath("/");
  return { ok: true };
}
