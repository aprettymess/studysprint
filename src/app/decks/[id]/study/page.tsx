import Link from "next/link";
import { notFound } from "next/navigation";
import { DbNotConfigured, LoadError } from "@/components/db-not-configured";
import { StudyCard } from "@/components/study-card";
import { getDeck, listCards, type Card, type Deck } from "@/lib/cards";
import { nextCard } from "@/lib/leitner";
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

export default async function StudyPage({ params }: PageProps<"/decks/[id]/study">) {
  const { id } = await params;
  if (!isDbConfigured()) {
    return (
      <main className="mx-auto w-full max-w-xl p-6">
        <DbNotConfigured />
      </main>
    );
  }

  const data = await load(id);
  if (data === "error") {
    return (
      <main className="mx-auto w-full max-w-xl p-6">
        <LoadError what="this deck" />
      </main>
    );
  }
  if (!data.deck) notFound();
  const { deck, cards } = data;
  const card = nextCard(cards);

  return (
    <main className="mx-auto w-full max-w-xl p-6">
      <Link href={`/decks/${deck.id}`} className="text-sm">
        ← Back to {deck.name}
      </Link>
      <h1 className="mt-4 text-xl font-semibold">Studying: {deck.name}</h1>

      <section className="mt-8">
        {card ? (
          <StudyCard key={card.id} card={card} />
        ) : (
          <div className="rounded border p-8 text-center">
            <p className="text-lg">Add a card to start studying</p>
            <Link href={`/decks/${deck.id}`} className="mt-4 inline-block rounded border px-4 py-2">
              Add cards
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
