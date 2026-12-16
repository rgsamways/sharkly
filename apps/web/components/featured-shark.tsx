import Link from "next/link";
import type { FeaturedShark } from "@/lib/species";
import { formatLength, monthLabel, sizeBand, sizeBandLabel } from "@/lib/species-rules";
import { ConservationLabel } from "./conservation-label";
import { LinkButton } from "./link-button";
import { SharkPicture } from "./shark-picture";
import { SizeBar } from "./size-bar";

/**
 * The big "this month's shark" block, used on the home page (no photo) and on the monthly page
 * (with the photo and its credit). The shark's name is the page's one heading.
 */
export function FeaturedSharkHero({
  feature,
  isCurrent,
  heading = "h1",
  showPhoto = false,
}: {
  feature: FeaturedShark;
  isCurrent: boolean;
  heading?: "h1" | "h2";
  showPhoto?: boolean;
}) {
  const { species: shark, month, teaser } = feature;
  const Heading = heading;
  return (
    <section
      className={`border-b border-rule pt-6 pb-12 ${showPhoto ? "grid items-start gap-8 md:grid-cols-[1.2fr_1fr] md:gap-10" : ""}`}
    >
      <div>
        <p className="font-mono text-xs tracking-widest text-ink-muted uppercase">
          {isCurrent ? "Shark of the Month" : "Our latest Shark of the Month"} · {monthLabel(month)}
        </p>
        <Heading
          className={`mt-3 leading-none font-semibold tracking-[-0.045em] [overflow-wrap:anywhere] ${showPhoto ? "text-title" : "text-display"}`}
        >
          {shark.commonName}
        </Heading>
        <p className="mt-4 text-lg text-ink-muted italic">{shark.scientificName}</p>
        <p className="mt-4 max-w-xl text-lg">{teaser}</p>
        <p className="mt-4 font-mono text-sm">
          {sizeBandLabel(sizeBand(shark.maxLengthCm))}, up to {formatLength(shark.maxLengthCm)}.
        </p>
        <div className="mt-2">
          <ConservationLabel code={shark.iucnStatus} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href={`/sharks/${shark.slug}`}>Meet the {shark.commonName}</LinkButton>
          <LinkButton href="/shark-of-the-month/archive" variant="ghost">
            Past sharks
          </LinkButton>
        </div>
      </div>
      {showPhoto && (
        <SharkPicture
          name={shark.commonName}
          slug={shark.slug}
          imageUrl={shark.imageUrl}
          imageCredit={shark.imageCredit}
          imageCreditUrl={shark.imageCreditUrl}
          priority
        />
      )}
    </section>
  );
}

/** The month's page body: quick facts in ruled rows under the hero. */
export function FeaturedExtras({ feature }: { feature: FeaturedShark }) {
  const { species: shark } = feature;
  return (
    <div className="border-b border-rule">
      <section className="border-b border-rule py-8">
        <h2 className="text-xl font-semibold">The weird bit</h2>
        <p className="mt-2 max-w-2xl">{shark.weirdBit}</p>
      </section>
      <section className="border-b border-rule py-8">
        <h2 className="text-xl font-semibold">Size, compared with you</h2>
        <div className="mt-3 max-w-2xl">
          <SizeBar name={shark.commonName} lengthCm={shark.maxLengthCm} />
        </div>
      </section>
      <section className="py-8">
        <h2 className="text-xl font-semibold">What it eats</h2>
        <p className="mt-2 max-w-2xl">{shark.diet}</p>
        <p className="mt-3">
          <Link
            href={`/sharks/${shark.slug}`}
            className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
          >
            See the full profile and sources
          </Link>
        </p>
      </section>
    </div>
  );
}
