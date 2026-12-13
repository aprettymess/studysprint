import Link from "next/link";
import { BoxCounts } from "@/components/box-counts";
import { CreateDeckForm } from "@/components/create-deck-form";
import { DbNotConfigured, LoadError } from "@/components/db-not-configured";
import { listDecks, type DeckSummary } from "@/lib/decks";
import { isDbConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function DeckList({ decks }: { decks: DeckSummary[] }) {
  if (decks.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">
        No decks yet. Create your first one above.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {decks.map((deck) => (
        <li key={deck.id}>
          <Link
            href={`/decks/${deck.id}`}
            className="group flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-accent"
          >
            <span className="min-w-0">
              <span className="block break-words font-serif text-xl group-hover:text-accent">
                {deck.name}
              </span>
              <span className="mt-1 block text-sm text-muted">{plural(deck.cardCount, "card")}</span>
            </span>
            <BoxCounts counts={deck.boxCounts} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Home() {
  const configured = isDbConfigured();
  let decks: DeckSummary[] | null = null;
  if (configured) {
    try {
      decks = await listDecks();
    } catch {
      decks = null;
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
        A little study, <em className="text-accent">every day.</em>
      </h1>
      <p className="mt-3 max-w-md text-muted">
        Make a deck, add question-and-answer cards, and study. The cards you keep missing come back
        first.
      </p>

      <section className="mt-10">
        {!configured ? (
          <DbNotConfigured />
        ) : !decks ? (
          <LoadError what="decks" />
        ) : (
          <div className="flex flex-col gap-8">
            <CreateDeckForm />
            <div>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                Your decks
              </h2>
              <DeckList decks={decks} />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
