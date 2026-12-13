import Link from "next/link";
import { notFound } from "next/navigation";
import { AddCardForm } from "@/components/add-card-form";
import { DbNotConfigured, LoadError } from "@/components/db-not-configured";
import { getDeck, listCards, type Card, type Deck } from "@/lib/cards";
import { isDbConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function load(id: string): Promise<{ deck: Deck | null; cards: Card[] } | "error"> {
  try {
    const deck = await getDeck(id);
    return { deck, cards: deck ? await listCards(deck.id) : [] };
  } catch {
    return "error";
  }
}

export default async function DeckPage({ params }: PageProps<"/decks/[id]">) {
  const { id } = await params;
  if (!isDbConfigured()) {
    return (
      <main className="mx-auto w-full max-w-2xl p-6">
        <DbNotConfigured />
      </main>
    );
  }

  const data = await load(id);
  if (data === "error") {
    return (
      <main className="mx-auto w-full max-w-2xl p-6">
        <LoadError what="this deck" />
      </main>
    );
  }
  if (!data.deck) notFound();
  const { deck, cards } = data;

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link href="/" className="text-sm">
        ← All decks
      </Link>
      <div className="mt-4 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{deck.name}</h1>
        <Link href={`/decks/${deck.id}/study`} className="rounded border px-4 py-2">
          Study
        </Link>
      </div>

      <section className="mt-8">
        <AddCardForm deckId={deck.id} />
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Cards ({cards.length})</h2>
        {cards.length === 0 ? (
          <p className="mt-2">No cards yet. Add your first card above.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {cards.map((card) => (
              <li key={card.id} className="rounded border p-3">
                <p className="font-medium">{card.front}</p>
                <p className="mt-1">{card.back}</p>
                <p className="mt-1 text-xs">Box {card.box}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
