import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FactCard, MythCard } from "@/components/fact-card";
import { FACT_TOPICS, parseFactTopic, type FactTopic } from "@/lib/fact-rules";
import { factCounts, filterFacts } from "@/lib/facts";

export const metadata: Metadata = {
  title: "Shark facts",
  description: "Short, sourced facts about sharks, and straight answers to popular myths.",
};

export default function FactsPage({ searchParams }: PageProps<"/facts">) {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-title leading-none font-semibold tracking-[-0.04em]">Shark facts</h1>
      <p className="mt-4 text-lg text-ink-muted">
        Short facts, and straight answers to things people say about sharks. Every one lists where
        we found it.
      </p>
      {/* Until the address is read, show every fact: right for the usual visit with no topic. */}
      <Suspense fallback={<LibraryView topic={null} />}>
        <Library searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Library({ searchParams }: Pick<PageProps<"/facts">, "searchParams">) {
  return <LibraryView topic={parseFactTopic(await searchParams)} />;
}

function LibraryView({ topic }: { topic: FactTopic | null }) {
  const entries = filterFacts(topic);
  const counts = factCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <TopicChoices current={topic} counts={counts} total={total} />
      {entries.length === 0 ? (
        <p className="mt-8 border-y border-rule py-8">Nothing here yet. Check back soon.</p>
      ) : (
        <ul className="mt-6 border-t border-rule">
          {entries.map((entry) =>
            entry.topic === "myths" ? (
              <MythCard key={entry.slug} fact={entry} />
            ) : (
              <FactCard key={entry.slug} fact={entry} />
            ),
          )}
        </ul>
      )}
    </>
  );
}

function TopicChoices({
  current,
  counts,
  total,
}: {
  current: FactTopic | null;
  counts: Record<string, number>;
  total: number;
}) {
  const choices: { href: string; label: string; count: number; active: boolean }[] = [
    { href: "/facts", label: "All", count: total, active: current === null },
    ...FACT_TOPICS.map((t) => ({
      href: `/facts?topic=${t.value}`,
      label: t.label,
      count: counts[t.value] ?? 0,
      active: current === t.value,
    })),
  ];
  return (
    <nav aria-label="Topics" className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {choices.map((c) => (
          <li key={c.href} className="shrink-0">
            <Link
              href={c.href}
              aria-current={c.active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-1.5 border px-4 font-mono text-sm tracking-wider whitespace-nowrap uppercase no-underline ${
                c.active
                  ? "border-glow bg-glow font-bold text-on-glow"
                  : "border-edge text-ink hover:border-glow"
              }`}
            >
              {c.label}
              <span className={c.active ? "" : "text-ink-muted"}>{c.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
