/** Shown while a page's live part loads: no box, just a quiet line, and it holds the height so nothing jumps. */
export function PageLoading({ className = "" }: { className?: string }) {
  return (
    <p
      role="status"
      className={`min-h-64 pt-6 font-mono text-sm tracking-widest text-ink-muted uppercase ${className}`.trim()}
    >
      Loading…
    </p>
  );
}
