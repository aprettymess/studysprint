import Link from "next/link";
import { CreateDeckForm } from "@/components/create-deck-form";
import { DbNotConfigured, LoadError } from "@/components/db-not-configured";
import { listDecks, type DeckSummary } from "@/lib/decks";
import { isDbConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export default async function Home() {
  let decks: DeckSummary[] | null = null;
  let failed = false;
  if (isDbConfigured()) {
    try {
      decks = await listDecks();
    } catch {
      failed = true;
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <h1 className="text-3xl font-semibold">StudySprint</h1>
      <p className="mt-1">Flashcards that bring back what you keep missing.</p>

      <section className="mt-8">
        {!isDbConfigured() ? (
          <DbNotConfigured />
        ) : failed || !decks ? (
          <LoadError what="decks" />
        ) : (
          <div className="flex flex-col gap-6">
            <CreateDeckForm />
            {decks.length === 0 ? (
              <p>No decks yet. Create your first one above.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {decks.map((deck) => (
                  <li key={deck.id}>
                    <Link href={`/decks/${deck.id}`} className="flex justify-between rounded border p-3">
                      <span>{deck.name}</span>
                      <span>{plural(deck.cardCount, "card")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
