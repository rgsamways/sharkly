import type { Metadata } from "next";
import Link from "next/link";
import { speciesEntries } from "@/content/species";
import { sizeLineup } from "@/lib/compare";
import { formatLength } from "@/lib/species-rules";

export const metadata: Metadata = {
  title: "Shark size lineup",
  description: "Every shark in one line, from the biggest to the smallest, next to you.",
};

const textLink = "inline-flex min-h-11 items-center text-glow underline underline-offset-4";

/** Every shark as a bar, longest first, with a person in their place. Needs no database. */
export default function SizeLineupPage() {
  const rows = sizeLineup(speciesEntries);
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/sharks" className={textLink}>
        All the sharks
      </Link>
      <h1 className="mt-2 text-title leading-none font-semibold tracking-[-0.04em]">
        Shark size lineup
      </h1>
      <p className="mt-4 text-lg text-ink-muted">
        Every shark on the site, from the longest to the shortest, with you in your place. The bars
        show the longest a shark is known to grow.
      </p>
      <p className="mt-2">
        <Link href="/compare" className={textLink}>
          Compare two sharks side by side
        </Link>
      </p>

      <ol className="mt-6 border-t border-rule">
        {rows.map((row) => {
          const person = row.kind === "person";
          return (
            <li
              key={row.slug ?? "you"}
              className={`border-b border-rule py-3 ${person ? "bg-surface" : ""}`}
            >
              <div className="flex items-baseline justify-between gap-3">
                {person ? (
                  <span className="font-semibold">You (an adult)</span>
                ) : (
                  <Link
                    href={`/sharks/${row.slug}`}
                    className="inline-flex min-h-11 items-center font-semibold text-ink no-underline hover:text-glow"
                  >
                    {row.name}
                  </Link>
                )}
                <span className="shrink-0 font-mono text-sm text-ink-muted">
                  {formatLength(row.lengthCm)}
                </span>
              </div>
              <div className="h-2.5 bg-rule" aria-hidden>
                <div
                  className={`h-full ${person ? "bg-ink" : "bg-glow"}`}
                  style={{ width: `${row.widthPct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
