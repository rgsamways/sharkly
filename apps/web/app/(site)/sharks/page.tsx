import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SharkRow } from "@/components/shark-card";
import { Button } from "@/components/ui/button";
import { allSpeciesCount, filterSpecies } from "@/lib/species";
import {
  HABITATS,
  IUCN_STATUSES,
  parseSpeciesFilters,
  SIZE_BANDS,
  type SpeciesFilters,
} from "@/lib/species-rules";

export const metadata: Metadata = {
  title: "All the sharks",
  description: "Browse sharks by where they live, how big they are, and how worried we are.",
};

const labelText = "block font-mono text-xs tracking-widest text-ink-muted uppercase";
const field =
  "h-11 w-full border border-edge bg-surface px-3 font-sans text-base tracking-normal text-ink normal-case";

export default function SharksPage({ searchParams }: PageProps<"/sharks">) {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-title leading-none font-semibold tracking-[-0.04em]">All the sharks</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">
        Search by name, or narrow the list by where a shark lives, how big it gets, and how worried
        we are about it.
      </p>
      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <Link
          href="/sharks/sizes"
          className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
        >
          Size lineup: every shark next to you
        </Link>
        <Link
          href="/compare"
          className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
        >
          Compare two sharks
        </Link>
      </p>
      {/* Until the address is read, show the full list: right for the usual visit with no filters. */}
      <Suspense fallback={<SharksView filters={NO_FILTERS} />}>
        <Browser searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const NO_FILTERS: SpeciesFilters = { q: "", habitat: null, size: null, status: null };

async function Browser({ searchParams }: Pick<PageProps<"/sharks">, "searchParams">) {
  return <SharksView filters={parseSpeciesFilters(await searchParams)} />;
}

function SharksView({ filters }: { filters: SpeciesFilters }) {
  const sharks = filterSpecies(filters);
  const total = allSpeciesCount();
  const filtered = Boolean(filters.q || filters.habitat || filters.size || filters.status);

  return (
    <>
      <FilterForm filters={filters} filtered={filtered} />
      <p className="mt-6 font-mono text-sm text-ink-muted" role="status">
        {filtered ? `${sharks.length} of ${total} sharks` : `${total} sharks`}
      </p>
      {sharks.length === 0 ? (
        <div className="mt-4 border-y border-rule py-8">
          <p className="font-semibold">No sharks matched.</p>
          <p className="mt-1 text-ink-muted">Try fewer filters, or a different spelling.</p>
          <Link
            href="/sharks"
            className="mt-3 inline-flex min-h-11 items-center text-glow underline underline-offset-4"
          >
            Clear the filters
          </Link>
        </div>
      ) : (
        <ol className="mt-4 border-t border-rule">
          {sharks.map((shark, i) => (
            <SharkRow key={shark.id} shark={shark} index={i} />
          ))}
        </ol>
      )}
    </>
  );
}

function FilterForm({ filters, filtered }: { filters: SpeciesFilters; filtered: boolean }) {
  return (
    <form
      action="/sharks"
      method="get"
      className="mt-6 grid gap-4 border-y border-rule py-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className={`${labelText} sm:col-span-2 lg:col-span-4`}>
        Search by name
        <input
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="For example: hammerhead"
          maxLength={60}
          className={`${field} mt-1 font-normal`}
        />
      </label>
      <label className={labelText}>
        Where it lives
        <select
          name="habitat"
          defaultValue={filters.habitat ?? ""}
          className={`${field} mt-1 font-normal`}
        >
          <option value="">Anywhere</option>
          {HABITATS.map((h) => (
            <option key={h.value} value={h.value}>
              {h.label}
            </option>
          ))}
        </select>
      </label>
      <label className={labelText}>
        How big
        <select
          name="size"
          defaultValue={filters.size ?? ""}
          className={`${field} mt-1 font-normal`}
        >
          <option value="">Any size</option>
          {SIZE_BANDS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label} ({b.hint})
            </option>
          ))}
        </select>
      </label>
      <label className={labelText}>
        How worried are we?
        <select
          name="status"
          defaultValue={filters.status ?? ""}
          className={`${field} mt-1 font-normal`}
        >
          <option value="">Any</option>
          {IUCN_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.plain} ({s.official})
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end gap-3">
        <Button type="submit" className="h-11 flex-1 text-base">
          Show sharks
        </Button>
        {filtered && (
          <Link
            href="/sharks"
            className="inline-flex min-h-11 items-center px-2 text-glow underline underline-offset-4"
          >
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}
