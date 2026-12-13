"use server";

import { revalidatePath } from "next/cache";
import { getCard, updateCardBox } from "@/lib/cards";
import { moveCard } from "@/lib/leitner";
import { MissingConfigError } from "@/lib/supabase";
import { isUuid } from "@/lib/validation";

// Thin server action: apply the Leitner move and save the new box.

export type AnswerResult = { box: number } | { error: string };

export async function answerCard(cardId: string, correct: boolean): Promise<AnswerResult> {
  if (typeof cardId !== "string" || !isUuid(cardId) || typeof correct !== "boolean") {
    return { error: "Card not found" };
  }
  try {
    const card = await getCard(cardId);
    if (!card) return { error: "Card not found" };
    const box = moveCard(card.box, correct);
    await updateCardBox(card.id, box);
    revalidatePath(`/decks/${card.deck_id}/study`);
    revalidatePath(`/decks/${card.deck_id}`);
    revalidatePath("/");
    return { box };
  } catch (err) {
    return {
      error:
        err instanceof MissingConfigError
          ? "Database not configured"
          : "Could not save your answer. Please try again.",
    };
  }
}
