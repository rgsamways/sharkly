import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ConservationLabel } from "@/components/conservation-label";
import { SharkPicture } from "@/components/shark-picture";
import { JourneysMap } from "@/components/journeys-map";
import { SizeBar } from "@/components/size-bar";
import { journeyDatasets } from "@/content/journeys";
import { speciesEntries } from "@/content/species";
import { getJourneysForSpecies } from "@/lib/journeys-read";
import { sharkPreview } from "@/lib/previews";
import { getSpeciesBySlug } from "@/lib/species";
import { formatLength, habitatLabel, sizeBand, sizeBandLabel } from "@/lib/species-rules";
import { PageLoading } from "@/components/page-loading";

export async function generateMetadata({ params }: PageProps<"/sharks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return sharkPreview(slug) ?? { title: "Shark profile" };
}

// These pages look up the address first so that an unknown one answers a real 404 straight away.
// Every real address is built ahead of time (generateStaticParams), so visitors still get them
// instantly. Saying so here tells Next the wait is on purpose.
export const instant = false;

/**
 * The known slugs come from the content file, not the database, so building the site needs no
 * database. It also lets an unknown address answer 404 straight away, before any streaming starts.
 */
export function generateStaticParams() {
  return speciesEntries.map((s) => ({ slug: s.slug }));
}

export default async function SharkProfilePage({ params }: PageProps<"/sharks/[slug]">) {
  const { slug } = await params;
  if (!speciesEntries.some((s) => s.slug === slug)) notFound();
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <Link href="/sharks" className={textLink}>
          All the sharks
        </Link>
        <Link href={`/compare?a=${slug}`} className={textLink}>
          Compare with another shark
        </Link>
      </p>
      <Profile slug={slug} />
    </main>
  );
}

const textLink = "inline-flex min-h-11 items-center text-glow underline underline-offset-4";

async function Profile({ slug }: { slug: string }) {
  const shark = await getSpeciesBySlug(slug);
  if (!shark) notFound();

  const depth =
    shark.depthMinM !== null && shark.depthMaxM !== null
      ? `${shark.depthMinM.toLocaleString("en-CA")} to ${shark.depthMaxM.toLocaleString("en-CA")} m down`
      : shark.depthMaxM !== null
        ? `Down to ${shark.depthMaxM.toLocaleString("en-CA")} m`
        : null;

  // The journeys map shows only for species that have a data set and stored journeys.
  const journeyDataset = journeyDatasets.find((d) => d.speciesSlug === shark.slug);

  return (
    <article className="mt-4">
      <h1 className="text-title leading-none font-semibold tracking-[-0.04em] [overflow-wrap:anywhere]">
        {shark.commonName}
      </h1>
      <p className="mt-3 text-lg text-ink-muted italic">{shark.scientificName}</p>

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[1.3fr_1fr]">
        <SharkPicture
          name={shark.commonName}
          slug={shark.slug}
          imageUrl={shark.imageUrl}
          imageCredit={shark.imageCredit}
          imageCreditUrl={shark.imageCreditUrl}
          priority
        />
        <div className="border-t border-rule pt-4">
          <h2 className="text-xl font-semibold">Size, compared with you</h2>
          <div className="mt-3">
            <SizeBar name={shark.commonName} lengthCm={shark.maxLengthCm} />
          </div>
          <p className="mt-3 font-mono text-sm text-ink-muted">
            {sizeBandLabel(sizeBand(shark.maxLengthCm))}. Grows up to about{" "}
            {formatLength(shark.maxLengthCm)}.
          </p>
        </div>
      </div>

      <section className="mt-8 max-w-2xl">
        <p className="text-lg">{shark.summary}</p>
        <div className="mt-6 border-l-2 border-glow pl-4">
          <h2 className="font-mono text-xs font-normal tracking-widest text-glow uppercase">
            The weird bit
          </h2>
          <p className="mt-1">{shark.weirdBit}</p>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-heading font-semibold">Quick facts</h2>
        <dl className="mt-4 border-t border-rule">
          <Fact term="Where it lives">
            {shark.habitats.map(habitatLabel).join(", ")}
            {depth && <span className="block text-sm text-ink-muted">{depth}</span>}
          </Fact>
          <Fact term="What it eats">{shark.diet}</Fact>
          <Fact term="How worried are we?">
            <ConservationLabel code={shark.iucnStatus} />
            <span className="mt-1 block text-sm text-ink-muted">
              Assessed in {shark.iucnAssessedYear} by the{" "}
              <a
                href={shark.iucnSourceUrl}
                className="text-glow underline underline-offset-4"
                rel="noopener noreferrer"
              >
                IUCN Red List
              </a>
              .
            </span>
          </Fact>
        </dl>
      </section>

      {journeyDataset && (
        <Suspense fallback={<PageLoading className="mt-8" />}>
          <Journeys slug={shark.slug} speciesName={shark.commonName} dataset={journeyDataset} />
        </Suspense>
      )}

      <section className="mt-8">
        <h2 className="text-heading font-semibold">Where we got this</h2>
        <ul className="mt-2 list-disc pl-5 marker:text-ink-muted">
          {shark.sources.map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
                rel="noopener noreferrer"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-rule py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
      <dt className="font-mono text-xs tracking-widest text-ink-muted uppercase">{term}</dt>
      <dd className="max-w-2xl font-semibold">{children}</dd>
    </div>
  );
}

/**
 * The journeys map is the one part of a profile that needs the database, so it loads on its own,
 * below the rest. If the database is slow or down, the profile still shows without the map.
 */
async function Journeys({
  slug,
  speciesName,
  dataset,
}: {
  slug: string;
  speciesName: string;
  dataset: (typeof journeyDatasets)[number];
}) {
  await connection();
  let journeys: Awaited<ReturnType<typeof getJourneysForSpecies>> = [];
  try {
    journeys = await getJourneysForSpecies(slug);
  } catch {
    return null;
  }
  if (journeys.length === 0) return null;
  return (
    <JourneysMap slug={slug} speciesName={speciesName} journeys={journeys} dataset={dataset} />
  );
}
