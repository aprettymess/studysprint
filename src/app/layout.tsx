import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudySprint",
  description: "Flashcards with Leitner boxes: the cards you miss come back first.",
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-line">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-serif text-xl tracking-tight">
              Study<span className="text-accent">Sprint</span>
            </Link>
            <span className="text-xs uppercase tracking-[0.18em] text-muted">Leitner flashcards</span>
          </div>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="mx-auto w-full max-w-2xl px-5 py-8 text-xs text-muted">
          Got it moves a card up a box. Missed it sends it back to box 1.
        </footer>
      </body>
    </html>
  );
}
