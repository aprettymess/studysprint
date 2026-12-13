// Friendly messages shown instead of crashing when the database is unavailable.

export function DbNotConfigured() {
  return (
    <div role="status" className="rounded-2xl border border-line bg-card p-6">
      <h2 className="font-serif text-xl">Database not configured</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Set <code className="text-ink">SUPABASE_URL</code> and{" "}
        <code className="text-ink">SUPABASE_SECRET_KEY</code> (in <code className="text-ink">.env.local</code>{" "}
        or your Vercel project settings), run <code className="text-ink">supabase/schema.sql</code>, then
        reload this page.
      </p>
    </div>
  );
}

export function LoadError({ what }: { what: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-line bg-card p-6">
      <h2 className="font-serif text-xl">Could not load {what}</h2>
      <p className="mt-2 text-sm text-muted">Please check the database connection and try again.</p>
    </div>
  );
}
