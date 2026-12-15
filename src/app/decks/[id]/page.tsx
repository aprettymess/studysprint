import Link from "next/link";
import { notFound } from "next/navigation";
import { AddCardForm } from "@/components/add-card-form";
import { BoxCounts } from "@/components/box-counts";
import { DeleteDeckButton } from "@/components/delete-deck-button";
import { DbNotConfigured, LoadError } from "@/components/db-not-configured";
import { btnPrimary } from "@/components/ui";
import { getDeck, listCards, type Card, type Deck } from "@/lib/cards";
import { countByBox } from "@/lib/leitner";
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

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-2xl px-5 py-10">{children}</main>;
}

function CardList({ cards }: { cards: Card[] }) {
  if (cards.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">
        No cards yet. Add your first card above.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {cards.map((card) => (
        <li key={card.id} className="rounded-2xl border border-line bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 break-words font-serif text-lg">{card.front}</p>
            <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
              Box {card.box}
            </span>
          </div>
          <p className="mt-2 break-words border-t border-line pt-2 text-muted">{card.back}</p>
        </li>
      ))}
    </ul>
  );
}

export default async function DeckPage({ params }: PageProps<"/decks/[id]">) {
  const { id } = await params;
  if (!isDbConfigured()) {
    return (
      <Shell>
        <DbNotConfigured />
      </Shell>
    );
  }

  const data = await load(id);
  if (data === "error") {
    return (
      <Shell>
        <LoadError what="this deck" />
      </Shell>
    );
  }
  if (!data.deck) notFound();
  const { deck, cards } = data;

  return (
    <Shell>
      <Link href="/" className="text-sm text-muted hover:text-accent">
        ← All decks
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words font-serif text-4xl tracking-tight">{deck.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {cards.length} {cards.length === 1 ? "card" : "cards"}
          </p>
        </div>
        <Link href={`/decks/${deck.id}/study`} className={btnPrimary}>
          Study this deck →
        </Link>
      </div>

      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-card px-5 py-3">
        <span className="text-xs uppercase tracking-[0.18em] text-muted">Boxes</span>
        <BoxCounts counts={countByBox(cards)} />
      </div>

      <section className="mt-8">
        <AddCardForm deckId={deck.id} />
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted">Cards</h2>
        <CardList cards={cards} />
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <DeleteDeckButton deckId={deck.id} cardCount={cards.length} />
      </section>
    </Shell>
  );
}
