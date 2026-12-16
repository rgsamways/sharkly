import { topicLabel, VERDICTS, type Verdict } from "@/lib/fact-rules";
import type { Fact } from "@/lib/facts";

function Sources({ sources }: { sources: Fact["sources"] }) {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-4 font-mono text-sm text-ink-muted">
      <span>Sources:</span>
      {sources.map((source) => (
        <a
          key={source.url}
          href={source.url}
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
        >
          {source.label}
        </a>
      ))}
    </p>
  );
}

/** A plain fact: a headline, a short paragraph, and where it came from. */
export function FactCard({ fact }: { fact: Fact }) {
  return (
    <li id={fact.slug} className="scroll-mt-24 border-b border-rule py-6 target:bg-surface">
      <p className="font-mono text-xs tracking-widest text-glow uppercase">
        {topicLabel(fact.topic)}
      </p>
      <h3 className="mt-1 text-xl font-semibold">{fact.title}</h3>
      <p className="mt-2">{fact.body}</p>
      <Sources sources={fact.sources} />
    </li>
  );
}

/** A "myth or fact?" entry: the claim, the verdict in words and a symbol, then the answer. */
export function MythCard({ fact }: { fact: Fact }) {
  const verdict = VERDICTS[(fact.verdict as Verdict) ?? "partly"] ?? VERDICTS.partly;
  return (
    <li id={fact.slug} className="scroll-mt-24 border-b border-rule py-6 target:bg-surface">
      <p className="font-mono text-xs tracking-widest text-glow uppercase">Myth or fact?</p>
      <h3 className="mt-1 text-xl font-semibold">&ldquo;{fact.title}&rdquo;</h3>
      <div className="mt-3">
        <span className="inline-flex items-center gap-1.5 border border-edge px-3 py-1 font-mono text-sm font-bold tracking-wider uppercase">
          <span aria-hidden>{verdict.symbol}</span>
          {verdict.label}
        </span>
        <p className="mt-2 font-semibold">{fact.shortAnswer}</p>
      </div>
      <p className="mt-3">{fact.body}</p>
      <Sources sources={fact.sources} />
    </li>
  );
}
