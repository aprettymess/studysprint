// Friendly message shown when SUPABASE_URL / SUPABASE_SECRET_KEY are missing.

export function DbNotConfigured() {
  return (
    <div role="status" className="rounded border p-4">
      <h2 className="font-semibold">Database not configured</h2>
      <p className="mt-1 text-sm">
        Set <code>SUPABASE_URL</code> and <code>SUPABASE_SECRET_KEY</code> (in{" "}
        <code>.env.local</code> or your Vercel project settings), run{" "}
        <code>supabase/schema.sql</code>, then reload this page.
      </p>
    </div>
  );
}

export function LoadError({ what }: { what: string }) {
  return (
    <div role="alert" className="rounded border p-4">
      <h2 className="font-semibold">Could not load {what}</h2>
      <p className="mt-1 text-sm">Please check the database connection and try again.</p>
    </div>
  );
}
