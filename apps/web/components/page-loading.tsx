/** Held in place while a page's live part loads: draws nothing, but keeps the height so the footer does not jump. */
export function PageLoading({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`min-h-96 ${className}`.trim()} />;
}
