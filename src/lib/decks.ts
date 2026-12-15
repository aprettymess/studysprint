import "server-only";
import { countByBox } from "./leitner";
import { getSupabase } from "./supabase";

// Data access for decks. Server-only; called from pages and server actions.

export type DeckSummary = {
  id: string;
  name: string;
  cardCount: number;
  boxCounts: number[];
};

type DeckRow = {
  id: string;
  name: string;
  cards: { box: number }[] | null;
};

export async function listDecks(): Promise<DeckSummary[]> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name, cards(box)")
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as DeckRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    cardCount: row.cards?.length ?? 0,
    boxCounts: countByBox(row.cards ?? []),
  }));
}

export async function insertDeck(name: string): Promise<void> {
  const { error } = await getSupabase().from("decks").insert({ name });
  if (error) throw new Error(error.message);
}

// Cards are removed by the database (`on delete cascade`).
export async function deleteDeckById(id: string): Promise<void> {
  const { error } = await getSupabase().from("decks").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
