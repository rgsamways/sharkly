import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LinkButton } from "@/components/link-button";
import { listArchive } from "@/lib/species";
import { monthLabel } from "@/lib/species-rules";
import { PageLoading } from "@/components/page-loading";

export const metadata: Metadata = {
  title: "Past sharks of the month",
  description: "Every shark we have featured so far.",
};

export default function ArchivePage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-title leading-none font-semibold tracking-[-0.04em]">
        Past sharks of the month
      </h1>
      <p className="mt-4 text-lg text-ink-muted">Every shark we have featured, newest first.</p>
      <Suspense fallback={<PageLoading className="mt-8" />}>
        <Entries />
      </Suspense>
    </main>
  );
}

async function Entries() {
  await connection();
  const entries = await listArchive();
  if (entries.length === 0) {
    return (
      <div className="mt-8 border-y border-rule py-8">
        <p className="font-semibold">Nothing here yet.</p>
        <p className="mt-1 text-ink-muted">Our first Shark of the Month is on its way.</p>
        <div className="mt-4">
          <LinkButton href="/sharks" variant="ghost">
            Browse all the sharks
          </LinkButton>
        </div>
      </div>
    );
  }
  return (
    <ol className="mt-8 border-t border-rule">
      {entries.map(({ month, teaser, species: shark }) => (
        <li key={month} className="border-b border-rule">
          <Link href={`/sharks/${shark.slug}`} className="group block py-5 text-ink no-underline">
            <span className="font-mono text-xs tracking-widest text-glow uppercase">
              {monthLabel(month)}
            </span>
            <h2 className="mt-1 text-xl font-semibold tracking-tight group-hover:text-glow">
              {shark.commonName}
            </h2>
            <span className="block max-w-xl text-ink-muted">{teaser}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
