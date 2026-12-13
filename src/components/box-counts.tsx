// A tiny five-step "ladder" showing how many cards sit in each Leitner box.

export function BoxCounts({ counts }: { counts: number[] }) {
  const max = Math.max(1, ...counts);
  return (
    <ol className="flex items-end gap-1.5" aria-label="Cards per box">
      {counts.map((count, i) => (
        <li key={i} className="flex w-7 flex-col items-center gap-1">
          <span className="text-[11px] tabular-nums text-muted">{count}</span>
          <span
            aria-hidden
            className={`block w-full rounded-sm ${count ? "bg-accent" : "bg-line"}`}
            style={{ height: `${6 + (count / max) * 18}px`, opacity: count ? 0.35 + (i + 1) * 0.13 : 1 }}
          />
          <span className="text-[10px] text-muted">
            <span className="sr-only">Box </span>
            {i + 1}
          </span>
        </li>
      ))}
    </ol>
  );
}
