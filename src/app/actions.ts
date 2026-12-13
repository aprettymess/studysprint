"use server";

import { revalidatePath } from "next/cache";
import { insertDeck } from "@/lib/decks";
import { MissingConfigError } from "@/lib/supabase";
import { validateDeckName } from "@/lib/validation";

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
