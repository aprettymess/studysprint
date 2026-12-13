import "server-only";
import { getSupabase } from "./supabase";
import { isUuid } from "./validation";

// Data access for a single deck and its cards. Server-only.

export type Card = {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  box: number;
  created_at: string;
};

export type Deck = { id: string; name: string };

export async function getDeck(id: string): Promise<Deck | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Deck | null;
}

export async function listCards(deckId: string): Promise<Card[]> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select("id, deck_id, front, back, box, created_at")
    .eq("deck_id", deckId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data as Card[];
}

export async function insertCard(
  deckId: string,
  card: { front: string; back: string },
): Promise<void> {
  const { error } = await getSupabase()
    .from("cards")
    .insert({ deck_id: deckId, front: card.front, back: card.back });
  if (error) throw new Error(error.message);
}

export async function getCard(
  id: string,
): Promise<Pick<Card, "id" | "deck_id" | "box"> | null> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select("id, deck_id, box")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateCardBox(id: string, box: number): Promise<void> {
  const { error } = await getSupabase().from("cards").update({ box }).eq("id", id);
  if (error) throw new Error(error.message);
}
