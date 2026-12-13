// Shared Tailwind class strings so buttons and fields look the same everywhere.

export const btnPrimary =
  "inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-dark disabled:opacity-60";

export const btnGhost =
  "inline-flex items-center justify-center rounded-full border border-line bg-card px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-60";

export const field =
  "w-full rounded-xl border border-line bg-card px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none aria-[invalid=true]:border-danger";

export const errorText = "text-sm text-danger";

export const label = "text-sm font-medium text-ink";
