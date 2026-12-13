import Link from "next/link";
import { notFound } from "next/navigation";
import { DbNotConfigured, LoadError } from "@/components/db-not-configured";
import { StudyCard } from "@/components/study-card";
import { btnPrimary } from "@/components/ui";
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
      <main className="mx-auto w-full max-w-xl px-5 py-10">
        <DbNotConfigured />
      </main>
    );
  }

  const data = await load(id);
  if (data === "error") {
    return (
      <main className="mx-auto w-full max-w-xl px-5 py-10">
        <LoadError what="this deck" />
      </main>
    );
  }
  if (!data.deck) notFound();
  const { deck, cards } = data;
  const card = nextCard(cards);

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-10">
      <Link href={`/decks/${deck.id}`} className="text-sm text-muted hover:text-accent">
        ← Back to deck
      </Link>
      <p className="mt-6 text-xs uppercase tracking-[0.18em] text-muted">Studying</p>
      <h1 className="break-words font-serif text-3xl tracking-tight">{deck.name}</h1>

      <section className="mt-8">
        {card ? (
          <StudyCard key={card.id} card={card} />
        ) : (
          <div className="rounded-3xl border border-dashed border-line bg-card p-10 text-center">
            <p className="font-serif text-2xl">Add a card to start studying</p>
            <p className="mt-2 text-sm text-muted">This deck is empty for now.</p>
            <Link href={`/decks/${deck.id}`} className={`${btnPrimary} mt-6`}>
              Add cards
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
